// End-to-end smoke test: boots an in-memory MongoDB + the real Express app and exercises the API.
//   npm test
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MongoMemoryServer } from 'mongodb-memory-server';

const mongod = await MongoMemoryServer.create({ instance: { dbPath: fs.mkdtempSync(path.join(os.tmpdir(), 'careerup-')) } });
process.env.MONGODB_URI = `${mongod.getUri()}careerup-test`;
process.env.PORT = '5055';
const BASE = 'http://localhost:5055/api';

const { start } = await import('../src/index.js');
const { generateTOTP } = await import('../src/lib/authSecurity.js');
await start();

let passed = 0;
const call = async (method, url, body, token) => {
  const res = await fetch(BASE + url, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
};
const ok = async (method, url, body, token) => {
  const r = await call(method, url, body, token);
  assert.ok(r.status < 300, `${method} ${url} -> ${r.status} ${JSON.stringify(r.data)}`);
  return r.data;
};
const rejects = async (status, method, url, body, token) => {
  const r = await call(method, url, body, token);
  assert.equal(r.status, status, `${method} ${url} expected ${status}, got ${r.status} ${JSON.stringify(r.data)}`);
};
const test = async (name, fn) => {
  await fn();
  passed += 1;
  console.log(`  ok  ${name}`);
};
const login = async (email) => (await ok('POST', '/auth/login', { email, password: 'careerup123' })).token;

try {
  const anuj = await login('anuj@careerup.dev');
  const riya = await login('riya@careerup.dev');
  const state = () => ok('GET', '/state', undefined, anuj);

  await test('catalog is served from MongoDB', async () => {
    const c = await ok('GET', '/catalog');
    assert.equal(c.jobs.length, 32);
    assert.equal(c.internships.length, 22);
    assert.equal(c.companies.length, 40);
    assert.equal(c.courses.length, 24);
    assert.ok(c.courses.every((cr) => cr.videoId && cr.videos?.length >= 3 && cr.summary && cr.lessons?.length >= 5 && cr.resources?.length >= 3 && cr.codeExample));
    assert.equal(c.roadmaps.length, 9);
    assert.equal(c.quizzes.length, 14);
    assert.ok(c.colleges.includes('IIT Bombay'));
    assert.ok(c.colleges.includes('IIIT Hyderabad'));
  });

  await test('auth: wrong password, duplicate email, protected routes', async () => {
    await rejects(401, 'POST', '/auth/login', { email: 'anuj@careerup.dev', password: 'nope' });
    await rejects(409, 'POST', '/auth/register', { name: 'X', email: 'anuj@careerup.dev', password: 'longenough1', college: 'IIT Bombay' });
    await rejects(400, 'POST', '/auth/register', { name: 'X', email: 'x@y.dev', password: 'short', college: 'IIT Bombay' });
    await rejects(401, 'GET', '/state');
  });

  await test('state is scoped and never leaks secrets', async () => {
    const s = await state();
    assert.equal(s.sessionUserId, 'u-anuj');
    assert.equal(s.users.length, 16);
    assert.ok(s.users.every((u) => !('passHash' in u) && !('resumeData' in u)));
    assert.equal(s.users.find((u) => u.id === 'u-riya').email, '');
    assert.equal(s.users.find((u) => u.id === 'u-anuj').email, 'anuj@careerup.dev');
    assert.deepEqual(s.users.find((u) => u.id === 'u-meera').skills, []); // privacy: only me
    assert.ok(s.notifications.every((n) => n.userId === 'u-anuj'));
    assert.equal(s.launches.length, 8);
    assert.equal(s.mockSessions.length, 7);
    assert.equal(s.roasts.length, 5);
    assert.equal(s.playbooks.length, 12);
    assert.equal(s.companies.length, 40);
    // All seeded GitHub links point to real live repositories/profiles (zero legacy 404 placeholders)
    const brokenGh = /github\.com\/(anujjha|riya-sharma|rohan-kulkarni|ananya-d|sneha-p|devansh-m|vikram-rao|isha-g|kabir-m|neha-c|siddharth-m|aman-v)(\/|$)/i;
    assert.equal(s.users.find((u) => u.id === 'u-anuj').github, 'https://github.com/anujkumar-rgb');
    assert.ok(s.users.every((u) => !brokenGh.test(u.github || '')));
    assert.ok(s.projects.every((p) => !brokenGh.test(p.github || '')));
    assert.ok(s.launches.every((l) => !brokenGh.test(l.repoUrl || '')));
    assert.ok(s.roasts.every((r) => !brokenGh.test(r.portfolioUrl || '')));

    // Bare GitHub username auto-normalizes to https://github.com/<username>
    await ok('PATCH', '/users/me', { github: 'anujkumar-rgb' }, anuj);
    const sNorm = await state();
    assert.equal(sNorm.users.find((u) => u.id === 'u-anuj').github, 'https://github.com/anujkumar-rgb');
  });

  await test('register + login a new account', async () => {
    await ok('POST', '/auth/register', { name: 'Test Student', email: 'Test@Example.com', password: 'password123', college: 'IIT Bombay' });
    const t = await ok('POST', '/auth/login', { email: 'test@example.com', password: 'password123' });
    const s = await ok('GET', '/state', undefined, t.token);
    assert.equal(s.users.find((u) => u.id === s.sessionUserId).name, 'Test Student');
  });

  await test('connections + endorsement rules', async () => {
    await rejects(400, 'POST', '/endorsements', { userId: 'u-aman', skill: 'Node.js' }, anuj); // not connected yet
    await rejects(403, 'PATCH', '/connections/c3', { accept: true }, riya); // only the recipient may answer
    await ok('PATCH', '/connections/c3', { accept: true }, anuj);
    await ok('POST', '/endorsements', { userId: 'u-aman', skill: 'Node.js' }, anuj);
    await rejects(400, 'POST', '/endorsements', { userId: 'u-aman', skill: 'Node.js' }, anuj); // duplicate
    await rejects(400, 'POST', '/endorsements', { userId: 'u-anuj', skill: 'React' }, anuj); // self
    await ok('POST', '/connections', { to: 'u-karan', id: 'c-test01' }, anuj);
    await rejects(400, 'POST', '/connections', { to: 'u-karan' }, anuj); // already pending
    const s = await state();
    assert.equal(s.connections.find((c) => c.id === 'c3').status, 'accepted');
    assert.ok(s.endorsements.some((e) => e.userId === 'u-aman' && e.by === 'u-anuj'));
  });

  await test('projects add skills; removing a skill drops its endorsements', async () => {
    await ok('POST', '/projects', { id: 'proj-test01', title: 'API', github: '', stack: ['Express', 'react'], demo: '', summary: 'x' }, anuj);
    let s = await state();
    const me = s.users.find((u) => u.id === 'u-anuj');
    assert.ok(me.skills.includes('Express'));
    assert.equal(me.skills.filter((k) => k.toLowerCase() === 'react').length, 1); // no duplicate
    await ok('PATCH', '/users/me', { skills: me.skills.filter((k) => k !== 'React') }, anuj);
    s = await state();
    assert.ok(!s.endorsements.some((e) => e.userId === 'u-anuj' && e.skill === 'React'));
    await rejects(404, 'DELETE', '/projects/proj-2', undefined, anuj); // Riya's project
  });

  await test('lists, tracker and apply rules', async () => {
    await ok('POST', '/lists', { id: 'list-t001', name: 'People', kind: 'people' }, anuj);
    await rejects(400, 'POST', '/lists/list-t001/items', { refType: 'job', refId: 'job-1' }, anuj);
    await ok('POST', '/lists/list-t001/items', { refType: 'person', refId: 'u-riya' }, anuj);
    await rejects(400, 'POST', '/lists/list-t001/items', { refType: 'person', refId: 'u-riya' }, anuj);
    await ok('POST', '/applications/save', { id: 'app-t0001', listId: 'list-t002', jobId: 'job-10', jobType: 'job' }, anuj);
    await rejects(400, 'POST', '/applications/save', { jobId: 'job-10', jobType: 'job' }, anuj);
    await ok('POST', '/applications/apply', {
      jobId: 'job-10',
      jobType: 'job',
      applicant: {
        fullName: 'Anuj Jha',
        email: 'anuj@careerup.dev',
        phone: '+91 98765 43210',
        college: 'SRTCE, Maharashtra',
        degree: 'B.E. Computer Engineering',
        gradYear: 2027,
        cgpa: '8.9/10',
        portfolioUrl: 'anujkumar-rgb',
        availability: 'Immediate',
        coverNote: 'Built full-stack MERN projects and ready to contribute.',
      },
    }, anuj);
    await rejects(400, 'POST', '/applications/apply', { jobId: 'job-10', jobType: 'job' }, anuj);
    await rejects(404, 'POST', '/applications/apply', { jobId: 'nope', jobType: 'job' }, anuj);
    await ok('PATCH', '/applications/app-t0001', { status: 'Interview', notes: 'prep' }, anuj);
    let s = await state();
    const app = s.applications.find((a) => a.jobId === 'job-10');
    assert.equal(app.status, 'Interview');
    assert.equal(app.notes, 'prep');
    assert.equal(app.applicant?.fullName, 'Anuj Jha');
    assert.equal(app.applicant?.phone, '+91 98765 43210');
    assert.equal(app.applicant?.portfolioUrl, 'https://github.com/anujkumar-rgb');
    assert.ok(s.lists.find((l) => l.name === 'Saved').items.some((i) => i.refId === 'job-10'));
    await ok('DELETE', '/lists/list-t001/items?refType=person&refId=u-riya', undefined, anuj);
    s = await state();
    assert.equal(s.lists.find((l) => l.id === 'list-t001').items.length, 0);
  });

  await test('roadmap badges and server-graded quizzes', async () => {
    for (const i of [0, 1, 2]) await ok('POST', `/progress/roadmaps/${encodeURIComponent('Full Stack Intern')}/steps/${i}/toggle`, {}, anuj);
    let s = await state();
    assert.deepEqual(s.roadmapProgress['u-anuj']['Full Stack Intern'], [0, 1, 2]);
    assert.ok(s.badges['u-anuj'].includes('Full Stack Intern · 50%'));
    await rejects(400, 'POST', `/progress/roadmaps/${encodeURIComponent('Full Stack Intern')}/steps/99/toggle`, {}, anuj);

    const quiz = (await ok('GET', '/catalog')).quizzes.find((q) => q.skill === 'JavaScript');
    const five = quiz.questions.slice(0, 5);
    await rejects(400, 'POST', '/quizzes/JavaScript/submit', { responses: five.slice(0, 2).map((q) => ({ text: q.text, choice: q.answer })) }, anuj);
    const fail = await ok('POST', '/quizzes/JavaScript/submit', { responses: five.map((q) => ({ text: q.text, choice: (q.answer + 1) % 4 })) }, anuj);
    assert.equal(fail.passed, false);
    const pass = await ok('POST', '/quizzes/JavaScript/submit', { responses: five.map((q) => ({ text: q.text, choice: q.answer })) }, anuj);
    assert.deepEqual([pass.score, pass.total, pass.passed], [5, 5, true]);
    s = await state();
    assert.ok(s.badges['u-anuj'].includes('JavaScript Quiz Pass'));
    assert.equal(s.quizResults.filter((r) => r.userId === 'u-anuj').length, 2);
  });

  await test('communities, groups, messages, notifications', async () => {
    await rejects(403, 'POST', '/communities/com-2/posts', { text: 'hi' }, anuj); // not a member
    await ok('POST', '/communities/com-2/join', {}, anuj);
    await ok('POST', '/communities/com-2/posts', { id: 'p-test001', text: 'Hello DSA' }, anuj);
    await ok('POST', '/groups', { id: 'grp-t001', name: 'Study', description: '' }, anuj);
    await rejects(400, 'POST', '/groups/grp-t001/members', { userId: 'u-karan' }, anuj); // only pending
    await ok('POST', '/groups/grp-t001/members', { userId: 'u-riya' }, anuj);
    await ok('POST', '/messages', { to: 'u-riya', text: 'See you there' }, anuj);
    let s = await state();
    assert.ok(s.communities.find((c) => c.id === 'com-2').posts.some((p) => p.text === 'Hello DSA'));
    assert.deepEqual(s.groups.find((g) => g.id === 'grp-t001').members.sort(), ['u-anuj', 'u-riya']);
    const rs = await ok('GET', '/state', undefined, riya);
    assert.ok(rs.notifications.some((n) => n.text.includes('sent you a message')));
    assert.equal(rs.groups.length, 1);
    await ok('POST', '/notifications/read-all', {}, anuj);
    s = await state();
    assert.ok(s.notifications.every((n) => n.read));
  });

  await test('saved-search alerts when an alumnus posts an opportunity', async () => {
    await ok('POST', '/saved-searches', { id: 'ss-test001', kind: 'internship', q: 'quantum', category: 'all', location: '' }, anuj);
    await rejects(403, 'POST', '/opportunities', { title: 'x', company: 'y', kind: 'job', deadline: '2027-01-01' }, anuj); // not an alumnus
    await ok('POST', '/opportunities', { id: 'post-t001', title: 'Quantum Intern', company: 'QCorp', kind: 'internship', location: 'Pune', deadline: '2027-03-01', skills: ['Python'], category: 'Tech' }, riya);
    const s = await state();
    assert.ok(s.postedOpportunities.some((p) => p.id === 'post-t001'));
    assert.ok(s.notifications.some((n) => n.type === 'jobs' && n.text.includes('Quantum Intern')));
    await ok('POST', '/applications/save', { jobId: 'post-t001', jobType: 'internship' }, anuj); // posted listings are valid targets
  });

  await test('mentors, referrals, events, notes, resume download', async () => {
    await ok('POST', '/mentor-requests', { mentorId: 'u-riya', message: 'Please mentor me' }, anuj);
    await rejects(404, 'POST', '/mentor-requests', { mentorId: 'u-sneha', message: '' }, anuj);
    await ok('POST', '/referrals', { id: 'rf-test001', alumnusId: 'u-riya', jobId: 'job-10', note: 'pls' }, anuj);
    await rejects(403, 'PATCH', '/referrals/rf-test001', { status: 'Accepted' }, anuj);
    await ok('PATCH', '/referrals/rf-test001', { status: 'Accepted' }, riya);
    await ok('POST', '/registrations/events/evt-1', {}, anuj);
    await ok('POST', '/registrations/hackathons/hack-1', {}, anuj);
    await ok('POST', '/reminders/evt-2/toggle', {}, anuj);
    await ok('PUT', '/interview-notes', { role: 'Full Stack Intern', question: 'What is the event loop in Node.js?', rating: 4, note: 'ok' }, anuj);
    await ok('POST', '/team-posts', { hackathonId: 'hack-1', needs: ['React'], text: 'Team?' }, anuj);
    await ok('PUT', '/progress/courses/course-1', { status: 'completed' }, anuj);
    const pdf = 'data:application/pdf;base64,' + Buffer.from('%PDF-1.4 test').toString('base64');
    await ok('PATCH', '/users/me', { resumeName: 'cv.pdf', resumeUrl: pdf }, anuj);
    const s = await state();
    assert.deepEqual(s.eventRegs['u-anuj'], ['evt-1']);
    assert.deepEqual(s.hackathonRegs['u-anuj'], ['hack-1']);
    assert.deepEqual(s.reminders['u-anuj'], ['evt-2']);
    assert.equal(s.interviewNotes['u-anuj:Full Stack Intern']['What is the event loop in Node.js?'].rating, 4);
    assert.equal(s.courseProgress['u-anuj']['course-1'], 'completed');
    const me = s.users.find((u) => u.id === 'u-anuj');
    assert.equal(me.resumeUrl, '/api/users/u-anuj/resume');
    const file = await fetch(BASE + '/users/u-anuj/resume', { headers: { Authorization: `Bearer ${anuj}` } });
    assert.equal(await file.text(), '%PDF-1.4 test');
    assert.equal(file.headers.get('content-type'), 'application/pdf');
  });

  await test('ship launchpad CRUD, boost, and peer review', async () => {
    await ok('POST', '/launches', {
      id: 'launch-t001',
      title: 'HabitGrid',
      tagline: 'Tiny daily streak widget for students.',
      category: 'Full Stack',
      techStack: ['React', 'Docker'],
      liveUrl: 'https://habitgrid.example.com',
      repoUrl: 'https://github.com/test/habitgrid',
      buildLog: 'Built using Express and MongoDB.',
      lookingFor: 'Feedback',
    }, anuj);
    const boosted = await ok('POST', '/launches/launch-t001/upvote', {}, riya);
    assert.equal(boosted.count, 2);
    assert.equal(boosted.boosted, true);
    await ok('POST', '/launches/launch-t001/comments', { id: 'lc-t001', kind: 'Praise', text: 'Clean UX!' }, riya);
    let s = await state();
    const l = s.launches.find((x) => x.id === 'launch-t001');
    assert.ok(l);
    assert.equal(l.comments.length, 1);
    assert.ok(s.users.find((u) => u.id === 'u-anuj').skills.includes('Docker'));
    await rejects(404, 'DELETE', '/launches/launch-t001', undefined, riya);
    await ok('DELETE', '/launches/launch-t001', undefined, anuj);
    s = await state();
    assert.ok(!s.launches.some((x) => x.id === 'launch-t001'));
  });

  await test('peer prep arena: mock sessions and resume roasts', async () => {
    await ok('POST', '/mock-sessions', {
      id: 'mock-t001',
      topic: 'Frontend & React',
      targetRole: 'Frontend Developer',
      level: 'Intermediate',
      scheduledAt: '2026-12-30 18:00 IST',
      durationMin: 45,
      meetingUrl: 'https://meet.jit.si/test-room',
      focusNotes: 'React perf',
    }, anuj);
    await rejects(400, 'POST', '/mock-sessions/mock-t001/book', {}, anuj); // cannot book own slot
    await ok('POST', '/mock-sessions/mock-t001/book', {}, riya);
    await rejects(400, 'POST', '/mock-sessions/mock-t001/book', {}, riya); // already booked
    await ok('PATCH', '/mock-sessions/mock-t001/complete', { takeaways: 'Good hook explanations.' }, anuj);
    let s = await state();
    const m = s.mockSessions.find((x) => x.id === 'mock-t001');
    assert.equal(m.status, 'completed');
    assert.equal(m.takeaways, 'Good hook explanations.');

    await ok('POST', '/roasts', {
      id: 'roast-t001',
      title: 'Test CV Roast',
      targetRole: 'Full Stack Intern',
      highlights: '• Built MERN app\n• Shipped 10 APIs',
      portfolioUrl: 'https://example.com',
      focusAreas: ['Metrics'],
    }, anuj);
    await ok('POST', '/roasts/roast-t001/feedback', {
      id: 'rfb-t001',
      strength: 'Clear stack',
      improvement: 'Add latency numbers',
      score: 4,
    }, riya);
    s = await state();
    assert.equal(s.roasts.find((x) => x.id === 'roast-t001').feedbacks.length, 1);
  });

  await test('placement playbooks and daily career sprints', async () => {
    await ok('POST', '/playbooks', {
      id: 'pb-t001',
      company: 'TestCorp',
      role: 'Backend Intern',
      kind: 'Internship',
      difficulty: 'Medium',
      outcome: 'Selected',
      rounds: ['OA', 'Tech Interview'],
      questionsAsked: ['Explain indexing'],
      tips: 'Know HTTP status codes.',
    }, anuj);
    const vote = await ok('POST', '/playbooks/pb-t001/helpful', {}, riya);
    assert.equal(vote.count, 2);

    const today = new Date().toISOString().slice(0, 10);
    await ok('POST', '/sprints', { day: today, focus: 'Project Build', minutes: 45, note: 'First check-in' }, anuj);
    await ok('POST', '/sprints', { day: today, focus: 'DSA Practice', minutes: 60, note: 'Updated check-in' }, anuj);
    const s = await state();
    const todayLogs = s.sprints.filter((sp) => sp.userId === 'u-anuj' && sp.day === today);
    assert.equal(todayLogs.length, 1); // same-day upsert
    assert.equal(todayLogs[0].focus, 'DSA Practice');
    assert.equal(todayLogs[0].minutes, 60);
    await ok('PATCH', '/users/me', { targetRole: 'Backend Developer', accentTheme: 'violet' }, anuj);
    const after = await state();
    const me = after.users.find((u) => u.id === 'u-anuj');
    assert.equal(me.targetRole, 'Backend Developer');
    assert.equal(me.accentTheme, 'violet');
  });

  await test('helmet security headers, rate-limit, zod, multer uploads, nodemailer & socket.io', async () => {
    const healthRes = await fetch(BASE + '/health');
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.headers.get('x-content-type-options'), 'nosniff');
    const health = await healthRes.json();
    assert.equal(health.realtime, true);
    assert.ok(health.tools.includes('socket.io'));
    assert.ok(health.tools.includes('zod'));
    assert.ok(health.tools.includes('helmet'));
    assert.ok(health.tools.includes('multer'));
    assert.ok(health.tools.includes('nodemailer'));

    // Zod validation rejects bad payloads cleanly
    await rejects(400, 'POST', '/launches', { title: '', tagline: '', buildLog: '' }, anuj);
    await rejects(400, 'POST', '/sprints', { minutes: 9999, note: 'too long' }, anuj);

    // Multer PDF resume upload + authorized download
    const pdfForm = new FormData();
    pdfForm.append('file', new Blob(['%PDF-1.7 multer test'], { type: 'application/pdf' }), 'multer-cv.pdf');
    const upPdf = await fetch(BASE + '/users/me/resume', {
      method: 'POST',
      headers: { Authorization: `Bearer ${anuj}` },
      body: pdfForm,
    });
    assert.equal(upPdf.status, 201);
    const dlPdf = await fetch(BASE + '/users/u-anuj/resume', { headers: { Authorization: `Bearer ${anuj}` } });
    assert.equal(dlPdf.status, 200);
    assert.equal(await dlPdf.text(), '%PDF-1.7 multer test');

    // Multer avatar upload + static serving
    const imgForm = new FormData();
    imgForm.append('file', new Blob([new Uint8Array([137, 80, 78, 71])], { type: 'image/png' }), 'avatar.png');
    const upImg = await fetch(BASE + '/users/me/avatar', {
      method: 'POST',
      headers: { Authorization: `Bearer ${anuj}` },
      body: imgForm,
    });
    assert.equal(upImg.status, 201);
    const imgJson = await upImg.json();
    assert.ok(imgJson.avatarUrl.startsWith('/uploads/avatars/'));
    const staticImg = await fetch('http://localhost:5055' + imgJson.avatarUrl);
    assert.equal(staticImg.status, 200);

    // Nodemailer outbox logged alerts from earlier tests (messages, mock booking, job alerts)
    const outbox = await ok('GET', '/mail-outbox', undefined, riya);
    assert.ok(Array.isArray(outbox) && outbox.length >= 1);

    // Company follow toggle persists in MongoDB
    const f1 = await ok('POST', '/companies/co-google/follow', {}, anuj);
    assert.equal(f1.following, true);
    const f2 = await ok('POST', '/companies/co-google/follow', {}, anuj);
    assert.equal(f2.following, false);

    // OpenAPI 3.0 spec & interactive /api/docs explorer
    const oa = await ok('GET', '/openapi.json');
    assert.equal(oa.openapi, '3.0.3');
    assert.ok(oa.paths['/health'] && oa.paths['/applications/apply'] && oa.paths['/certificates/verify/{id}']);
    const docsRes = await fetch(BASE + '/docs');
    assert.equal(docsRes.status, 200);
    assert.ok((await docsRes.text()).includes('CareerUp REST API'));

    // Socket.IO endpoint responds to Engine.IO handshake
    const sioRes = await fetch('http://localhost:5055/socket.io/?EIO=4&transport=polling');
    assert.equal(sioRes.status, 200);
    assert.ok((await sioRes.text()).includes('"sid"'));
  });

  await test('careerpilot AI agent: status, read tools, write mutations & history', async () => {
    const status = await ok('GET', '/agent/status', undefined, anuj);
    assert.equal(status.ready, true);
    assert.equal(status.toolCount, 9);
    assert.ok(typeof status.mode === 'string' && status.mode.length > 0);

    // Read tool: company interview playbook
    const prep = await ok('POST', '/agent/chat', { message: 'Prepare me for a Stripe interview' }, anuj);
    assert.equal(prep.mutated, false);
    assert.ok(prep.assistantMessage.toolsUsed.some((t) => t.name === 'fetch_company_playbook'));
    assert.ok(prep.assistantMessage.actions.some((a) => a.to === '/companies/co-stripe'));

    // Write tool 1: log daily sprint directly to MongoDB
    const sprintRes = await ok('POST', '/agent/chat', { message: 'Log today sprint: 50 min DSA practice on graphs' }, anuj);
    assert.equal(sprintRes.mutated, true);
    assert.ok(sprintRes.assistantMessage.toolsUsed.some((t) => t.name === 'log_daily_sprint'));
    const today = new Date().toISOString().slice(0, 10);
    let s = await state();
    const todaySprint = s.sprints.find((sp) => sp.userId === 'u-anuj' && sp.day === today);
    assert.ok(todaySprint && todaySprint.minutes === 50 && todaySprint.focus === 'DSA Practice');

    // Write tool 2: save top matching internship to tracker
    const beforeApps = s.applications.length;
    const saveRes = await ok('POST', '/agent/chat', { message: 'Save the top matching internship to my tracker' }, anuj);
    assert.equal(saveRes.mutated, true);
    assert.ok(saveRes.assistantMessage.toolsUsed.some((t) => t.name === 'save_to_tracker'));
    s = await state();
    assert.equal(s.applications.length, beforeApps + 1);
    assert.ok(s.agentMessages.length >= 6);

    // Clear agent history
    await ok('DELETE', '/agent/history', undefined, anuj);
    s = await state();
    assert.equal(s.agentMessages.length, 0);
  });

  await test('organization-only automatic certificates & real scannable QR code endpoints', async () => {
    // 1. Students CANNOT manually self-generate or delete official certificates (403 Forbidden)
    await rejects(403, 'POST', '/certificates', {
      field: 'Fake Self-Minted Track',
      category: 'Role Track',
      skillsVerified: ['Python'],
      theme: 'violet',
    }, anuj);
    await rejects(403, 'DELETE', '/certificates/CUP-2026-ANUJ01', undefined, anuj);

    // 2. Completing a course automatically issues a signed Course Completion certificate (and is idempotent)
    const courseDone = await ok('PUT', '/progress/courses/course-2', { status: 'completed' }, anuj);
    assert.equal(courseDone.ok, true);
    assert.equal(courseDone.awardedCertificate?.isNew, true);
    assert.equal(courseDone.awardedCertificate?.certificate?.category, 'Course Completion');
    const certId = courseDone.awardedCertificate.certificate.id;
    assert.ok(certId.startsWith('CUP-'));

    const courseAgain = await ok('PUT', '/progress/courses/course-2', { status: 'completed' }, anuj);
    assert.equal(courseAgain.awardedCertificate?.isNew, false);
    assert.equal(courseAgain.awardedCertificate?.certificate?.id, certId);

    // 3. Earlier server-graded JavaScript quiz pass (5/5) automatically issued a Skill Mastery certificate
    let s = await state();
    assert.ok(s.certificates.some((c) => c.userId === 'u-anuj' && c.category === 'Skill Mastery' && c.field === 'JavaScript' && c.score === 100));

    // 4. Reaching 100% on a Role Roadmap automatically issues a Role Track certificate
    const cat = await ok('GET', '/catalog');
    const fsMap = cat.roadmaps.find((r) => r.role === 'Full Stack Intern');
    let roadmapAward = null;
    for (let i = 3; i < fsMap.steps.length; i += 1) {
      roadmapAward = await ok('POST', `/progress/roadmaps/${encodeURIComponent('Full Stack Intern')}/steps/${i}/toggle`, {}, anuj);
    }
    assert.equal(roadmapAward?.pct, 100);
    assert.ok(roadmapAward?.awardedCertificate?.certificate?.field === 'Full Stack Intern');

    // 5. Milestone sync endpoint returns authenticated user's earned credentials cleanly
    const synced = await ok('POST', '/certificates/sync', {}, anuj);
    assert.equal(synced.ok, true);
    assert.ok(Array.isArray(synced.certificates) && synced.certificates.length >= 4);

    // 6. Public unauthenticated verification endpoint returns full student details + valid panva/jose JWS without leaking secrets
    const pubRes = await fetch(`${BASE}/certificates/verify/${encodeURIComponent(certId)}`);
    assert.equal(pubRes.status, 200);
    const pub = await pubRes.json();
    assert.equal(pub.valid, true);
    assert.equal(pub.cryptography.signatureValid, true);
    assert.equal(pub.cryptography.algorithm, 'JWS-HS256 (panva/jose)');
    assert.ok(pub.cryptography.fingerprint.startsWith('SHA256:'));
    assert.equal(pub.certificate.id, certId);
    assert.equal(pub.certificate.issuer, 'CareerUp Launchpad Authority');
    assert.equal(pub.student.name, 'Anuj Jha');
    assert.ok(!('email' in pub.student) && !('passHash' in pub.student));
    assert.ok(Array.isArray(pub.projects) && pub.badges.includes(`Certified · ${courseDone.awardedCertificate.certificate.field}`));

    // 7. Public QR code PNG endpoints (both URL mode and offline student details mode)
    const qrUrlRes = await fetch(`${BASE}/certificates/${encodeURIComponent(certId)}/qr.png`);
    assert.equal(qrUrlRes.status, 200);
    assert.equal(qrUrlRes.headers.get('content-type'), 'image/png');
    const qrBytes = new Uint8Array(await qrUrlRes.arrayBuffer());
    assert.deepEqual([...qrBytes.slice(0, 4)], [137, 80, 78, 71]); // valid PNG header

    const qrDetailsRes = await fetch(`${BASE}/certificates/${encodeURIComponent(certId)}/qr.png?mode=details`);
    assert.equal(qrDetailsRes.status, 200);
    assert.equal(qrDetailsRes.headers.get('content-type'), 'image/png');

    // 8. Host info endpoint for LAN phone scanning
    const hostInfo = await ok('GET', '/certificates/host-info');
    assert.equal(hostInfo.port, 5055);
  });

  await test('safeline WAF, NoSQLi/XSS/proto shield, RFC 6238 TOTP 2FA, WebAuthn & brute-force lockout', async () => {
    // 1. Clean probe allowed
    const clean = await ok('POST', '/security/probe', { hello: 'careerup' }, anuj);
    assert.equal(clean.ok, true);

    // 2. WAF blocks SQLi, NoSQLi, XSS, Prototype Pollution, LFI, sensitive file, and scanner UA
    const sqli = await call('POST', '/security/probe', { q: "' OR 1=1; DROP TABLE users; --" }, anuj);
    assert.equal(sqli.status, 403);
    assert.equal(sqli.data.code, 'WAF-SQLI-01');

    const nosqli = await call('POST', '/security/probe', { email: { $ne: null } }, anuj);
    assert.equal(nosqli.status, 403);
    assert.equal(nosqli.data.code, 'WAF-NOSQL-01');

    const xss = await call('POST', '/security/probe', { bio: '<script>alert(1)</script>' }, anuj);
    assert.equal(xss.status, 403);
    assert.equal(xss.data.code, 'WAF-XSS-01');

    const protoRes = await fetch(BASE + '/security/probe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${anuj}` },
      body: '{"__proto__":{"isAdmin":true}}',
    });
    assert.equal(protoRes.status, 403);
    assert.equal((await protoRes.json()).code, 'WAF-PROTO-01');

    const lfi = await fetch(BASE + '/security/probe?file=../../etc/passwd', { headers: { Authorization: `Bearer ${anuj}` } });
    assert.equal(lfi.status, 403);
    assert.equal((await lfi.json()).code, 'WAF-LFI-01');

    const envProbe = await fetch('http://localhost:5055/.env');
    assert.equal(envProbe.status, 403);
    assert.equal((await envProbe.json()).code, 'WAF-ACL-01');

    const scanProbe = await fetch(BASE + '/health', { headers: { 'User-Agent': 'sqlmap/1.7' } });
    assert.equal(scanProbe.status, 403);
    assert.equal((await scanProbe.json()).code, 'WAF-SCAN-01');

    // 3. Full 2FA TOTP Setup -> Enable -> 2FA Login -> Recovery Code -> WebAuthn -> Disable on test account
    const tLogin = await ok('POST', '/auth/login', { email: 'test@example.com', password: 'password123' });
    const tToken = tLogin.token;
    const setup = await ok('POST', '/auth/mfa/setup', {}, tToken);
    assert.ok(setup.secret && setup.otpauthUri.startsWith('otpauth://totp/') && setup.qrDataUrl.startsWith('data:image/png;base64,'));
    const otp = generateTOTP(setup.secret);
    const enabled = await ok('POST', '/auth/mfa/enable', { code: otp }, tToken);
    assert.equal(enabled.enabled, true);
    assert.equal(enabled.recoveryCodes.length, 8);

    // State must never leak mfaSecret or mfaRecoveryCodes
    const tState = await ok('GET', '/state', undefined, tToken);
    assert.ok(tState.users.every((u) => !('mfaSecret' in u) && !('mfaPendingSecret' in u) && !('mfaRecoveryCodes' in u)));

    // Login now requires 2FA challenge
    const mfaChallenge = await ok('POST', '/auth/login', { email: 'test@example.com', password: 'password123' });
    assert.equal(mfaChallenge.requiresMfa, true);
    assert.ok(mfaChallenge.challengeId && !mfaChallenge.token);

    // Verify with single-use recovery code
    const mfaVerified = await ok('POST', '/auth/mfa/verify', {
      challengeId: mfaChallenge.challengeId,
      method: 'recovery',
      code: enabled.recoveryCodes[0],
    });
    assert.ok(mfaVerified.token);

    // Re-using same recovery code fails
    const mfaChallenge2 = await ok('POST', '/auth/login', { email: 'test@example.com', password: 'password123' });
    await rejects(401, 'POST', '/auth/mfa/verify', {
      challengeId: mfaChallenge2.challengeId,
      method: 'recovery',
      code: enabled.recoveryCodes[0],
    });

    // WebAuthn passkey registration + removal
    const waOpts = await ok('POST', '/auth/webauthn/register-options', {}, tToken);
    assert.ok(waOpts.challengeId && waOpts.challenge);
    const waReg = await ok('POST', '/auth/webauthn/register-verify', {
      challengeId: waOpts.challengeId,
      credentialId: 'cred-smoke-1',
      deviceName: 'Smoke YubiKey',
    }, tToken);
    assert.equal(waReg.verified, true);
    await ok('DELETE', '/auth/webauthn/cred-smoke-1', undefined, tToken);

    // Disable 2FA so delete-account test logs in directly
    await ok('POST', '/auth/mfa/disable', { password: 'password123' }, tToken);

    // 4. Authelia brute-force lockout (5 failed attempts -> 423 Locked)
    const lockEmail = 'lockout-smoke@careerup.dev';
    for (let i = 0; i < 4; i += 1) {
      const r = await fetch(BASE + '/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '198.51.100.42' },
        body: JSON.stringify({ email: lockEmail, password: 'wrongpassword' }),
      });
      assert.equal(r.status, 401);
    }
    const locked = await fetch(BASE + '/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '198.51.100.42' },
      body: JSON.stringify({ email: lockEmail, password: 'wrongpassword' }),
    });
    assert.equal(locked.status, 423);
    assert.equal((await locked.json()).locked, true);

    // 5. Security telemetry reports blocked attacks and top-starred GitHub repos
    const secStatus = await ok('GET', '/security/status', undefined, anuj);
    assert.ok(secStatus.stats.totalBlockedWaf >= 7);
    assert.ok(secStatus.poweredByRepos.length >= 7);
  });

  await test('google OAuth 2.0 config, token verification guard, account linking & signup', async () => {
    const gCfg = await ok('GET', '/auth/google/config');
    assert.equal(typeof gCfg.configured, 'boolean');
    assert.equal(gCfg.demoFallbackEnabled, true);

    // Live /auth/google cleanly returns 503 when GOOGLE_CLIENT_ID is unset (never accepts unsigned tokens)
    await rejects(503, 'POST', '/auth/google', { credential: 'forged.jwt.token.value.for.testing.only' });

    // Live /auth/firebase strictly rejects forged/unsigned Firebase ID tokens with 401
    await rejects(401, 'POST', '/auth/firebase', { idToken: 'forged.firebase.jwt.token.value.for.testing' });

    // Local dev Google sign-in creates a brand-new MongoDB student account & never leaks googleId
    const gNew = await ok('POST', '/auth/google/demo', {
      email: 'google.student@gmail.com',
      name: 'Google Student',
      college: 'IIT Bombay',
      targetRole: 'Backend Developer',
    });
    assert.equal(gNew.ok, true);
    assert.equal(gNew.isNewUser, true);
    assert.ok(gNew.token);
    const gs = await ok('GET', '/state', undefined, gNew.token);
    const gMe = gs.users.find((u) => u.id === gs.sessionUserId);
    assert.equal(gMe.name, 'Google Student');
    assert.equal(gMe.authProvider, 'google');
    assert.ok(!('googleId' in gMe));

    // Existing account linking preserves userId & upgrades authProvider to 'both'
    const gLink = await ok('POST', '/auth/google/demo', { email: 'anuj@careerup.dev', name: 'Anuj Jha' });
    assert.equal(gLink.userId, 'u-anuj');
    assert.equal(gLink.isNewUser, false);
    const as = await ok('GET', '/state', undefined, gLink.token);
    assert.equal(as.users.find((u) => u.id === 'u-anuj').authProvider, 'both');

    // Clean up test Google account
    await ok('DELETE', '/users/me', undefined, gNew.token);
  });

  await test('delete account removes the user and their data', async () => {
    const t = await ok('POST', '/auth/login', { email: 'test@example.com', password: 'password123' });
    await ok('DELETE', '/users/me', undefined, t.token);
    await rejects(401, 'GET', '/state', undefined, t.token);
    await rejects(401, 'POST', '/auth/login', { email: 'test@example.com', password: 'password123' });
  });

  console.log(`\nAll ${passed} API checks passed.`);
} catch (err) {
  console.error('\nFAILED:', err);
  process.exitCode = 1;
} finally {
  await mongod.stop();
  process.exit(process.exitCode ?? 0);
}
