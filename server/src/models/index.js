// Mongoose models. Documents use string _id values (e.g. "u-ab12cd") so the React client can create
// ids itself and the seeded demo data can reference users by readable ids.
import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const make = (name, definition) =>
  model(name, new Schema({ _id: { type: String, required: true }, ...definition }, { versionKey: false }));

const post = new Schema(
  { id: String, author: String, text: String, createdAt: { type: Date, default: Date.now } },
  { _id: false },
);

// ---------- user generated data ----------
export const User = make('User', {
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, default: '', index: true },
  phoneVerified: { type: Boolean, default: false },
  isPro: { type: Boolean, default: false },
  proPlan: { type: String, default: '' },
  passHash: { type: String, required: true },
  college: { type: String, default: '' },
  headline: { type: String, default: '' },
  location: { type: String, default: '' },
  degree: { type: String, default: '' },
  gradYear: { type: Number, default: () => new Date().getFullYear() + 1 },
  about: { type: String, default: '' },
  avatarUrl: String,
  resumeName: String,
  resumePath: String, // filename under server/uploads/resumes (Multer)
  resumeData: String, // legacy data URL fallback, never returned in bulk state
  github: String,
  skills: { type: [String], default: [] },
  education: { type: [new Schema({ school: String, degree: String, years: String }, { _id: false })], default: [] },
  experience: { type: [new Schema({ role: String, org: String, years: String, summary: String }, { _id: false })], default: [] },
  achievements: { type: [String], default: [] },
  privacy: { type: String, enum: ['me', 'college', 'everyone'], default: 'everyone' },
  openToInternships: { type: Boolean, default: false },
  views: { type: Number, default: 0 },
  isMentor: { type: Boolean, default: false },
  isAlumnus: { type: Boolean, default: false },
  mentorAreas: { type: [String], default: [] },
  targetRole: { type: String, default: 'Full Stack Intern' },
  accentTheme: { type: String, enum: ['emerald', 'violet', 'coral'], default: 'emerald' },
  // Google OAuth 2.0 Identity Linking
  googleId: { type: String, index: true },
  authProvider: { type: String, enum: ['local', 'google', 'both'], default: 'local' },
  // Security & Verification (RFC 6238 TOTP 2FA, Hashed Recovery Codes, FIDO2/WebAuthn Passkeys)
  mfaEnabled: { type: Boolean, default: false },
  mfaSecret: String,
  mfaPendingSecret: String,
  mfaRecoveryCodes: {
    type: [new Schema({ hash: String, used: { type: Boolean, default: false }, usedAt: Date }, { _id: false })],
    default: [],
  },
  passkeys: {
    type: [new Schema({ id: String, deviceName: String, createdAt: { type: Date, default: Date.now } }, { _id: false })],
    default: [],
  },
  createdAt: { type: Date, default: Date.now },
});

export const Connection = make('Connection', {
  from: { type: String, index: true },
  to: { type: String, index: true },
  status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
});
export const Endorsement = make('Endorsement', { skill: String, userId: { type: String, index: true }, by: String, projectId: String });
export const Project = make('Project', {
  userId: { type: String, index: true }, title: String, github: String, stack: [String], demo: String, summary: String,
});
export const UserList = make('UserList', {
  owner: { type: String, index: true },
  name: String,
  kind: { type: String, enum: ['people', 'listings'] },
  items: [new Schema({ refType: String, refId: String }, { _id: false })],
  private: { type: Boolean, default: true },
});
const applicantDetailsSchema = new Schema({
  fullName: { type: String, default: '' },
  email: { type: String, default: '' },
  phone: { type: String, default: '' },
  college: { type: String, default: '' },
  degree: { type: String, default: '' },
  gradYear: { type: Number },
  cgpa: { type: String, default: '' },
  portfolioUrl: { type: String, default: '' },
  resumeName: { type: String, default: '' },
  certificateId: { type: String, default: '' },
  availability: { type: String, default: '' },
  teamName: { type: String, default: '' },
  coverNote: { type: String, default: '' },
  submittedAt: { type: Date },
}, { _id: false });

export const Application = make('Application', {
  userId: { type: String, index: true },
  jobId: String,
  jobType: { type: String, enum: ['job', 'internship'] },
  status: { type: String, enum: ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'], default: 'Saved' },
  updatedAt: { type: Date, default: Date.now },
  notes: { type: String, default: '' },
  applied: { type: Boolean, default: false },
  applicant: { type: applicantDetailsSchema, default: undefined },
});
export const CourseProgress = make('CourseProgress', {
  userId: { type: String, index: true }, courseId: String, status: { type: String, enum: ['started', 'completed'] },
});
export const RoadmapProgress = make('RoadmapProgress', { userId: { type: String, index: true }, role: String, steps: [Number] });
export const UserBadges = make('UserBadges', { names: [String] }); // _id = userId
export const Community = make('Community', {
  name: String, topic: String, admin: String, members: [String], baseMembers: { type: Number, default: 0 },
  description: String, posts: [post], tag: String, createdAt: { type: Date, default: Date.now },
});
export const Group = make('Group', { name: String, description: String, owner: String, members: [String], posts: [post], createdAt: { type: Date, default: Date.now } });
export const PhoneOtp = make('PhoneOtp', {
  phone: { type: String, required: true, unique: true, index: true },
  codeHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});
export const PaymentOrder = make('PaymentOrder', {
  orderId: { type: String, required: true, unique: true, index: true },
  userId: { type: String, required: true, index: true },
  planId: { type: String, required: true },
  planName: { type: String, required: true },
  amountPaise: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  couponCode: { type: String, default: '' },
  status: { type: String, enum: ['created', 'paid', 'failed'], default: 'created' },
  paymentId: { type: String, default: '' },
  sandboxMode: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});
export const Notification = make('Notification', {
  userId: { type: String, index: true },
  type: { type: String, enum: ['mentions', 'updates', 'messages', 'requests', 'likes', 'jobs', 'events'] },
  tab: { type: String, enum: ['Mentions', 'Updates', 'Messages'] },
  text: String,
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});
export const Message = make('Message', { from: { type: String, index: true }, to: { type: String, index: true }, text: String, createdAt: { type: Date, default: Date.now } });
export const QuizResult = make('QuizResult', {
  userId: { type: String, index: true }, skill: String, score: Number, total: Number, passed: Boolean, date: { type: Date, default: Date.now },
});
export const SavedSearch = make('SavedSearch', {
  userId: { type: String, index: true }, kind: { type: String, enum: ['job', 'internship'] }, q: String, category: String, location: String, seen: [String],
});
export const Report = make('Report', { userId: String, listingId: String, reason: String, createdAt: { type: Date, default: Date.now } });
export const MentorRequest = make('MentorRequest', { from: String, mentorId: String, message: String, createdAt: { type: Date, default: Date.now } });
export const TeamPost = make('TeamPost', { hackathonId: String, author: String, needs: [String], text: String, replies: [post], createdAt: { type: Date, default: Date.now } });
export const Referral = make('Referral', {
  from: String, alumnusId: String, jobId: String, note: String, status: { type: String, enum: ['Requested', 'Accepted', 'Declined'], default: 'Requested' },
});
export const PostedOpportunity = make('PostedOpportunity', {
  author: String, title: String, company: String, kind: { type: String, enum: ['job', 'internship'] }, location: String,
  deadline: String, skills: [String], category: String, createdAt: { type: Date, default: Date.now },
});
// kind: 'event' | 'hackathon' | 'reminder'
export const Registration = make('Registration', {
  userId: { type: String, index: true },
  kind: String,
  refId: String,
  details: { type: applicantDetailsSchema, default: undefined },
});
export const InterviewNote = make('InterviewNote', { userId: { type: String, index: true }, role: String, question: String, rating: Number, note: String });

// ---------- original CareerUp Launchpad & Builder features ----------
export const Launch = make('Launch', {
  author: { type: String, index: true },
  title: String,
  tagline: String,
  category: { type: String, enum: ['Full Stack', 'AI & ML', 'DevTools', 'Design & UI', 'Cloud & DevOps', 'Open Source'], default: 'Full Stack' },
  techStack: { type: [String], default: [] },
  liveUrl: String,
  repoUrl: String,
  buildLog: String,
  lookingFor: { type: String, enum: ['Feedback', 'Collaborators', 'Code Review', 'Internship Referral'], default: 'Feedback' },
  upvotes: { type: [String], default: [] },
  comments: [new Schema({
    id: String,
    author: String,
    kind: { type: String, enum: ['Praise', 'Suggestion', 'Question'], default: 'Praise' },
    text: String,
    createdAt: { type: Date, default: Date.now },
  }, { _id: false })],
  createdAt: { type: Date, default: Date.now },
});

export const MockSession = make('MockSession', {
  host: { type: String, index: true },
  partner: { type: String, default: '' },
  topic: { type: String, enum: ['DSA & Problem Solving', 'Frontend & React', 'Backend & System Design', 'Data & SQL', 'Behavioral & HR'], default: 'DSA & Problem Solving' },
  targetRole: String,
  level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Intermediate' },
  scheduledAt: String,
  durationMin: { type: Number, default: 45 },
  meetingUrl: String,
  focusNotes: String,
  status: { type: String, enum: ['open', 'booked', 'completed'], default: 'open' },
  takeaways: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
});

export const RoastRequest = make('RoastRequest', {
  author: { type: String, index: true },
  title: String,
  targetRole: String,
  highlights: String,
  portfolioUrl: String,
  focusAreas: { type: [String], default: [] },
  feedbacks: [new Schema({
    id: String,
    author: String,
    strength: String,
    improvement: String,
    score: { type: Number, default: 4 },
    createdAt: { type: Date, default: Date.now },
  }, { _id: false })],
  createdAt: { type: Date, default: Date.now },
});

export const Playbook = make('Playbook', {
  author: { type: String, index: true },
  company: { type: String, index: true },
  role: String,
  kind: { type: String, enum: ['Internship', 'Full-Time'], default: 'Internship' },
  college: String,
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
  outcome: { type: String, enum: ['Selected', 'Shortlisted', 'Waitlisted'], default: 'Selected' },
  rounds: { type: [String], default: [] },
  questionsAsked: { type: [String], default: [] },
  tips: String,
  helpful: { type: [String], default: [] },
  createdAt: { type: Date, default: Date.now },
});

export const SprintLog = make('SprintLog', {
  userId: { type: String, index: true },
  day: { type: String, index: true },
  focus: { type: String, enum: ['DSA Practice', 'Project Build', 'Roadmap & Course', 'Applications', 'Mock Prep'], default: 'Project Build' },
  minutes: { type: Number, default: 45 },
  note: String,
  createdAt: { type: Date, default: Date.now },
});

export const MailLog = make('MailLog', {
  userId: { type: String, index: true },
  to: String,
  subject: String,
  text: String,
  transport: { type: String, default: 'local-preview' },
  createdAt: { type: Date, default: Date.now },
});

export const AgentMessage = make('AgentMessage', {
  userId: { type: String, index: true },
  role: { type: String, enum: ['user', 'assistant'], required: true },
  text: { type: String, required: true },
  engine: { type: String, default: 'careerpilot-mern' },
  toolsUsed: [new Schema({ name: String, summary: String, ms: Number }, { _id: false })],
  actions: [new Schema({ label: String, to: String, kind: String, meta: String }, { _id: false })],
  mutated: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

// ---------- catalog (read-only reference data, loaded by the seed script) ----------
const loose = (name) => model(name, new Schema({ _id: String }, { strict: false, versionKey: false }));
export const Job = loose('Job');
export const Internship = loose('Internship');
export const Hackathon = loose('Hackathon');
export const Course = loose('Course');
export const EventItem = loose('EventItem');
export const Role = loose('Role'); // _id = role name
export const Roadmap = loose('Roadmap'); // _id = role name
export const Quiz = loose('Quiz'); // _id = skill
export const InterviewSet = loose('InterviewSet'); // _id = role name
export const Config = loose('Config'); // _id = key (colleges, categories)
export const Company = make('Company', {
  name: { type: String, required: true, index: true },
  domain: String,
  color: String,
  industry: String,
  hq: String,
  size: String,
  careersUrl: String,
  about: String,
  techStack: { type: [String], default: [] },
  campusHiring: { type: Boolean, default: true },
  avgCTC: String,
  avgStipend: String,
  greenhouseBoard: String,
  followers: { type: [String], default: [] },
});

export const Certificate = mongoose.model('Certificate', new Schema({
  _id: String,
  userId: { type: String, required: true, index: true },
  field: { type: String, required: true },
  category: { type: String, enum: ['Role Track', 'Skill Mastery', 'Course Completion', 'Custom Field'], default: 'Role Track' },
  recipientName: { type: String, required: true },
  college: { type: String, default: '' },
  headline: { type: String, default: '' },
  degree: { type: String, default: '' },
  gradYear: { type: Number, default: 2027 },
  score: { type: Number, default: 100 },
  skillsVerified: { type: [String], default: [] },
  projectsCount: { type: Number, default: 0 },
  badgesCount: { type: Number, default: 0 },
  theme: { type: String, enum: ['emerald', 'obsidian', 'violet'], default: 'emerald' },
  issuer: { type: String, default: 'CareerUp Launchpad Authority' },
  jwsToken: String,
  fingerprint: String,
  issuedAt: { type: Date, default: Date.now },
  revoked: { type: Boolean, default: false },
}, { versionKey: false }));

export const ALL_MODELS = mongoose.models;

