// Shared domain types for CareerUp (mirror the Mongoose models in server/src/models).

export type Privacy = 'me' | 'college' | 'everyone';
export type AccentTheme = 'emerald' | 'violet' | 'coral';
export type ListingKind = 'job' | 'internship' | 'hackathon' | 'course';
export type AppStatus = 'Saved' | 'Applied' | 'Interview' | 'Offer' | 'Rejected';

export interface Education { school: string; degree: string; years: string }
export interface Experience { role: string; org: string; years: string; summary: string }
export interface PasskeyInfo { id: string; deviceName: string; createdAt: string }

export interface User {
  id: string;
  name: string;
  email: string; // only filled in for the signed-in user
  college: string;
  headline: string;
  location: string;
  degree: string;
  gradYear: number;
  about: string;
  avatarUrl?: string;
  resumeName?: string;
  resumeUrl?: string;
  github?: string;
  skills: string[];
  education: Education[];
  experience: Experience[];
  achievements: string[];
  privacy: Privacy;
  openToInternships: boolean;
  views: number;
  isMentor: boolean;
  isAlumnus: boolean;
  mentorAreas: string[];
  targetRole?: string;
  accentTheme?: AccentTheme;
  authProvider?: 'local' | 'google' | 'both';
  mfaEnabled?: boolean;
  recoveryCodesRemaining?: number;
  passkeys?: PasskeyInfo[];
  createdAt: string;
}

export interface Connection { id: string; from: string; to: string; status: 'pending' | 'accepted' | 'rejected' }
export interface Endorsement { id: string; skill: string; userId: string; by: string; projectId?: string }
export interface Project { id: string; userId: string; title: string; github: string; stack: string[]; demo: string; summary: string }
export interface ListItem { refType: ListingKind | 'person'; refId: string }
export interface UserList { id: string; owner: string; name: string; kind: 'people' | 'listings'; items: ListItem[]; private: true }
export interface ApplicantDetails {
  fullName: string;
  email: string;
  phone: string;
  college: string;
  degree: string;
  gradYear?: number;
  cgpa?: string;
  portfolioUrl?: string;
  resumeName?: string;
  certificateId?: string;
  availability?: string;
  teamName?: string;
  coverNote?: string;
  submittedAt?: string;
}

export interface Application {
  id: string;
  userId: string;
  jobId: string;
  jobType: 'job' | 'internship';
  status: AppStatus;
  updatedAt: string;
  notes: string;
  applied: boolean;
  applicant?: ApplicantDetails;
}

export interface Post { id: string; author: string; text: string; createdAt: string }
export interface Community { id: string; name: string; topic: string; admin: string; members: string[]; baseMembers: number; description: string; posts: Post[]; tag?: 'study' }
export interface ConnectionGroup { id: string; name: string; description: string; owner: string; members: string[]; posts: Post[] }
export interface Notification { id: string; userId: string; type: 'mentions' | 'updates' | 'messages' | 'requests' | 'likes' | 'jobs' | 'events'; tab: 'Mentions' | 'Updates' | 'Messages'; text: string; read: boolean; createdAt: string }
export interface Message { id: string; from: string; to: string; text: string; createdAt: string }
export interface QuizResult { id: string; userId: string; skill: string; score: number; total: number; passed: boolean; date: string }
export interface SavedSearch { id: string; userId: string; kind: 'job' | 'internship'; q: string; category: string; location: string; seen: string[] }
export interface Report { id: string; userId: string; listingId: string; reason: string; createdAt: string }
export interface MentorRequest { id: string; from: string; mentorId: string; message: string; createdAt: string }
export interface TeamPost { id: string; hackathonId: string; author: string; needs: string[]; text: string; replies: Post[] }
export interface Referral { id: string; from: string; alumnusId: string; jobId: string; note: string; status: 'Requested' | 'Accepted' | 'Declined' }
export interface PostedOpportunity { id: string; author: string; title: string; company: string; kind: 'job' | 'internship'; location: string; deadline: string; skills: string[]; category: string; createdAt: string }

export interface Job {
  id: string; title: string; company: string; location: string; type: string; category: string;
  remote: boolean; skills: string[]; about: string; requirements: string[]; benefits: string[];
  url: string; posted: string; verified: boolean; salary?: string; live?: boolean; source?: string;
}
export interface Internship {
  id: string; title: string; company: string; location: string; category: string; stipend: string;
  duration: string; remote: boolean; skills: string[]; about: string; requirements: string[];
  benefits: string[]; url: string; verified: boolean; posted: string; deadline?: string; live?: boolean; source?: string;
}
export interface Company {
  id: string;
  name: string;
  domain: string;
  color: string;
  industry: string;
  hq: string;
  size: string;
  careersUrl: string;
  about: string;
  techStack: string[];
  campusHiring: boolean;
  avgCTC?: string;
  avgStipend?: string;
  greenhouseBoard?: string;
  followers: string[];
}
export interface Hackathon {
  id: string; title: string; organizer: string; dates: string; status: 'Upcoming' | 'Ongoing' | 'Past';
  prize: string; url: string; mode: string; start: string; end: string;
}
export interface CourseLesson { title: string; body: string; practiceTask?: string }
export interface CourseVideo { id: string; title: string; channel: string; duration: string; focus: string }
export interface CourseResource { title: string; url: string; type: string }
export interface Course {
  id: string;
  title: string;
  provider: string;
  category: string;
  level: string;
  skills: string[];
  url: string;
  hours: number;
  videoId?: string;
  videoAuthor?: string;
  summary?: string;
  videos?: CourseVideo[];
  lessons?: CourseLesson[];
  resources?: CourseResource[];
  keyTakeaways?: string[];
  codeExample?: string;
}
export interface EventItem { id: string; title: string; type: 'Webinar' | 'Workshop' | 'Conference'; date: string; host: string; url: string }
export interface Role { name: string; skills: string[] }
export interface RoadmapStep { title: string; courseId?: string; skill: string }
export interface Roadmap { role: string; steps: RoadmapStep[] }
export interface QuizQuestion { text: string; options: string[]; answer: number }
export interface Quiz { skill: string; questions: QuizQuestion[] }

// ---------- Original CareerUp Launchpad & Builder types ----------
export type LaunchCategory = 'Full Stack' | 'AI & ML' | 'DevTools' | 'Design & UI' | 'Cloud & DevOps' | 'Open Source';
export type LaunchLookingFor = 'Feedback' | 'Collaborators' | 'Code Review' | 'Internship Referral';
export type LaunchCommentKind = 'Praise' | 'Suggestion' | 'Question';

export interface LaunchComment {
  id: string;
  author: string;
  kind: LaunchCommentKind;
  text: string;
  createdAt: string;
}

export interface Launch {
  id: string;
  author: string;
  title: string;
  tagline: string;
  category: LaunchCategory;
  techStack: string[];
  liveUrl: string;
  repoUrl: string;
  buildLog: string;
  lookingFor: LaunchLookingFor;
  upvotes: string[];
  comments: LaunchComment[];
  createdAt: string;
}

export type MockTopic = 'DSA & Problem Solving' | 'Frontend & React' | 'Backend & System Design' | 'Data & SQL' | 'Behavioral & HR';
export type MockLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface MockSession {
  id: string;
  host: string;
  partner: string;
  topic: MockTopic;
  targetRole: string;
  level: MockLevel;
  scheduledAt: string;
  durationMin: number;
  meetingUrl: string;
  focusNotes: string;
  status: 'open' | 'booked' | 'completed';
  takeaways: string;
  createdAt: string;
}

export interface RoastFeedback {
  id: string;
  author: string;
  strength: string;
  improvement: string;
  score: number;
  createdAt: string;
}

export interface RoastRequest {
  id: string;
  author: string;
  title: string;
  targetRole: string;
  highlights: string;
  portfolioUrl: string;
  focusAreas: string[];
  feedbacks: RoastFeedback[];
  createdAt: string;
}

export interface Playbook {
  id: string;
  author: string;
  company: string;
  role: string;
  kind: 'Internship' | 'Full-Time';
  college: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  outcome: 'Selected' | 'Shortlisted' | 'Waitlisted';
  rounds: string[];
  questionsAsked: string[];
  tips: string;
  helpful: string[];
  createdAt: string;
}

export type SprintFocus = 'DSA Practice' | 'Project Build' | 'Roadmap & Course' | 'Applications' | 'Mock Prep';

export interface SprintLog {
  id: string;
  userId: string;
  day: string;
  focus: SprintFocus;
  minutes: number;
  note: string;
  createdAt: string;
}

export interface MailLog {
  id: string;
  userId: string;
  to: string;
  subject: string;
  text: string;
  transport: string;
  createdAt: string;
}

export interface AgentToolTrace {
  name: string;
  summary: string;
  ms: number;
}

export interface AgentActionCard {
  label: string;
  to: string;
  kind: string;
  meta: string;
}

export interface AgentMessage {
  id: string;
  userId: string;
  role: 'user' | 'assistant';
  text: string;
  engine: string;
  toolsUsed: AgentToolTrace[];
  actions: AgentActionCard[];
  mutated: boolean;
  createdAt: string;
}

export type CertificateTheme = 'emerald' | 'obsidian' | 'violet';
export type CertificateCategory = 'Role Track' | 'Skill Mastery' | 'Course Completion' | 'Custom Field';

export interface Certificate {
  id: string;
  userId: string;
  field: string;
  category: CertificateCategory;
  recipientName: string;
  college: string;
  headline: string;
  degree: string;
  gradYear: number;
  score: number;
  skillsVerified: string[];
  projectsCount: number;
  badgesCount: number;
  theme: CertificateTheme;
  issuer: string;
  issuedAt: string;
  revoked: boolean;
}

export interface AppState {
  users: User[];
  sessionUserId: string | null;
  connections: Connection[];
  endorsements: Endorsement[];
  projects: Project[];
  lists: UserList[];
  applications: Application[];
  courseProgress: Record<string, Record<string, 'started' | 'completed'>>;
  roadmapProgress: Record<string, Record<string, number[]>>;
  badges: Record<string, string[]>;
  communities: Community[];
  groups: ConnectionGroup[];
  notifications: Notification[];
  messages: Message[];
  quizResults: QuizResult[];
  savedSearches: SavedSearch[];
  reports: Report[];
  mentorRequests: MentorRequest[];
  teamPosts: TeamPost[];
  referrals: Referral[];
  postedOpportunities: PostedOpportunity[];
  eventRegs: Record<string, string[]>;
  hackathonRegs: Record<string, string[]>;
  reminders: Record<string, string[]>;
  interviewNotes: Record<string, Record<string, { rating: number; note: string }>>;
  likedPosts: Record<string, string[]>;
  launches: Launch[];
  mockSessions: MockSession[];
  roasts: RoastRequest[];
  playbooks: Playbook[];
  sprints: SprintLog[];
  mailOutbox: MailLog[];
  companies: Company[];
  agentMessages: AgentMessage[];
  certificates: Certificate[];
  theme: 'light' | 'dark';
}
