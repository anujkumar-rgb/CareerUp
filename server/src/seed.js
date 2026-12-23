// Loads catalog + demo data into MongoDB.
//   npm run seed          -> wipe every collection and re-insert (resets the demo)
// The server also calls ensureSeeded() on start so existing DBs get new catalog & feature seed data idempotently.
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { config } from './config.js';
import * as M from './models/index.js';
import * as catalog from './data/catalog.js';
import { syncEarnedCertificatesForUser } from './lib/certificates.js';
import {
  DEMO_PASSWORD,
  SEED_COMMUNITIES,
  SEED_GROUPS,
  SEED_LAUNCHES,
  SEED_MOCK_SESSIONS,
  SEED_PLAYBOOKS,
  SEED_POSTED_OPPORTUNITIES,
  SEED_PROJECTS,
  SEED_ROASTS,
  SEED_TEAM_POSTS,
  SEED_USERS,
  createSeedSprints,
} from './data/seedData.js';

const withId = ({ id, ...rest }) => ({ _id: id, ...rest });

const upsertSet = (Model, docs) =>
  Promise.all(docs.map((doc) => Model.updateOne({ _id: doc._id }, { $set: doc }, { upsert: true })));

const upsertInsert = (Model, docs) =>
  Promise.all(docs.map((doc) => Model.updateOne({ _id: doc._id }, { $setOnInsert: doc }, { upsert: true })));

async function seedCatalog(upsertOnly = false) {
  const fn = upsertOnly ? upsertSet : (Model, docs) => Model.insertMany(docs);
  await Promise.all([
    fn(M.Job, catalog.JOBS.map(withId)),
    fn(M.Internship, catalog.INTERNSHIPS.map(withId)),
    fn(M.Hackathon, catalog.HACKATHONS.map(withId)),
    fn(M.Course, catalog.COURSES.map(withId)),
    fn(M.EventItem, catalog.EVENTS.map(withId)),
    fn(M.Role, catalog.ROLES.map(({ name, ...r }) => ({ _id: name, ...r }))),
    fn(M.Roadmap, catalog.ROADMAPS.map(({ role, ...r }) => ({ _id: role, ...r }))),
    fn(M.Quiz, catalog.QUIZZES.map(({ skill, ...r }) => ({ _id: skill, ...r }))),
    fn(M.InterviewSet, Object.entries(catalog.INTERVIEW_QUESTIONS).map(([role, questions]) => ({ _id: role, questions }))),
    fn(M.Config, [
      { _id: 'colleges', value: catalog.COLLEGES },
      { _id: 'jobCategories', value: catalog.JOB_CATEGORIES },
      { _id: 'internshipCategories', value: catalog.INTERNSHIP_CATEGORIES },
      { _id: 'courseCategories', value: catalog.COURSE_CATEGORIES },
    ]),
    ...(upsertOnly
      ? catalog.COMPANIES.map((c, idx) => {
          const { id, ...rest } = c;
          return M.Company.updateOne(
            { _id: id },
            { $set: rest, $setOnInsert: { followers: idx < 5 ? ['u-anuj', 'u-ananya'] : [] } },
            { upsert: true },
          );
        })
      : [M.Company.insertMany(catalog.COMPANIES.map((c, idx) => ({ ...withId(c), followers: idx < 5 ? ['u-anuj', 'u-ananya'] : [] })))]),
  ]);
}

async function seedDemoData(upsertOnly = false) {
  const fn = upsertOnly ? upsertInsert : (Model, docs) => Model.insertMany(docs);
  const passHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const baseTime = new Date('2026-09-01T00:00:00.000Z').getTime();
  const at = new Date('2026-12-20T09:00:00.000Z');
  const n = (_id, type, tab, text, read = false) => ({ _id, userId: 'u-anuj', type, tab, text, read, createdAt: at });

  await fn(M.User, SEED_USERS.map((u) => withId({ ...u, passHash })));

  // Seeded communities keep their listed order below any community created later.
  const commDocs = SEED_COMMUNITIES.map((c, i) => ({
    ...withId(c),
    createdAt: new Date(baseTime - i * 60_000),
    posts: c.posts.map((p) => ({ ...p, createdAt: new Date(p.createdAt) })),
  }));
  await fn(M.Community, commDocs);
  if (upsertOnly) {
    // Backfill any missing seeded posts into existing seeded communities without duplicating or removing user posts.
    const postOps = [];
    for (const c of commDocs) {
      for (const p of c.posts) {
        postOps.push(
          M.Community.updateOne({ _id: c._id, 'posts.id': { $ne: p.id } }, { $push: { posts: p } }),
        );
      }
    }
    await Promise.all(postOps);
  }

  await fn(M.Group, SEED_GROUPS.map((g) => ({
    ...withId(g),
    createdAt: new Date(g.createdAt),
    posts: g.posts.map((p) => ({ ...p, createdAt: new Date(p.createdAt) })),
  })));
  await fn(M.Project, SEED_PROJECTS.map(withId));
  await fn(M.PostedOpportunity, SEED_POSTED_OPPORTUNITIES.map((p) => ({ ...withId(p), createdAt: new Date(p.createdAt) })));
  await fn(M.TeamPost, SEED_TEAM_POSTS.map((t, i) => ({
    ...withId(t),
    createdAt: new Date(baseTime - i * 60_000),
    replies: (t.replies ?? []).map((r) => ({ ...r, createdAt: new Date(r.createdAt) })),
  })));

  await fn(M.Connection, [
    { _id: 'c1', from: 'u-anuj', to: 'u-riya', status: 'accepted' },
    { _id: 'c2', from: 'u-sneha', to: 'u-anuj', status: 'accepted' },
    { _id: 'c3', from: 'u-aman', to: 'u-anuj', status: 'pending' },
    { _id: 'c4', from: 'u-devansh', to: 'u-anuj', status: 'pending' },
    { _id: 'c5', from: 'u-anuj', to: 'u-rohan', status: 'accepted' },
    { _id: 'c6', from: 'u-anuj', to: 'u-ananya', status: 'accepted' },
    { _id: 'c7', from: 'u-riya', to: 'u-rohan', status: 'accepted' },
    { _id: 'c8', from: 'u-sneha', to: 'u-isha', status: 'accepted' },
    { _id: 'c9', from: 'u-kabir', to: 'u-siddharth', status: 'accepted' },
  ]);
  await fn(M.Endorsement, [
    { _id: 'e1', skill: 'React', userId: 'u-anuj', by: 'u-riya' },
    { _id: 'e2', skill: 'JavaScript', userId: 'u-anuj', by: 'u-riya' },
    { _id: 'e3', skill: 'CSS', userId: 'u-anuj', by: 'u-sneha' },
    { _id: 'e4', skill: 'Node.js', userId: 'u-rohan', by: 'u-riya' },
    { _id: 'e5', skill: 'React', userId: 'u-ananya', by: 'u-anuj' },
  ]);

  // Starter roadmap progress & badges (keep u-anuj's "Full Stack Intern" untouched for smoke.mjs).
  await fn(M.RoadmapProgress, [
    { _id: 'u-anuj:Frontend Developer', userId: 'u-anuj', role: 'Frontend Developer', steps: [0, 1] },
    { _id: 'u-riya:Frontend Developer', userId: 'u-riya', role: 'Frontend Developer', steps: [0, 1, 2, 3, 4] },
    { _id: 'u-rohan:Backend Developer', userId: 'u-rohan', role: 'Backend Developer', steps: [0, 1, 2, 3, 4, 5] },
    { _id: 'u-ananya:Full Stack Intern', userId: 'u-ananya', role: 'Full Stack Intern', steps: [0, 1, 2, 3] },
    { _id: 'u-sneha:UI/UX Designer', userId: 'u-sneha', role: 'UI/UX Designer', steps: [0, 1, 2] },
    { _id: 'u-devansh:Machine Learning Engineer', userId: 'u-devansh', role: 'Machine Learning Engineer', steps: [0, 1, 2, 3] },
    { _id: 'u-vikram:AI / ML Intern', userId: 'u-vikram', role: 'AI / ML Intern', steps: [0, 1, 2, 3, 4] },
    { _id: 'u-isha:UI/UX Designer', userId: 'u-isha', role: 'UI/UX Designer', steps: [0, 1, 2, 3] },
    { _id: 'u-kabir:DevOps & SRE', userId: 'u-kabir', role: 'DevOps & SRE', steps: [0, 1, 2, 3, 4] },
  ]);
  await fn(M.UserBadges, [
    { _id: 'u-anuj', names: ['Frontend Developer · 25%'] },
    { _id: 'u-riya', names: ['Frontend Developer · 25%', 'Frontend Developer · 50%', 'React Quiz Pass'] },
    { _id: 'u-rohan', names: ['Backend Developer · 25%', 'Backend Developer · 50%', 'Backend Developer · 100%', 'Node.js Quiz Pass', 'MongoDB Quiz Pass'] },
    { _id: 'u-ananya', names: ['Full Stack Intern · 25%', 'Full Stack Intern · 50%', 'JavaScript Quiz Pass'] },
    { _id: 'u-sneha', names: ['UI/UX Designer · 25%', 'UI/UX Designer · 50%'] },
    { _id: 'u-devansh', names: ['Machine Learning Engineer · 25%', 'Machine Learning Engineer · 50%', 'Python Quiz Pass'] },
    { _id: 'u-vikram', names: ['AI / ML Intern · 25%', 'AI / ML Intern · 50%', 'Python Quiz Pass'] },
    { _id: 'u-isha', names: ['UI/UX Designer · 25%', 'UI/UX Designer · 50%', 'UI/UX Designer · 100%'] },
    { _id: 'u-kabir', names: ['DevOps & SRE · 25%', 'DevOps & SRE · 50%', 'TypeScript Quiz Pass'] },
  ]);
  await fn(M.QuizResult, [
    { _id: 'qr-seed1', userId: 'u-riya', skill: 'React', score: 5, total: 5, passed: true, date: new Date('2026-12-10T10:00:00.000Z') },
    { _id: 'qr-seed2', userId: 'u-rohan', skill: 'Node.js', score: 5, total: 5, passed: true, date: new Date('2026-12-12T10:00:00.000Z') },
    { _id: 'qr-seed3', userId: 'u-rohan', skill: 'MongoDB', score: 4, total: 5, passed: true, date: new Date('2026-12-14T10:00:00.000Z') },
    { _id: 'qr-seed4', userId: 'u-ananya', skill: 'JavaScript', score: 4, total: 5, passed: true, date: new Date('2026-12-16T10:00:00.000Z') },
    { _id: 'qr-seed5', userId: 'u-devansh', skill: 'Python', score: 5, total: 5, passed: true, date: new Date('2026-12-17T10:00:00.000Z') },
    { _id: 'qr-seed6', userId: 'u-kabir', skill: 'TypeScript', score: 5, total: 5, passed: true, date: new Date('2026-12-18T10:00:00.000Z') },
  ]);

  // Starter lists, applications (job-10 left untouched for smoke.mjs), course progress & referrals.
  await fn(M.UserList, [
    {
      _id: 'list-seed1', owner: 'u-anuj', name: 'Dream Product Roles', kind: 'listings', private: true,
      items: [{ refType: 'job', refId: 'job-1' }, { refType: 'job', refId: 'job-13' }, { refType: 'internship', refId: 'int-9' }],
    },
  ]);
  await fn(M.Application, [
    { _id: 'app-seed1', userId: 'u-anuj', jobId: 'int-7', jobType: 'internship', status: 'Saved', updatedAt: at, notes: 'Highlight CareerUp MERN architecture.', applied: false },
    { _id: 'app-seed2', userId: 'u-anuj', jobId: 'job-2', jobType: 'job', status: 'Applied', updatedAt: at, notes: 'Referred through college alumni list.', applied: true },
    { _id: 'app-seed3', userId: 'u-anuj', jobId: 'int-9', jobType: 'internship', status: 'Interview', updatedAt: at, notes: 'React hooks & state machine prep scheduled.', applied: true },
  ]);
  await fn(M.CourseProgress, [
    { _id: 'u-anuj:course-3', userId: 'u-anuj', courseId: 'course-3', status: 'completed' },
    { _id: 'u-anuj:course-4', userId: 'u-anuj', courseId: 'course-4', status: 'started' },
  ]);
  await fn(M.Referral, [
    { _id: 'rf-seed1', from: 'u-anuj', alumnusId: 'u-rohan', jobId: 'int-9', note: 'Shipped QuickResume ATS Diff this week — would love a referral for the Razorpay frontend intern role!', status: 'Requested' },
  ]);

  await fn(M.Notification, [
    n('n1', 'likes', 'Updates', 'Riya Sharma boosted your ship: QuickResume ATS Diff'),
    n('n2', 'jobs', 'Updates', 'Rohan Kulkarni posted a new internship: Backend Intern – Checkout Team'),
    n('n3', 'requests', 'Updates', 'You have a new connection request from Aman Verma'),
    n('n4', 'events', 'Updates', 'AWS organized a new event: Build with AWS', true),
    n('n5', 'mentions', 'Mentions', 'Ananya Deshmukh left a suggestion on QuickResume ATS Diff'),
    n('n6', 'messages', 'Messages', 'Riya Sharma sent you a message'),
  ]);
  await fn(M.Message, [
    { _id: 'm1', from: 'u-riya', to: 'u-anuj', text: 'Hey! Are you joining the hackathon?', createdAt: at },
    { _id: 'm2', from: 'u-anuj', to: 'u-riya', text: 'Yes! Wrapping up our Ship Launchpad demo before Friday.', createdAt: new Date(at.getTime() + 10 * 60_000) },
    { _id: 'm3', from: 'u-sneha', to: 'u-anuj', text: 'Loved your QuickResume UI — want to swap feedback on TransitMate?', createdAt: new Date(at.getTime() + 45 * 60_000) },
  ]);

  // Original CareerUp features
  await fn(M.Launch, SEED_LAUNCHES.map((l) => ({
    ...withId(l),
    createdAt: new Date(l.createdAt),
    comments: (l.comments ?? []).map((c) => ({ ...c, createdAt: new Date(c.createdAt) })),
  })));
  await fn(M.MockSession, SEED_MOCK_SESSIONS.map((s) => ({ ...withId(s), createdAt: new Date(s.createdAt) })));
  await fn(M.RoastRequest, SEED_ROASTS.map((r) => ({
    ...withId(r),
    createdAt: new Date(r.createdAt),
    feedbacks: (r.feedbacks ?? []).map((f) => ({ ...f, createdAt: new Date(f.createdAt) })),
  })));
  await fn(M.Playbook, SEED_PLAYBOOKS.map((p) => ({ ...withId(p), createdAt: new Date(p.createdAt) })));
  await fn(M.SprintLog, createSeedSprints().map((s) => ({ ...withId(s), createdAt: new Date(s.createdAt) })));
  await fn(M.Certificate, [
    {
      _id: 'CUP-2026-ANUJ01',
      userId: 'u-anuj',
      field: 'Full Stack Intern',
      category: 'Role Track',
      recipientName: 'Anuj Jha',
      college: 'SRTCE',
      headline: 'CS Junior · Full-Stack & Cloud Enthusiast',
      degree: 'B.Tech Computer Science',
      gradYear: 2027,
      score: 86,
      skillsVerified: ['React', 'JavaScript', 'Node.js', 'MongoDB', 'CSS'],
      projectsCount: 3,
      badgesCount: 4,
      theme: 'emerald',
      issuer: 'CareerUp Launchpad Authority',
      issuedAt: new Date('2026-12-18T10:30:00.000Z'),
      revoked: false,
    },
    {
      _id: 'CUP-2026-ANUJ02',
      userId: 'u-anuj',
      field: 'Frontend Developer',
      category: 'Role Track',
      recipientName: 'Anuj Jha',
      college: 'SRTCE',
      headline: 'CS Junior · Full-Stack & Cloud Enthusiast',
      degree: 'B.Tech Computer Science',
      gradYear: 2027,
      score: 92,
      skillsVerified: ['React', 'JavaScript', 'CSS', 'HTML'],
      projectsCount: 3,
      badgesCount: 4,
      theme: 'obsidian',
      issuer: 'CareerUp Launchpad Authority',
      issuedAt: new Date('2026-12-20T14:15:00.000Z'),
      revoked: false,
    },
    {
      _id: 'CUP-2026-RIYA01',
      userId: 'u-riya',
      field: 'Frontend Developer',
      category: 'Role Track',
      recipientName: 'Riya Sharma',
      college: 'SRTCE',
      headline: 'Software Engineer @ Razorpay · Frontend & Design Systems',
      degree: 'B.Tech Computer Science',
      gradYear: 2024,
      score: 96,
      skillsVerified: ['React', 'TypeScript', 'CSS', 'Testing', 'JavaScript'],
      projectsCount: 2,
      badgesCount: 5,
      theme: 'violet',
      issuer: 'CareerUp Launchpad Authority',
      issuedAt: new Date('2026-12-10T09:00:00.000Z'),
      revoked: false,
    },
  ]);
}

/** Wipes everything and inserts a fresh copy of the demo data. */
export async function seedDatabase() {
  await Promise.all(Object.values(mongoose.models).map((m) => m.deleteMany({})));
  await seedCatalog(false);
  await seedDemoData(false);
}

const LEGACY_BROKEN_URL_RE = /^https?:\/\/(github\.com\/(anujjha|riya-sharma|rohan-kulkarni|ananya-d|sneha-p|devansh-m|vikram-rao|isha-g|kabir-m|neha-c|siddharth-m|aman-v)(\/|$)|([^/]+\.)?anujjha\.dev(\/|$)|[^/]+\.example\.com(\/|$)|hooks\.rohan\.dev(\/|$)|tracker\.ananya\.dev(\/|$)|cp\.devansh\.dev(\/|$)|figma\.com\/@snehapatil(\/|$)|npmjs\.com\/package\/contract-guard(\/|$))/i;

/** Repairs old seeded placeholder GitHub/demo URLs in persistent DBs without overwriting real user edits. */
async function repairLegacySeedLinks() {
  const ops = [];
  for (const u of SEED_USERS) {
    if (u.github) {
      ops.push(M.User.updateOne({ _id: u.id, github: LEGACY_BROKEN_URL_RE }, { $set: { github: u.github } }));
    }
  }
  for (const p of SEED_PROJECTS) {
    ops.push(M.Project.updateOne({ _id: p.id, github: LEGACY_BROKEN_URL_RE }, { $set: { github: p.github } }));
    ops.push(M.Project.updateOne({ _id: p.id, demo: LEGACY_BROKEN_URL_RE }, { $set: { demo: p.demo } }));
  }
  for (const l of SEED_LAUNCHES) {
    ops.push(M.Launch.updateOne({ _id: l.id, repoUrl: LEGACY_BROKEN_URL_RE }, { $set: { repoUrl: l.repoUrl } }));
    ops.push(M.Launch.updateOne({ _id: l.id, liveUrl: LEGACY_BROKEN_URL_RE }, { $set: { liveUrl: l.liveUrl } }));
  }
  for (const r of SEED_ROASTS) {
    ops.push(M.RoastRequest.updateOne({ _id: r.id, portfolioUrl: LEGACY_BROKEN_URL_RE }, { $set: { portfolioUrl: r.portfolioUrl } }));
  }
  await Promise.all(ops);
}

/** Idempotently upserts catalog & missing demo records so restarting never destroys real user accounts or edits. */
export async function ensureSeeded() {
  await seedCatalog(true);
  await seedDemoData(true);
  await repairLegacySeedLinks();
  // Auto-issue official certificates for any completed courses, passed quizzes, or 100% roadmaps
  await Promise.all(['u-anuj', 'u-riya', 'u-rohan', 'u-isha'].map((uid) => syncEarnedCertificatesForUser(uid, { silent: true })));
  await Promise.all([
    M.User.updateMany({ targetRole: { $exists: false } }, { $set: { targetRole: 'Full Stack Intern' } }),
    M.User.updateMany({ accentTheme: { $exists: false } }, { $set: { accentTheme: 'emerald' } }),
  ]);
  console.log('Catalog and CareerUp feature seed data synced (idempotent).');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await mongoose.connect(config.mongoUri);
  await seedDatabase();
  console.log(`Database reset and seeded: ${config.mongoUri}`);
  console.log('Demo login: anuj@careerup.dev / careerup123');
  await mongoose.disconnect();
}
