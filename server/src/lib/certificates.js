// Organization-only automatic certification engine.
// Certificates are minted ONLY by the CareerUp server when a student completes verified milestones
// (completing a course, passing a server-graded quiz >= 80%, or finishing 100% of a role roadmap).
import crypto from 'node:crypto';
import * as M from '../models/index.js';
import { signCertificateJws } from './authSecurity.js';
import { notify, out } from './util.js';
import { emitSync } from './realtime.js';

const THEME_BY_CATEGORY = {
  'Role Track': 'emerald',
  'Skill Mastery': 'violet',
  'Course Completion': 'obsidian',
};

const ISSUER_NAME = 'CareerUp Launchpad Authority';

/**
 * Automatically issues (or upgrades on a higher quiz score) an official, JWS-signed certificate
 * for a verified student milestone. Idempotent per (userId, category, field).
 */
export async function awardMilestoneCertificate({
  userId,
  category,
  field,
  score = 100,
  skillsVerified = [],
  silent = false,
}) {
  const user = await M.User.findById(userId).lean();
  if (!user) return null;

  const cleanScore = Math.max(0, Math.min(100, Math.round(Number(score) || 100)));
  const cleanSkills = Array.from(
    new Set((skillsVerified.length ? skillsVerified : [field]).map((s) => String(s).trim()).filter(Boolean)),
  ).slice(0, 10);

  const [existing, projectsCount, badgeDoc] = await Promise.all([
    M.Certificate.findOne({ userId, category, field, revoked: { $ne: true } }),
    M.Project.countDocuments({ userId }),
    M.UserBadges.findById(userId).lean(),
  ]);

  const badgeName = `Certified · ${field}`;
  const existingBadges = badgeDoc?.names || [];
  const nextBadgesCount = existingBadges.includes(badgeName) ? existingBadges.length : existingBadges.length + 1;

  if (existing) {
    if (cleanScore > (existing.score || 0)) {
      existing.score = cleanScore;
      existing.skillsVerified = cleanSkills;
      existing.projectsCount = projectsCount;
      existing.badgesCount = nextBadgesCount;
      const { jwsToken, fingerprint } = await signCertificateJws(existing.toObject());
      existing.jwsToken = jwsToken;
      existing.fingerprint = fingerprint;
      await existing.save();
      if (!silent) {
        await notify(userId, 'updates', `Upgraded your ${category} certificate (${existing._id}) for ${field} to ${cleanScore}%`);
        emitSync([userId]);
      }
      return { certificate: out(existing.toObject()), isNew: false, upgraded: true };
    }
    return { certificate: out(existing.toObject()), isNew: false, upgraded: false };
  }

  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  const certId = `CUP-${year}-${suffix}`;
  const theme = THEME_BY_CATEGORY[category] || 'emerald';

  const certDraft = {
    _id: certId,
    userId,
    field,
    category,
    recipientName: user.name,
    college: user.college || '',
    headline: user.headline || '',
    degree: user.degree || '',
    gradYear: user.gradYear || 2027,
    score: cleanScore,
    skillsVerified: cleanSkills,
    projectsCount,
    badgesCount: nextBadgesCount,
    theme,
    issuer: ISSUER_NAME,
    issuedAt: new Date(),
    revoked: false,
  };

  const { jwsToken, fingerprint } = await signCertificateJws(certDraft);
  const created = await M.Certificate.create({ ...certDraft, jwsToken, fingerprint });

  await M.UserBadges.updateOne({ _id: userId }, { $addToSet: { names: badgeName } }, { upsert: true });
  if (!silent) {
    await notify(userId, 'updates', `CareerUp auto-issued your ${category} certificate (${certId}) for ${field}`);
    emitSync([userId]);
  }

  return { certificate: out(created.toObject()), isNew: true, upgraded: false };
}

/**
 * Reconciles all verified MongoDB milestones for a student (completed courses, passed quizzes >= 80%,
 * and 100% completed role roadmaps) and auto-issues any missing official certificates.
 */
export async function syncEarnedCertificatesForUser(userId, { silent = false } = {}) {
  const [courseRows, courses, quizRows, roadmapRows, roadmaps, roles] = await Promise.all([
    M.CourseProgress.find({ userId, status: 'completed' }).lean(),
    M.Course.find().lean(),
    M.QuizResult.find({ userId, passed: true }).lean(),
    M.RoadmapProgress.find({ userId }).lean(),
    M.Roadmap.find().lean(),
    M.Role.find().lean(),
  ]);

  const courseById = new Map(courses.map((c) => [c._id, c]));
  const roadmapByRole = new Map(roadmaps.map((r) => [r._id, r]));
  const roleByName = new Map(roles.map((r) => [r._id, r]));
  const newlyAwarded = [];

  // 1. Completed Courses -> Course Completion certificate
  for (const cp of courseRows) {
    const course = courseById.get(cp.courseId);
    if (!course) continue;
    const res = await awardMilestoneCertificate({
      userId,
      category: 'Course Completion',
      field: course.title,
      score: 100,
      skillsVerified: course.skills?.length ? course.skills : [course.category],
      silent,
    });
    if (res?.isNew || res?.upgraded) newlyAwarded.push(res.certificate);
  }

  // 2. Passed Server-Graded Skill Quizzes -> Skill Mastery certificate (best score per skill)
  const bestQuizBySkill = new Map();
  for (const qr of quizRows) {
    if (!qr.total) continue;
    const pct = Math.round((qr.score / qr.total) * 100);
    if (pct > (bestQuizBySkill.get(qr.skill) ?? -1)) bestQuizBySkill.set(qr.skill, pct);
  }
  for (const [skill, pct] of bestQuizBySkill.entries()) {
    const res = await awardMilestoneCertificate({
      userId,
      category: 'Skill Mastery',
      field: skill,
      score: pct,
      skillsVerified: [skill],
      silent,
    });
    if (res?.isNew || res?.upgraded) newlyAwarded.push(res.certificate);
  }

  // 3. 100% Completed Role Roadmaps -> Role Track certificate
  for (const rp of roadmapRows) {
    const rm = roadmapByRole.get(rp.role);
    if (!rm?.steps?.length) continue;
    const doneCount = new Set(rp.steps || []).size;
    if (doneCount < rm.steps.length) continue;
    const roleDoc = roleByName.get(rp.role);
    const skills = roleDoc?.skills?.length
      ? roleDoc.skills
      : Array.from(new Set(rm.steps.map((s) => s.skill).filter(Boolean)));
    const res = await awardMilestoneCertificate({
      userId,
      category: 'Role Track',
      field: rp.role,
      score: 100,
      skillsVerified: skills,
      silent,
    });
    if (res?.isNew || res?.upgraded) newlyAwarded.push(res.certificate);
  }

  return newlyAwarded;
}
