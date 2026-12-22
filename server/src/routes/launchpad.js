// Original CareerUp features (Zod-validated + Socket.IO real-time sync):
// Ship Launchpad, Peer Prep Arena (Mocks + Resume Roasts), Placement Playbooks, Daily Career Sprints,
// CareerPilot AI Agent, and Verifiable Certificates with Scannable QR Codes.
import crypto from 'node:crypto';
import os from 'node:os';
import { Router } from 'express';
import QRCode from 'qrcode';
import * as M from '../models/index.js';
import { requireAuth } from '../middleware/auth.js';
import { ah, bad, forbidden, newId, notFound, notify, out } from '../lib/util.js';
import { emitSync } from '../lib/realtime.js';
import { syncLiveJobs } from '../lib/liveJobs.js';
import { getAgentStatus, runCareerAgent } from '../lib/agent.js';
import { signCertificateJws, verifyCertificateJws } from '../lib/authSecurity.js';
import {
  agentChatSchema,
  completeMockSchema,
  createCertificateSchema,
  createLaunchSchema,
  createMockSchema,
  createPlaybookSchema,
  createRoastSchema,
  launchCommentSchema,
  logSprintSchema,
  roastFeedbackSchema,
  validate,
} from '../lib/schemas.js';

const router = Router();
export const publicCertificateRoutes = Router();

function detectLanIp() {
  const nets = os.networkInterfaces();
  for (const list of Object.values(nets)) {
    for (const iface of list || []) {
      if (iface.family === 'IPv4' && !iface.internal) return iface.address;
    }
  }
  return null;
}

function buildOfflineQrPayload(cert, verifyUrl) {
  return [
    'CAREERUP VERIFIED CERTIFICATE',
    `ID: ${cert._id}`,
    `Student: ${cert.recipientName}`,
    cert.college ? `College: ${cert.college}` : '',
    cert.degree ? `Degree: ${cert.degree} (${cert.gradYear})` : '',
    `Field: ${cert.field} (${cert.category})`,
    `Readiness/Score: ${cert.score}%`,
    cert.skillsVerified?.length ? `Verified Skills: ${cert.skillsVerified.join(', ')}` : '',
    `Issued: ${new Date(cert.issuedAt).toISOString().slice(0, 10)}`,
    `Verify: ${verifyUrl}`,
  ].filter(Boolean).join('\n');
}

// ---------- Public Verifiable Certificate Endpoints (No login required for QR scanners) ----------
publicCertificateRoutes.get('/certificates/host-info', (_req, res) => {
  res.json({ lanIp: detectLanIp(), port: Number(process.env.PORT) || 5000 });
});

publicCertificateRoutes.get('/certificates/verify/:id', ah(async (req, res) => {
  const cert = await M.Certificate.findById(req.params.id).lean();
  if (!cert) throw notFound('Certificate not found. Check the credential ID and try again.');

  const [user, projects, launches, badgeDoc, quizzes, sprintCount] = await Promise.all([
    M.User.findById(cert.userId).select('name college headline degree gradYear location about avatarUrl github skills targetRole isAlumnus isMentor').lean(),
    M.Project.find({ userId: cert.userId }).lean(),
    M.Launch.find({ author: cert.userId }).sort({ createdAt: -1 }).limit(6).lean(),
    M.UserBadges.findById(cert.userId).lean(),
    M.QuizResult.find({ userId: cert.userId, passed: true }).sort({ date: -1 }).lean(),
    M.SprintLog.countDocuments({ userId: cert.userId }),
  ]);

  const cryptography = await verifyCertificateJws(cert);

  res.json({
    valid: !cert.revoked && cryptography.signatureValid,
    cryptography,
    certificate: out(cert),
    student: user
      ? {
          id: user._id,
          name: user.name,
          college: user.college,
          headline: user.headline,
          degree: user.degree,
          gradYear: user.gradYear,
          location: user.location,
          about: user.about,
          avatarUrl: user.avatarUrl || '',
          github: user.github || '',
          skills: user.skills || [],
          targetRole: user.targetRole || '',
          isAlumnus: Boolean(user.isAlumnus),
          isMentor: Boolean(user.isMentor),
        }
      : {
          id: cert.userId,
          name: cert.recipientName,
          college: cert.college,
          headline: cert.headline,
          degree: cert.degree,
          gradYear: cert.gradYear,
          location: '',
          about: '',
          avatarUrl: '',
          github: '',
          skills: cert.skillsVerified || [],
          targetRole: cert.field,
          isAlumnus: false,
          isMentor: false,
        },
    projects: projects.map((p) => ({
      id: p._id,
      title: p.title,
      stack: p.stack || [],
      summary: p.summary || '',
      github: p.github || '',
      demo: p.demo || '',
    })),
    launches: launches.map((l) => ({
      id: l._id,
      title: l.title,
      tagline: l.tagline,
      category: l.category,
      techStack: l.techStack || [],
      liveUrl: l.liveUrl || '',
      repoUrl: l.repoUrl || '',
      upvotesCount: (l.upvotes || []).length,
    })),
    badges: badgeDoc?.names || [],
    passedQuizzes: quizzes.map((q) => ({ skill: q.skill, score: q.score, total: q.total, date: q.date })),
    sprintCount,
  });
}));

publicCertificateRoutes.get('/certificates/:id/qr.png', ah(async (req, res) => {
  const cert = await M.Certificate.findById(req.params.id).lean();
  if (!cert) throw notFound('Certificate not found.');
  const rawOrigin = typeof req.query.origin === 'string' && /^https?:\/\/[^/\s]+$/i.test(req.query.origin)
    ? req.query.origin
    : `${req.protocol}://${req.get('host')}`;
  const verifyUrl = `${rawOrigin}/verify/${encodeURIComponent(cert._id)}`;
  const payload = req.query.mode === 'details' ? buildOfflineQrPayload(cert, verifyUrl) : verifyUrl;
  const png = await QRCode.toBuffer(payload, { type: 'png', width: 320, margin: 2, errorCorrectionLevel: 'M' });
  res.setHeader('Content-Type', 'image/png');
  res.setHeader('Cache-Control', 'no-store');
  res.send(png);
}));

router.use(requireAuth);

// ---------- Ship Launchpad ----------
router.post('/launches', validate(createLaunchSchema), ah(async (req, res) => {
  const me = req.me;
  const { id, title, tagline, category, techStack, liveUrl, repoUrl, buildLog, lookingFor } = req.body;
  await M.Launch.create({
    _id: newId('launch', id),
    author: me._id,
    title,
    tagline,
    category,
    techStack,
    liveUrl,
    repoUrl,
    buildLog,
    lookingFor,
    upvotes: [me._id],
    comments: [],
  });

  const have = new Set(me.skills.map((s) => s.toLowerCase()));
  const extra = techStack.filter((s) => !have.has(s.toLowerCase()));
  if (extra.length) await M.User.updateOne({ _id: me._id }, { $push: { skills: { $each: extra } } });
  emitSync();
  res.status(201).json({ ok: true });
}));

router.post('/launches/:id/upvote', ah(async (req, res) => {
  const launch = await M.Launch.findById(req.params.id);
  if (!launch) throw notFound('Ship not found.');
  const idx = launch.upvotes.indexOf(req.me._id);
  let boosted = false;
  if (idx >= 0) {
    launch.upvotes.splice(idx, 1);
  } else {
    launch.upvotes.push(req.me._id);
    boosted = true;
  }
  await launch.save();
  if (boosted && launch.author !== req.me._id) {
    await notify(launch.author, 'likes', `${req.me.name} boosted your ship: ${launch.title}`);
  }
  emitSync();
  res.json({ ok: true, boosted, count: launch.upvotes.length });
}));

router.post('/launches/:id/comments', validate(launchCommentSchema), ah(async (req, res) => {
  const launch = await M.Launch.findById(req.params.id);
  if (!launch) throw notFound('Ship not found.');
  const { id, kind, text } = req.body;
  launch.comments.push({ id: newId('lc', id), author: req.me._id, kind, text, createdAt: new Date() });
  await launch.save();
  if (launch.author !== req.me._id) {
    await notify(launch.author, 'mentions', `${req.me.name} left ${kind.toLowerCase()} on ${launch.title}`);
  }
  emitSync();
  res.status(201).json({ ok: true });
}));

router.delete('/launches/:id', ah(async (req, res) => {
  const r = await M.Launch.deleteOne({ _id: req.params.id, author: req.me._id });
  if (!r.deletedCount) throw notFound('Ship not found.');
  emitSync();
  res.json({ ok: true });
}));

// ---------- Peer Prep Arena: 1-on-1 Mock Interviews ----------
router.post('/mock-sessions', validate(createMockSchema), ah(async (req, res) => {
  const { id, topic, targetRole, level, scheduledAt, durationMin, meetingUrl, focusNotes } = req.body;
  await M.MockSession.create({
    _id: newId('mock', id),
    host: req.me._id,
    partner: '',
    topic,
    targetRole: targetRole || 'Full Stack Intern',
    level,
    scheduledAt,
    durationMin,
    meetingUrl,
    focusNotes,
    status: 'open',
    takeaways: '',
  });
  emitSync();
  res.status(201).json({ ok: true });
}));

router.post('/mock-sessions/:id/book', ah(async (req, res) => {
  const session = await M.MockSession.findById(req.params.id);
  if (!session) throw notFound('Mock session not found.');
  if (session.host === req.me._id) throw bad('Cannot book your own slot.');
  if (session.status !== 'open') throw bad('This slot is already booked.');
  session.partner = req.me._id;
  session.status = 'booked';
  await session.save();
  await notify(session.host, 'events', `${req.me.name} booked your ${session.topic} mock interview`);
  emitSync();
  res.json({ ok: true });
}));

router.patch('/mock-sessions/:id/complete', validate(completeMockSchema), ah(async (req, res) => {
  const session = await M.MockSession.findById(req.params.id);
  if (!session) throw notFound('Mock session not found.');
  if (req.me._id !== session.host && req.me._id !== session.partner) throw forbidden();
  if (session.status === 'open') throw bad('Session must be booked first.');
  session.status = 'completed';
  session.takeaways = req.body.takeaways;
  await session.save();
  const other = req.me._id === session.host ? session.partner : session.host;
  if (other) {
    await notify(other, 'updates', `${req.me.name} completed your ${session.topic} mock interview and saved takeaways`);
  }
  emitSync();
  res.json({ ok: true });
}));

router.delete('/mock-sessions/:id', ah(async (req, res) => {
  const r = await M.MockSession.deleteOne({ _id: req.params.id, host: req.me._id, status: 'open' });
  if (!r.deletedCount) throw notFound('Open mock session not found.');
  emitSync();
  res.json({ ok: true });
}));

// ---------- Peer Prep Arena: Resume & Portfolio Roast ----------
router.post('/roasts', validate(createRoastSchema), ah(async (req, res) => {
  const { id, title, highlights, targetRole, portfolioUrl, focusAreas } = req.body;
  await M.RoastRequest.create({
    _id: newId('roast', id),
    author: req.me._id,
    title,
    targetRole: targetRole || 'Full Stack Intern',
    highlights,
    portfolioUrl,
    focusAreas,
    feedbacks: [],
  });
  emitSync();
  res.status(201).json({ ok: true });
}));

router.post('/roasts/:id/feedback', validate(roastFeedbackSchema), ah(async (req, res) => {
  const roast = await M.RoastRequest.findById(req.params.id);
  if (!roast) throw notFound('Roast request not found.');
  const { id, strength, improvement, score } = req.body;
  roast.feedbacks.push({
    id: newId('rfb', id),
    author: req.me._id,
    strength,
    improvement,
    score,
    createdAt: new Date(),
  });
  await roast.save();
  if (roast.author !== req.me._id) {
    await notify(roast.author, 'mentions', `${req.me.name} reviewed your resume roast: ${roast.title}`);
  }
  emitSync();
  res.status(201).json({ ok: true });
}));

// ---------- Placement Playbooks ----------
router.post('/playbooks', validate(createPlaybookSchema), ah(async (req, res) => {
  const { id, company, role, kind, college, difficulty, outcome, rounds, questionsAsked, tips } = req.body;
  await M.Playbook.create({
    _id: newId('pb', id),
    author: req.me._id,
    company,
    role,
    kind,
    college: req.me.college || college,
    difficulty,
    outcome,
    rounds,
    questionsAsked,
    tips,
    helpful: [req.me._id],
  });
  emitSync();
  res.status(201).json({ ok: true });
}));

router.post('/playbooks/:id/helpful', ah(async (req, res) => {
  const pb = await M.Playbook.findById(req.params.id);
  if (!pb) throw notFound('Playbook not found.');
  const idx = pb.helpful.indexOf(req.me._id);
  if (idx >= 0) pb.helpful.splice(idx, 1); else pb.helpful.push(req.me._id);
  await pb.save();
  emitSync();
  res.json({ ok: true, count: pb.helpful.length });
}));

// ---------- Daily Career Sprints ----------
router.post('/sprints', validate(logSprintSchema), ah(async (req, res) => {
  const day = req.body.day || new Date().toISOString().slice(0, 10);
  const { focus, minutes, note } = req.body;
  await M.SprintLog.updateOne(
    { _id: `sp:${req.me._id}:${day}` },
    { $set: { userId: req.me._id, day, focus, minutes, note, createdAt: new Date() } },
    { upsert: true },
  );
  emitSync();
  res.status(201).json({ ok: true });
}));

// ---------- Real Companies Hub & Live ATS Sync ----------
router.post('/companies/:id/follow', ah(async (req, res) => {
  const co = await M.Company.findById(req.params.id);
  if (!co) throw notFound('Company not found.');
  const idx = co.followers.indexOf(req.me._id);
  let following = false;
  if (idx >= 0) {
    co.followers.splice(idx, 1);
  } else {
    co.followers.push(req.me._id);
    following = true;
  }
  await co.save();
  emitSync();
  res.json({ ok: true, following, count: co.followers.length });
}));

router.post('/companies/sync-live', ah(async (_req, res) => {
  const summary = await syncLiveJobs();
  emitSync();
  res.json({ ok: true, ...summary });
}));

// ---------- CareerPilot AI Student Agent ----------
router.get('/agent/status', (_req, res) => res.json(getAgentStatus()));

router.post('/agent/chat', validate(agentChatSchema), ah(async (req, res) => {
  const userMsg = await M.AgentMessage.create({
    _id: newId('ag'),
    userId: req.me._id,
    role: 'user',
    text: req.body.message,
    engine: 'user',
    toolsUsed: [],
    actions: [],
    mutated: false,
  });

  const result = await runCareerAgent(req.me, req.body.message);
  const assistantMsg = await M.AgentMessage.create({
    _id: newId('ag'),
    userId: req.me._id,
    role: 'assistant',
    text: result.text,
    engine: result.engine,
    toolsUsed: result.toolsUsed,
    actions: result.actions,
    mutated: result.mutated,
  });

  emitSync([req.me._id]);
  const toJson = (d) => {
    const obj = d.toObject();
    const { _id, ...rest } = obj;
    return { id: _id, ...rest };
  };
  res.status(201).json({
    ok: true,
    userMessage: toJson(userMsg),
    assistantMessage: toJson(assistantMsg),
    mutated: result.mutated,
  });
}));

router.delete('/agent/history', ah(async (req, res) => {
  await M.AgentMessage.deleteMany({ userId: req.me._id });
  emitSync([req.me._id]);
  res.json({ ok: true });
}));

// ---------- Authenticated Certificate Issuance & Management ----------
router.post('/certificates', validate(createCertificateSchema), ah(async (req, res) => {
  const me = req.me;
  const { field, category, skillsVerified, theme } = req.body;

  const [roleDoc, projectsCount, badgeDoc, quizzes] = await Promise.all([
    M.Role.findById(field).lean(),
    M.Project.countDocuments({ userId: me._id }),
    M.UserBadges.findById(me._id).lean(),
    M.QuizResult.find({ userId: me._id, passed: true }).lean(),
  ]);

  const userSkillSet = new Set((me.skills || []).map((s) => s.toLowerCase()));
  let chosenSkills = skillsVerified.length ? skillsVerified : [];
  if (!chosenSkills.length) {
    if (roleDoc?.skills?.length) {
      const matched = roleDoc.skills.filter((s) => userSkillSet.has(s.toLowerCase()));
      chosenSkills = matched.length ? matched : roleDoc.skills.slice(0, 5);
    } else if (me.skills?.length) {
      chosenSkills = me.skills.slice(0, 6);
    } else {
      chosenSkills = [field];
    }
  }

  // Compute an authentic readiness / verification score grounded in the student's MongoDB records
  let score = 85;
  if (roleDoc?.skills?.length) {
    const matched = roleDoc.skills.filter((s) => userSkillSet.has(s.toLowerCase())).length;
    score = Math.max(60, Math.min(100, Math.round((matched / roleDoc.skills.length) * 100) + (projectsCount >= 2 ? 12 : 5)));
  } else {
    const matchingQuiz = quizzes.find((q) => q.skill.toLowerCase() === field.toLowerCase());
    if (matchingQuiz && matchingQuiz.total > 0) {
      score = Math.round((matchingQuiz.score / matchingQuiz.total) * 100);
    } else {
      score = Math.min(98, 76 + Math.min(14, (me.skills?.length || 0) * 2) + Math.min(8, projectsCount * 3));
    }
  }

  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  const certId = `CUP-${year}-${suffix}`;
  const badgeName = `Certified Â· ${field}`;
  const existingBadges = badgeDoc?.names || [];
  const nextBadgesCount = existingBadges.includes(badgeName) ? existingBadges.length : existingBadges.length + 1;

  const certDraft = {
    _id: certId,
    userId: me._id,
    field,
    category,
    recipientName: me.name,
    college: me.college || '',
    headline: me.headline || '',
    degree: me.degree || '',
    gradYear: me.gradYear || 2027,
    score,
    skillsVerified: chosenSkills,
    projectsCount,
    badgesCount: nextBadgesCount,
    theme,
    issuer: 'CareerUp Launchpad Authority',
    issuedAt: new Date(),
    revoked: false,
  };
  const { jwsToken, fingerprint } = await signCertificateJws(certDraft);
  const created = await M.Certificate.create({ ...certDraft, jwsToken, fingerprint });

  await M.UserBadges.updateOne({ _id: me._id }, { $addToSet: { names: badgeName } }, { upsert: true });
  await notify(me._id, 'updates', 'Updates', `Issued verifiable certificate (${certId}) for ${field}`);
  emitSync([me._id]);

  res.status(201).json({ ok: true, certificate: out(created.toObject()) });
}));

router.delete('/certificates/:id', ah(async (req, res) => {
  const deleted = await M.Certificate.findOneAndDelete({ _id: req.params.id, userId: req.me._id });
  if (!deleted) throw notFound('Certificate not found or you do not own it.');
  emitSync([req.me._id]);
  res.json({ ok: true });
}));

export default router;
