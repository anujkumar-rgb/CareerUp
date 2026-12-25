// Catalog data (companies, jobs, internships, courses, roadmaps, quizzes...) lives in MongoDB and is served by GET /api/catalog.
import type { Company, Job, Internship, Hackathon, Course, EventItem, Role, Roadmap, Quiz } from './types';
import { api } from '@/lib/api';

export const DEMO_EMAIL = 'anuj@careerup.dev';
export const DEMO_PASSWORD = 'careerup123';

export const JOB_CATEGORIES: string[] = [];
export const INTERNSHIP_CATEGORIES: string[] = [];
export const COURSE_CATEGORIES: string[] = [];
export const COLLEGES: string[] = [];
export const COMPANIES: Company[] = [];
export const JOBS: Job[] = [];
export const INTERNSHIPS: Internship[] = [];
export const HACKATHONS: Hackathon[] = [];
export const COURSES: Course[] = [];
export const EVENTS: EventItem[] = [];
export const ROLES: Role[] = [];
export const ROADMAPS: Roadmap[] = [];
export const QUIZZES: Quiz[] = [];
export const INTERVIEW_QUESTIONS: Record<string, string[]> = {};

interface CatalogResponse {
  companies: Company[]; jobs: Job[]; internships: Internship[]; hackathons: Hackathon[]; courses: Course[]; events: EventItem[];
  roles: Role[]; roadmaps: Roadmap[]; quizzes: Quiz[]; interviewQuestions: Record<string, string[]>;
  colleges: string[]; jobCategories: string[]; internshipCategories: string[]; courseCategories: string[];
}

const fill = <T>(target: T[], items: T[]) => { target.splice(0, target.length, ...items); };

export const companyByName = (name: string) =>
  COMPANIES.find((c) => c.name.toLowerCase() === name.trim().toLowerCase());

const CATALOG_CACHE_KEY = 'careerup_catalog_cache_v1';

function applyCatalog(c: CatalogResponse) {
  fill(COMPANIES, c.companies ?? []);
  fill(JOBS, c.jobs);
  fill(INTERNSHIPS, c.internships);
  fill(HACKATHONS, c.hackathons);
  fill(COURSES, c.courses);
  fill(EVENTS, c.events);
  fill(ROLES, c.roles);
  fill(ROADMAPS, c.roadmaps);
  fill(QUIZZES, c.quizzes);
  fill(COLLEGES, c.colleges);
  fill(JOB_CATEGORIES, c.jobCategories);
  fill(INTERNSHIP_CATEGORIES, c.internshipCategories);
  fill(COURSE_CATEGORIES, c.courseCategories);
  for (const k of Object.keys(INTERVIEW_QUESTIONS)) delete INTERVIEW_QUESTIONS[k];
  Object.assign(INTERVIEW_QUESTIONS, c.interviewQuestions);
}

export async function loadCatalog() {
  // Instant stale-while-revalidate hydration on repeat loads / reloads (<5ms first paint)
  try {
    const raw = localStorage.getItem(CATALOG_CACHE_KEY);
    if (raw) {
      const cached = JSON.parse(raw) as CatalogResponse;
      if (cached && Array.isArray(cached.jobs) && cached.jobs.length > 0) {
        applyCatalog(cached);
        void api.get<CatalogResponse>('/catalog').then((fresh) => {
          applyCatalog(fresh);
          try { localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify(fresh)); } catch { /* quota */ }
        }).catch(() => {});
        return;
      }
    }
  } catch { /* ignore corrupt cache */ }

  const c = await api.get<CatalogResponse>('/catalog');
  applyCatalog(c);
  try { localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify(c)); } catch { /* quota */ }
}
