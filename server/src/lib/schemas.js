// Zod request validation schemas and Express middleware.
import { z } from 'zod';
import { bad } from './util.js';

export const validate = (schema) => (req, _res, next) => {
  const parsed = schema.safeParse(req.body ?? {});
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return next(bad(issue?.message || 'Invalid request payload.'));
  }
  req.body = parsed.data;
  return next();
};

const optStr = (max = 300) => z.string().trim().max(max).optional().default('');
const optId = z.string().trim().max(60).optional();
const strList = (maxItems = 20, maxLen = 100) =>
  z.array(z.string().trim().min(1).max(maxLen)).max(maxItems).optional().default([]);

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required.').max(100),
  email: z.string().trim().email('Enter a valid email address.').max(200),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
  college: optStr(150),
  targetRole: optStr(100),
  gradYear: z.coerce.number().int().min(1950).max(2100).optional(),
  openToInternships: z.boolean().optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email is required.').max(200),
  password: z.string().min(1, 'Password is required.').max(128),
});

export const googleAuthSchema = z.object({
  credential: z.string().trim().min(20, 'Google ID token is required.').max(4096),
  college: optStr(150),
  targetRole: optStr(100),
  gradYear: z.coerce.number().int().min(1950).max(2100).optional(),
});

export const firebaseAuthSchema = z.object({
  idToken: z.string().trim().min(20, 'Firebase ID token is required.').max(4096),
  college: optStr(150),
  targetRole: optStr(100),
  gradYear: z.coerce.number().int().min(1950).max(2100).optional(),
});

export const googleDemoAuthSchema = z.object({
  email: z.string().trim().email('Enter a valid Google email address.').max(200),
  name: z.string().trim().min(1, 'Google display name is required.').max(100),
  picture: optStr(500),
  college: optStr(150),
  targetRole: optStr(100),
  gradYear: z.coerce.number().int().min(1950).max(2100).optional(),
});

export const messageSchema = z.object({
  id: optId,
  to: z.string().trim().min(1, 'Choose someone else to message.').max(60),
  text: z.string().trim().min(1, 'Type a message.').max(2000),
});

export const createLaunchSchema = z.object({
  id: optId,
  title: z.string().trim().min(1, 'Title is required.').max(120),
  tagline: z.string().trim().min(1, 'Tagline is required.').max(200),
  buildLog: z.string().trim().min(1, 'Build log is required.').max(3000),
  category: z.enum(['Full Stack', 'AI & ML', 'DevTools', 'Design & UI', 'Cloud & DevOps', 'Open Source']).optional().default('Full Stack'),
  lookingFor: z.enum(['Feedback', 'Collaborators', 'Code Review', 'Internship Referral']).optional().default('Feedback'),
  techStack: strList(15, 60),
  liveUrl: optStr(300),
  repoUrl: optStr(300),
});

export const launchCommentSchema = z.object({
  id: optId,
  kind: z.enum(['Praise', 'Suggestion', 'Question']).optional().default('Praise'),
  text: z.string().trim().min(1, 'Write your feedback first.').max(1500),
});

export const createMockSchema = z.object({
  id: optId,
  topic: z.enum(['DSA & Problem Solving', 'Frontend & React', 'Backend & System Design', 'Data & SQL', 'Behavioral & HR']).optional().default('DSA & Problem Solving'),
  targetRole: optStr(100),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced']).optional().default('Intermediate'),
  scheduledAt: z.string().trim().min(1, 'Choose a date and time for this mock slot.').max(80),
  durationMin: z.coerce.number().int().min(15).max(120).optional().default(45),
  meetingUrl: optStr(300),
  focusNotes: optStr(800),
});

export const completeMockSchema = z.object({
  takeaways: optStr(1000),
});

export const createRoastSchema = z.object({
  id: optId,
  title: z.string().trim().min(1, 'Title is required.').max(140),
  highlights: z.string().trim().min(1, 'Resume highlights are required.').max(2500),
  targetRole: optStr(100),
  portfolioUrl: optStr(300),
  focusAreas: strList(8, 60),
});

export const roastFeedbackSchema = z.object({
  id: optId,
  strength: z.string().trim().min(1, 'Share what works well.').max(1000),
  improvement: z.string().trim().min(1, 'Share an improvement tip.').max(1000),
  score: z.coerce.number().int().min(1).max(5).optional().default(4),
});

export const createPlaybookSchema = z.object({
  id: optId,
  company: z.string().trim().min(1, 'Company is required.').max(100),
  role: z.string().trim().min(1, 'Role is required.').max(120),
  kind: z.enum(['Internship', 'Full-Time']).optional().default('Internship'),
  college: optStr(150),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']).optional().default('Medium'),
  outcome: z.enum(['Selected', 'Shortlisted', 'Waitlisted']).optional().default('Selected'),
  rounds: strList(10, 150),
  questionsAsked: strList(15, 250),
  tips: z.string().trim().min(1, 'Preparation tips are required.').max(2500),
});

export const logSprintSchema = z.object({
  day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  focus: z.enum(['DSA Practice', 'Project Build', 'Roadmap & Course', 'Applications', 'Mock Prep']).optional().default('Project Build'),
  minutes: z.coerce.number().int().min(10).max(480).optional().default(45),
  note: z.string().trim().min(1, 'Write what you worked on today.').max(280),
});

export const agentChatSchema = z.object({
  message: z.string().trim().min(1, 'Ask CareerPilot a question first.').max(1200),
});

export const createCertificateSchema = z.object({
  field: z.string().trim().min(2, 'Enter the required field or track name.').max(120),
  category: z.enum(['Role Track', 'Skill Mastery', 'Course Completion', 'Custom Field']).optional().default('Role Track'),
  skillsVerified: strList(15, 60),
  theme: z.enum(['emerald', 'obsidian', 'violet']).optional().default('emerald'),
});
