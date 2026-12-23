// Career features: applications tracker, learning progress, quizzes, alerts, mentors, referrals, events.
import { Router } from 'express';
import * as M from '../models/index.js';
import { requireAuth } from '../middleware/auth.js';
import { ah, bad, forbidden, newId, normalizeExternalUrl, notFound, notify, oneOf, str, strArr } from '../lib/util.js';
import { awardMilestoneCertificate } from '../lib/certificates.js';
import { emitSync } from '../lib/realtime.js';

const router = Router();
router.use(requireAuth);

const ROADMAP_MILESTONES = [25, 50, 100];
const QUIZ_PASS_PERCENT = 80;
const QUESTIONS_PER_QUIZ = 5;
const APP_STATUS = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'];

async function findListing(jobId, jobType) {
  const catalog = jobType === 'job' ? M.Job : M.Internship;
  return (await catalog.findById(jobId).lean()) || (await M.PostedOpportunity.findOne({ _id: jobId, kind: jobType }).lean());
}

function cleanApplicantDetails(raw, me) {
  if (!raw || typeof raw !== 'object') return undefined;
  const gradYearNum = Math.trunc(Number(raw.gradYear));
  return {
    fullName: str(raw.fullName || me.name, 120),
    email: str(raw.email || me.email, 200),
    phone: str(raw.phone, 40),
    college: str(raw.college || me.college, 150),
    degree: str(raw.degree || me.degree, 150),
    gradYear: gradYearNum >= 1950 && gradYearNum <= 2100 ? gradYearNum : me.gradYear,
    cgpa: str(raw.cgpa, 30),
    portfolioUrl: normalizeExternalUrl(raw.portfolioUrl || me.github, { github: true, max: 300 }),
    resumeName: str(raw.resumeName || me.resumeName, 200),
    certificateId: str(raw.certificateId, 60),
    availability: str(raw.availability, 80),
    teamName: str(raw.teamName, 120),
    coverNote: str(raw.coverNote, 2000),
    submittedAt: new Date(),
  };
}

// ---------- application tracker (FR14-FR16) ----------
async function readListing(req) {
  const jobId = str(req.body.jobId, 60);
  const jobType = oneOf(req.body.jobType, ['job', 'internship'], null);
  const listing = jobType && jobId ? await findListing(jobId, jobType) : null;
  if (!listing) throw notFound('Listing not found.');
  return { jobId, jobType, listing };
}

/** Save to the default "Saved" list and put a Saved card on the tracker (FR6, FR20). */
router.post('/applications/save', ah(async (req, res) => {
  const me = req.me;
  const { jobId, jobType } = await readListing(req);
  if (await M.Application.exists({ userId: me._id, jobId })) throw bad('Already on your tracker.');
  let list = await M.UserList.findOne({ owner: me._id, name: 'Saved' });
  if (!list) {
    list = new M.UserList({ _id: newId('list', req.body.listId), owner: me._id, name: 'Saved', kind: 'listings', items: [], private: true });
  }
  if (!list.items.some((i) => i.refId === jobId)) list.items.push({ refType: jobType, refId: jobId });
  await list.save();
  await M.Application.create({ _id: newId('app', req.body.id), userId: me._id, jobId, jobType, status: 'Saved', notes: '', applied: false });
  res.status(201).json({ ok: true });
}));

router.post('/applications/apply', ah(async (req, res) => {
  const me = req.me;
  const { jobId, jobType, listing } = await readListing(req);
  const existing = await M.Application.findOne({ userId: me._id, jobId });
  if (existing?.applied) throw bad('You have already applied to this listing.');
  const applicant = cleanApplicantDetails(req.body.applicant, me);
  const notesFromCover = applicant?.coverNote ? `Submitted note: ${applicant.coverNote.slice(0, 300)}` : '';
  if (existing) {
    Object.assign(existing, {
      status: 'Applied',
      applied: true,
      updatedAt: new Date(),
      ...(applicant ? { applicant } : {}),
      ...(!existing.notes && notesFromCover ? { notes: notesFromCover } : {}),
    });
    await existing.save();
  } else {
    await M.Application.create({
      _id: newId('app', req.body.id),
      userId: me._id,
      jobId,
      jobType,
      status: 'Applied',
      applied: true,
      notes: notesFromCover,
      ...(applicant ? { applicant } : {}),
    });
  }
  if (applicant) {
    await notify(me._id, 'jobs', `Application submitted for ${listing.title} at ${listing.company}`);
    emitSync([me._id]);
  }
  res.status(201).json({ ok: true, applicant });
}));

router.patch('/applications/:id', ah(async (req, res) => {
  const app = await M.Application.findById(req.params.id);
  if (!app || app.userId !== req.me._id) throw notFound('Application not found.');
  if ('status' in req.body) {
    const status = oneOf(req.body.status, APP_STATUS, null);
    if (!status) throw bad('Invalid status.');
    app.status = status;
    if (status !== 'Saved') app.applied = true;
    app.updatedAt = new Date();
  }
  if ('notes' in req.body) app.notes = str(req.body.notes, 3000);
  await app.save();
  res.json({ ok: true });
}));

router.delete('/applications/:id', ah(async (req, res) => {
  await M.Application.deleteOne({ _id: req.params.id, userId: req.me._id });
  res.json({ ok: true });
}));

// ---------- learning & roadmaps (FR17-FR18) ----------
router.put('/progress/courses/:courseId', ah(async (req, res) => {
  const userId = req.me._id;
  const courseId = req.params.courseId;
  const _id = `${userId}:${courseId}`;
  const status = oneOf(req.body.status, ['started', 'completed'], null);
  let awardedCertificate = null;
  if (!status) {
    await M.CourseProgress.deleteOne({ _id });
  } else {
    const course = await M.Course.findById(courseId).lean();
    if (!course) throw notFound('Course not found.');
    await M.CourseProgress.updateOne({ _id }, { $set: { userId, courseId, status } }, { upsert: true });
    if (status === 'completed') {
      awardedCertificate = await awardMilestoneCertificate({
        userId,
        category: 'Course Completion',
        field: course.title,
        score: 100,
        skillsVerified: course.skills?.length ? course.skills : [course.category],
      });
    }
  }
  res.json({ ok: true, awardedCertificate });
}));

router.post('/progress/roadmaps/:role/steps/:idx/toggle', ah(async (req, res) => {
  const userId = req.me._id;
  const role = req.params.role;
  const idx = Number(req.params.idx);
  const roadmap = await M.Roadmap.findById(role).lean();
  if (!roadmap) throw notFound('Roadmap not found.');
  const total = roadmap.steps.length;
  if (!Number.isInteger(idx) || idx < 0 || idx >= total) throw bad('Invalid step.');

  const _id = `${userId}:${role}`;
  const row = (await M.RoadmapProgress.findById(_id)) ?? new M.RoadmapProgress({ _id, userId, role, steps: [] });
  const done = new Set(row.steps);
  if (done.has(idx)) done.delete(idx); else done.add(idx);
  row.steps = [...done].sort((a, b) => a - b);
  await row.save();

  // Badges at 25 / 50 / 100 % of a roadmap (FR18).
  const pct = total === 0 ? 0 : Math.round((done.size / total) * 100);
  const earned = ROADMAP_MILESTONES.filter((m) => pct >= m).map((m) => `${role} · ${m}%`);
  const badges = (await M.UserBadges.findById(userId))?.names ?? [];
  const names = [...badges.filter((b) => !b.startsWith(`${role} · `)), ...earned];
  await M.UserBadges.updateOne({ _id: userId }, { $set: { names } }, { upsert: true });

  let awardedCertificate = null;
  if (pct === 100) {
    const roleDoc = await M.Role.findById(role).lean();
    const skills = roleDoc?.skills?.length
      ? roleDoc.skills
      : Array.from(new Set(roadmap.steps.map((s) => s.skill).filter(Boolean)));
    awardedCertificate = await awardMilestoneCertificate({
      userId,
      category: 'Role Track',
      field: role,
      score: 100,
      skillsVerified: skills,
    });
  }
  res.json({ ok: true, pct, awardedCertificate });
}));

// ---------- practice quizzes (FR27): graded on the server ----------
router.post('/quizzes/:skill/submit', ah(async (req, res) => {
  const userId = req.me._id;
  const quiz = await M.Quiz.findById(req.params.skill).lean();
  if (!quiz) throw notFound('Quiz not found.');
  const answers = new Map(quiz.questions.map((q) => [q.text, q.answer]));
  const seen = new Set();
  const responses = (Array.isArray(req.body.responses) ? req.body.responses : []).filter((r) => {
    if (!r || !answers.has(r.text) || seen.has(r.text)) return false;
    seen.add(r.text);
    return true;
  });
  const total = Math.min(QUESTIONS_PER_QUIZ, quiz.questions.length);
  if (responses.length !== total) throw bad(`Answer all ${total} questions.`);
  const score = responses.filter((r) => Number(r.choice) === answers.get(r.text)).length;
  const passed = (score / total) * 100 >= QUIZ_PASS_PERCENT;

  await M.QuizResult.create({ _id: newId('qr', req.body.id), userId, skill: quiz._id, score, total, passed });
  let awardedCertificate = null;
  if (passed) {
    await M.UserBadges.updateOne({ _id: userId }, { $addToSet: { names: `${quiz._id} Quiz Pass` } }, { upsert: true });
    awardedCertificate = await awardMilestoneCertificate({
      userId,
      category: 'Skill Mastery',
      field: quiz._id,
      score: Math.round((score / total) * 100),
      skillsVerified: [quiz._id],
    });
  }
  res.status(201).json({ score, total, passed, awardedCertificate });
}));

// ---------- trust, alerts & saved searches (FR28-FR29, FR31) ----------
router.post('/saved-searches', ah(async (req, res) => {
  const kind = oneOf(req.body.kind, ['job', 'internship'], null);
  if (!kind) throw bad('Invalid search type.');
  const [catalog, posted] = await Promise.all([
    (kind === 'job' ? M.Job : M.Internship).find().select('_id').lean(),
    M.PostedOpportunity.find({ kind }).select('_id').lean(),
  ]);
  await M.SavedSearch.create({
    _id: newId('ss', req.body.id), userId: req.me._id, kind, q: str(req.body.q, 200),
    category: str(req.body.category, 100), location: str(req.body.location, 100),
    seen: [...catalog, ...posted].map((x) => x._id),
  });
  res.status(201).json({ ok: true });
}));

router.delete('/saved-searches/:id', ah(async (req, res) => {
  await M.SavedSearch.deleteOne({ _id: req.params.id, userId: req.me._id });
  res.json({ ok: true });
}));

router.post('/reports', ah(async (req, res) => {
  await M.Report.create({ _id: newId('r', req.body.id), userId: req.me._id, listingId: str(req.body.listingId, 60), reason: str(req.body.reason, 500) });
  res.status(201).json({ ok: true });
}));

// ---------- mentors, team finder, referrals, alumni postings (FR33-FR37) ----------
router.post('/mentor-requests', ah(async (req, res) => {
  const mentorId = str(req.body.mentorId, 60);
  const mentor = await M.User.findById(mentorId).lean();
  if (!mentor?.isMentor) throw notFound('Mentor not found.');
  await M.MentorRequest.create({ _id: newId('mr', req.body.id), from: req.me._id, mentorId, message: str(req.body.message, 1000) });
  await notify(mentorId, 'updates', `${req.me.name} sent you a mentorship request`);
  res.status(201).json({ ok: true });
}));

router.post('/team-posts', ah(async (req, res) => {
  const hackathonId = str(req.body.hackathonId, 60);
  if (!(await M.Hackathon.exists({ _id: hackathonId }))) throw notFound('Hackathon not found.');
  await M.TeamPost.create({
    _id: newId('tp', req.body.id), hackathonId, author: req.me._id, needs: strArr(req.body.needs, 10), text: str(req.body.text, 1000), replies: [],
  });
  res.status(201).json({ ok: true });
}));

router.post('/team-posts/:id/replies', ah(async (req, res) => {
  const text = str(req.body.text, 1000);
  if (!text) throw bad('Write something first.');
  const post = await M.TeamPost.findById(req.params.id);
  if (!post) throw notFound('Post not found.');
  post.replies.push({ id: newId('p', req.body.id), author: req.me._id, text, createdAt: new Date() });
  await post.save();
  res.status(201).json({ ok: true });
}));

router.post('/referrals', ah(async (req, res) => {
  const alumnusId = str(req.body.alumnusId, 60);
  const alumnus = await M.User.findById(alumnusId).lean();
  if (!alumnus?.isAlumnus || alumnusId === req.me._id) throw bad('Choose an alumnus to ask.');
  await M.Referral.create({
    _id: newId('rf', req.body.id), from: req.me._id, alumnusId, jobId: str(req.body.jobId, 60), note: str(req.body.note, 1000), status: 'Requested',
  });
  await notify(alumnusId, 'updates', `${req.me.name} requested a referral`);
  res.status(201).json({ ok: true });
}));

router.patch('/referrals/:id', ah(async (req, res) => {
  const status = oneOf(req.body.status, ['Accepted', 'Declined'], null);
  if (!status) throw bad('Invalid status.');
  const r = await M.Referral.findById(req.params.id);
  if (!r) throw notFound('Referral not found.');
  if (r.alumnusId !== req.me._id) throw forbidden('Only the alumnus can respond.');
  r.status = status;
  await r.save();
  await notify(r.from, 'updates', `${req.me.name} ${status.toLowerCase()} your referral request`);
  res.json({ ok: true });
}));

router.post('/opportunities', ah(async (req, res) => {
  const me = req.me;
  if (!me.isAlumnus) throw forbidden('Only alumni can post opportunities.');
  const kind = oneOf(req.body.kind, ['job', 'internship'], null);
  const title = str(req.body.title, 150);
  const company = str(req.body.company, 150);
  const deadline = str(req.body.deadline, 20);
  if (!kind || !title || !company || !deadline) throw bad('Title, company and deadline are required.');
  const created = await M.PostedOpportunity.create({
    _id: newId('post', req.body.id), author: me._id, title, company, kind,
    location: str(req.body.location, 100) || 'Remote', deadline, skills: strArr(req.body.skills, 20), category: str(req.body.category, 100),
  });

  // Saved-search alerts (FR29): tell users whose saved filter matches the new listing.
  const haystack = `${created.title} ${created.company} ${created.skills.join(' ')}`.toLowerCase();
  const searches = await M.SavedSearch.find({ kind }).lean();
  await Promise.all(searches.filter((ss) =>
    (!ss.q || haystack.includes(ss.q.toLowerCase())) &&
    (!ss.category || ss.category === 'all' || ss.category === 'All' || ss.category === created.category) &&
    (!ss.location || created.location.toLowerCase().includes(ss.location.toLowerCase())),
  ).map((ss) => notify(ss.userId, 'jobs', `New ${kind} matches your saved search: ${title} at ${company}`)));
  res.status(201).json({ ok: true });
}));

// ---------- events, hackathons, reminders, interview notes (FR23-FR25, FR34) ----------
const REG_KINDS = { events: ['event', M.EventItem], hackathons: ['hackathon', M.Hackathon] };

router.post('/registrations/:type/:id', ah(async (req, res) => {
  const entry = REG_KINDS[req.params.type];
  if (!entry) throw notFound();
  const [kind, Catalog] = entry;
  const item = await Catalog.findById(req.params.id).lean();
  if (!item) throw notFound('Not found.');
  const details = cleanApplicantDetails(req.body?.details, req.me);
  await M.Registration.updateOne(
    { _id: `${kind}:${req.me._id}:${req.params.id}` },
    { $set: { userId: req.me._id, kind, refId: req.params.id, ...(details ? { details } : {}) } },
    { upsert: true },
  );
  if (details) {
    await notify(req.me._id, 'events', `Registration submitted for ${item.title}`);
    emitSync([req.me._id]);
  }
  res.json({ ok: true, details });
}));

router.post('/reminders/:id/toggle', ah(async (req, res) => {
  const _id = `reminder:${req.me._id}:${req.params.id}`;
  const r = await M.Registration.deleteOne({ _id });
  if (!r.deletedCount) {
    await M.Registration.create({ _id, userId: req.me._id, kind: 'reminder', refId: str(req.params.id, 60) });
  }
  res.json({ ok: true });
}));

router.put('/interview-notes', ah(async (req, res) => {
  const role = str(req.body.role, 100);
  const question = str(req.body.question, 400);
  if (!role || !question) throw bad('Role and question are required.');
  const rating = Math.min(5, Math.max(0, Math.trunc(Number(req.body.rating)) || 0));
  await M.InterviewNote.updateOne(
    { _id: `${req.me._id}:${role}:${question}` },
    { $set: { userId: req.me._id, role, question, rating, note: str(req.body.note, 2000) } },
    { upsert: true },
  );
  res.json({ ok: true });
}));

export default router;
