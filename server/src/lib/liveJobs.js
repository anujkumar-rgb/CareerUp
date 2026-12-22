// Live ATS Connector: fetches real, current software/intern openings from official public Greenhouse company job boards
// (Stripe, MongoDB, Cloudflare, Databricks, Figma, GitLab, Vercel, Twilio, Coinbase) and upserts them into MongoDB.
import * as M from '../models/index.js';

const TECH_TITLE_RE = /\b(engineer|developer|intern|sde|software|full[\s-]?stack|front[\s-]?end|back[\s-]?end|data|machine learning|ai\b|ml\b|design|ux|ui|devops|sre|cloud|security|platform|mobile|android|ios)\b/i;
const EXCLUDE_TITLE_RE = /\b(sales|account executive|recruiter|counsel|attorney|payroll|tax|accounting|audit|workplace|facilities|executive assistant|marketing|partnerships|solutions consultant|customer success)\b/i;
const INDIA_OR_REMOTE_RE = /(india|bengaluru|bangalore|mumbai|hyderabad|pune|delhi|noida|gurgaon|gurugram|chennai|remote|apac)/i;

const SKILL_KEYWORDS = [
  ['React', /\breact\b/i],
  ['TypeScript', /\btypescript\b/i],
  ['JavaScript', /\bjavascript\b|\bfrontend\b|\bfull[\s-]?stack\b/i],
  ['Node.js', /\bnode(\.js)?\b|\bbackend\b|\bapi\b/i],
  ['MongoDB', /\bmongodb\b|\bdatabase\b|\bstorage\b/i],
  ['Python', /\bpython\b|\bml\b|\bai\b|\bdata\b|\bmachine learning\b/i],
  ['SQL', /\bsql\b|\bdata\b|\banalytics\b/i],
  ['Java', /\bjava\b|\bjvm\b/i],
  ['C++', /\bc\+\+\b|\bsystems\b|\binfra/i],
  ['Docker', /\bdocker\b|\bcloud\b|\binfrastructure\b|\bdevops\b|\bsre\b/i],
  ['Kubernetes', /\bkubernetes\b|\bk8s\b|\bsre\b|\bplatform\b/i],
  ['AWS', /\baws\b|\bcloud\b|\bsre\b/i],
  ['Security', /\bsecurity\b|\btrust\b|\bauth\b/i],
  ['Figma', /\bdesign\b|\bux\b|\bui\b/i],
  ['System Design', /\bdistributed\b|\bscale\b|\barchitect\b|\bbackend\b|\bplatform\b/i],
  ['Data Structures', /\bsoftware engineer\b|\bsde\b|\bintern\b/i],
  ['Git', /.*/],
];

function inferSkills(title, fallbackStack = []) {
  const found = [];
  for (const [skill, re] of SKILL_KEYWORDS) {
    if (skill === 'Git') continue;
    if (re.test(title) && !found.includes(skill)) found.push(skill);
    if (found.length >= 4) break;
  }
  for (const s of fallbackStack) {
    if (found.length >= 4) break;
    if (!found.includes(s)) found.push(s);
  }
  if (!found.includes('Git') && found.length < 5) found.push('Git');
  return found.slice(0, 5);
}

function inferCategory(title, isIntern) {
  if (/data|ml|ai|machine learning|analytics/i.test(title)) return isIntern ? 'Data' : 'Data Science';
  if (/design|ux|ui/i.test(title)) return 'Design';
  if (/product/i.test(title)) return 'Product';
  if (!isIntern && /cloud|devops|sre|infra|security|network/i.test(title)) return 'Cloud & DevOps';
  return isIntern ? 'Tech' : 'Software Development';
}

function formatPosted(iso) {
  if (!iso) return 'Live';
  const days = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000));
  if (days === 0) return 'Today Â· Live';
  if (days < 7) return `${days}d ago Â· Live`;
  return `${Math.floor(days / 7)}w ago Â· Live`;
}

async function fetchBoard(company) {
  const url = `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(company.greenhouseBoard)}/jobs`;
  const res = await fetch(url, { signal: AbortSignal.timeout(7000) });
  if (!res.ok) return { jobs: [], internships: [], ok: false };
  const data = await res.json();
  const raw = Array.isArray(data?.jobs) ? data.jobs : [];

  const tech = raw.filter((j) => j.title && TECH_TITLE_RE.test(j.title) && !EXCLUDE_TITLE_RE.test(j.title));
  // Prefer India / Remote roles first, then global engineering roles so every connected company surfaces real openings.
  const ranked = [
    ...tech.filter((j) => INDIA_OR_REMOTE_RE.test(j.location?.name || '')),
    ...tech.filter((j) => !INDIA_OR_REMOTE_RE.test(j.location?.name || '')),
  ];

  const pickedInterns = ranked.filter((j) => /\bintern\b|\bnew grad\b|\buniversity\b/i.test(j.title)).slice(0, 2);
  const pickedJobs = ranked.filter((j) => !/\bintern\b/i.test(j.title)).slice(0, 3);

  const jobs = pickedJobs.map((j) => {
    const loc = String(j.location?.name || company.hq || 'Remote').slice(0, 80);
    const skills = inferSkills(j.title, company.techStack);
    return {
      _id: `live-gh-${company.greenhouseBoard}-${j.id}`,
      title: String(j.title).slice(0, 120),
      company: company.name,
      location: loc,
      type: 'Full-time',
      category: inferCategory(j.title, false),
      remote: /remote/i.test(loc),
      skills,
      about: `Live opening synced directly from ${company.name}'s official Greenhouse ATS board. Apply directly via ${company.name}'s careers portal.`,
      requirements: [
        `Hands-on experience with ${skills.slice(0, 3).join(', ')}`,
        'Strong software engineering fundamentals and problem solving',
        'Ability to collaborate across distributed engineering teams',
      ],
      benefits: ['Official company careers opening', 'Competitive engineering compensation', 'Mentorship & career growth'],
      url: j.absolute_url || company.careersUrl,
      posted: formatPosted(j.updated_at),
      verified: true,
      live: true,
      source: 'Greenhouse ATS',
      salary: company.avgCTC || undefined,
    };
  });

  const internships = pickedInterns.map((j) => {
    const loc = String(j.location?.name || company.hq || 'Remote').slice(0, 80);
    const skills = inferSkills(j.title, company.techStack);
    return {
      _id: `live-ghi-${company.greenhouseBoard}-${j.id}`,
      title: String(j.title).slice(0, 120),
      company: company.name,
      location: loc,
      category: inferCategory(j.title, true),
      stipend: company.avgStipend || 'Competitive',
      duration: '3â€“6 months',
      remote: /remote/i.test(loc),
      skills,
      about: `Live internship / early-career role synced directly from ${company.name}'s official Greenhouse ATS board.`,
      requirements: [
        `Working knowledge of ${skills.slice(0, 3).join(', ')}`,
        'Currently pursuing or recently completed a CS / Engineering degree',
      ],
      benefits: ['Direct official company portal link', 'Mentorship from senior engineers', 'Pre-placement offer path'],
      url: j.absolute_url || company.careersUrl,
      verified: true,
      live: true,
      source: 'Greenhouse ATS',
      posted: formatPosted(j.updated_at),
      deadline: 'Rolling',
    };
  });

  return { jobs, internships, ok: true };
}

export async function syncLiveJobs() {
  const companies = await M.Company.find({ greenhouseBoard: { $exists: true, $ne: '' } }).lean();
  const results = await Promise.allSettled(companies.map((c) => fetchBoard(c)));

  const jobDocs = [];
  const internDocs = [];
  const companiesSynced = [];

  results.forEach((res, idx) => {
    if (res.status === 'fulfilled' && res.value.ok) {
      if (res.value.jobs.length || res.value.internships.length) {
        companiesSynced.push(companies[idx].name);
      }
      jobDocs.push(...res.value.jobs);
      internDocs.push(...res.value.internships);
    }
  });

  await Promise.all([
    ...jobDocs.map((doc) => M.Job.updateOne({ _id: doc._id }, { $set: doc }, { upsert: true })),
    ...internDocs.map((doc) => M.Internship.updateOne({ _id: doc._id }, { $set: doc }, { upsert: true })),
  ]);

  return {
    syncedJobs: jobDocs.length,
    syncedInternships: internDocs.length,
    companiesSynced,
  };
}
