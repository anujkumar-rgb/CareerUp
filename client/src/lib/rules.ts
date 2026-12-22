// Documented, explainable business rules (NFR9). Pure functions, no AI.
import type { Job, Internship, Role, Course, User, Project } from '@/data/types';

const norm = (s: string) => s.trim().toLowerCase();

/** Match % = matched skills / required skills x 100 (FR26, Traceability #35). */
export function matchPercent(profileSkills: string[], requiredSkills: string[]): number {
  if (requiredSkills.length === 0) {
    return 0;
  }
  const have = new Set(profileSkills.map(norm));
  const matched = requiredSkills.filter((skill) => have.has(norm(skill))).length;
  return Math.round((matched / requiredSkills.length) * 100);
}

export function rankListings<T extends Job | Internship>(profileSkills: string[], items: T[]) {
  return items
    .map((item) => ({ item, match: matchPercent(profileSkills, item.skills) }))
    .sort((a, b) => b.match - a.match);
}

/** Skill gap: missing = roleSkills - profileSkills; match = matched / roleSkills x 100 (FR17). */
export function skillGap(profileSkills: string[], role: Role) {
  const have = new Set(profileSkills.map(norm));
  const matched = role.skills.filter((s) => have.has(norm(s)));
  const missing = role.skills.filter((s) => !have.has(norm(s)));
  return { matched, missing, match: matchPercent(profileSkills, role.skills) };
}

export function coursesForSkill(skill: string, courses: Course[]) {
  return courses.filter((c) => c.skills.some((s) => norm(s) === norm(skill)));
}

/**
 * Profile Strength Score (FR21): photo 10, headline 10, about 10, >=5 skills 20,
 * >=2 projects 20, experience 10, achievements 10, GitHub link 10.
 */
export function strengthScore(user: User, projects: Project[]) {
  const checks = [
    { label: 'Add a profile photo', weight: 10, ok: Boolean(user.avatarUrl) },
    { label: 'Write a headline', weight: 10, ok: user.headline.trim().length > 0 },
    { label: 'Fill in the About section', weight: 10, ok: user.about.trim().length > 0 },
    { label: 'List at least 5 skills', weight: 20, ok: user.skills.length >= 5 },
    { label: 'Add at least 2 projects', weight: 20, ok: projects.length >= 2 },
    { label: 'Add an experience entry', weight: 10, ok: user.experience.length > 0 },
    { label: 'Add an achievement', weight: 10, ok: user.achievements.length > 0 },
    { label: 'Add your GitHub link', weight: 10, ok: Boolean(user.github?.trim()) },
  ];
  const score = checks.filter((c) => c.ok).reduce((sum, c) => sum + c.weight, 0);
  return { score, checks, tips: checks.filter((c) => !c.ok) };
}

/** Resume-to-Job match: matched keywords / job keywords (FR32). */
export function keywordMatch(profileSkills: string[], jobSkills: string[]) {
  const have = new Set(profileSkills.map(norm));
  return {
    matched: jobSkills.filter((s) => have.has(norm(s))),
    missing: jobSkills.filter((s) => !have.has(norm(s))),
    percent: matchPercent(profileSkills, jobSkills),
  };
}

/** Roadmap progress = done / total x 100; badges at 25 / 50 / 100% (FR18). */
export function roadmapProgress(done: number, total: number) {
  return total === 0 ? 0 : Math.round((done / total) * 100);
}
export const ROADMAP_MILESTONES = [25, 50, 100];

/**
 * Points = 5/roadmap step + 10/project + 3/quiz pass + 12/ship launch + 4/sprint log + 8/completed mock + 10/playbook.
 */
export function pointsFor(
  steps: number,
  projects: number,
  quizPasses: number,
  launches = 0,
  sprints = 0,
  mocksCompleted = 0,
  playbooks = 0,
) {
  return steps * 5 + projects * 10 + quizPasses * 3 + launches * 12 + sprints * 4 + mocksCompleted * 8 + playbooks * 10;
}

/** Count consecutive YYYY-MM-DD days ending today (or yesterday if not checked in yet today). */
export function streakDays(days: string[], todayIso: string): number {
  const unique = new Set(days);
  if (unique.size === 0) return 0;
  const cursor = new Date(`${todayIso}T00:00:00Z`);
  if (!unique.has(todayIso)) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
    if (!unique.has(cursor.toISOString().slice(0, 10))) return 0;
  }
  let streak = 0;
  while (unique.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

const LEVELS = [
  { min: 0, title: 'Explorer' },
  { min: 40, title: 'Builder' },
  { min: 100, title: 'Shipper' },
  { min: 180, title: 'Placement Ready' },
  { min: 300, title: 'Campus Legend' },
];

export function careerLevel(points: number) {
  let idx = 0;
  for (let i = 0; i < LEVELS.length; i += 1) {
    if (points >= LEVELS[i].min) idx = i;
  }
  const current = LEVELS[idx];
  const next = LEVELS[idx + 1];
  const progress = next ? Math.min(100, Math.round(((points - current.min) / (next.min - current.min)) * 100)) : 100;
  return { level: idx + 1, title: current.title, nextAt: next?.min ?? current.min, progress };
}

/** Career Explorer: rank roles by skill overlap (FR36). */
export function exploreRoles(profileSkills: string[], roles: Role[]) {
  return roles
    .map((role) => ({ role, match: matchPercent(profileSkills, role.skills) }))
    .sort((a, b) => b.match - a.match)
    .slice(0, 3);
}

export const QUIZ_PASS_PERCENT = 80;
