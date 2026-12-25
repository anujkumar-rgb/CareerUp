// Demo users, communities, projects, alumni postings, launches, mock sessions, roasts, playbooks, and sprints.
const base = (u) => ({
  headline: '', location: 'Mumbai, India', degree: 'B.E. Computer Engineering', gradYear: 2027, about: '',
  skills: [], education: [], experience: [], achievements: [], privacy: 'everyone', openToInternships: false,
  views: 0, isMentor: false, isAlumnus: false, mentorAreas: [], targetRole: 'Full Stack Intern', accentTheme: 'emerald',
  createdAt: '2026-09-01T00:00:00.000Z', ...u,
});

export const DEMO_EMAIL = 'anuj@careerup.dev';
export const DEMO_PASSWORD = 'careerup123';

export const SEED_USERS = [
  base({ id: 'u-anuj', name: 'Anuj Jha', email: DEMO_EMAIL, college: 'SRTCE, Maharashtra', headline: 'Computer Engineering Student at SRTCE', location: 'Mumbai, India', degree: 'B.E. Computer Engineering', gradYear: 2027, about: 'Final-year student building MERN applications and looking for a full stack internship. I enjoy turning ideas into small, useful products.', github: 'https://github.com/anujkumar-rgb', skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Git'], education: [{ school: 'SRTCE, Maharashtra', degree: 'B.E. Computer Engineering', years: '2023 – 2027' }], experience: [{ role: 'Full Stack Development Intern', org: 'Cloud Counselage Pvt. Ltd.', years: 'Dec 2026 – Present', summary: 'Building CareerUp, a student career platform, on the MERN stack.' }], achievements: ['Finalist, College Hackathon 2025'], views: 152, openToInternships: true, targetRole: 'Full Stack Intern' }),
  base({ id: 'u-riya', name: 'Riya Sharma', email: 'riya@careerup.dev', college: 'SRTCE, Maharashtra', headline: 'Full Stack Developer | Alumna', location: 'Bengaluru, India', gradYear: 2024, about: 'Alumna working as a software engineer. Happy to mentor juniors on React and interviews.', skills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'Git', 'TypeScript'], isMentor: true, isAlumnus: true, mentorAreas: ['React', 'Interview prep', 'Full Stack'], achievements: ['Google Summer of Code 2023'], experience: [{ role: 'Software Engineer', org: 'Flipkart', years: '2024 – Present', summary: 'Frontend platform team.' }], github: 'https://github.com/shadcn-ui/ui', targetRole: 'Frontend Developer' }),
  base({ id: 'u-devansh', name: 'Devansh Mehta', email: 'devansh@careerup.dev', college: 'IIT Bombay', headline: 'ML Enthusiast | Competitive Programmer', location: 'Mumbai, India', gradYear: 2026, about: 'Exploring machine learning and data structures.', skills: ['Python', 'Machine Learning', 'Statistics', 'SQL', 'Data Structures'], isMentor: true, mentorAreas: ['Machine Learning', 'DSA'], achievements: ['ICPC Regionalist 2025'], targetRole: 'Machine Learning Engineer' }),
  base({ id: 'u-sneha', name: 'Sneha Patil', email: 'sneha@careerup.dev', college: 'SRTCE, Maharashtra', headline: 'UI/UX Designer in the making', location: 'Pune, India', gradYear: 2027, about: 'Designing friendly interfaces.', skills: ['Figma', 'Prototyping', 'CSS', 'User Research'], openToInternships: true, targetRole: 'UI/UX Designer' }),
  base({ id: 'u-aman', name: 'Aman Verma', email: 'aman@careerup.dev', college: 'VJTI Mumbai', headline: 'Backend Developer | Open Source', location: 'Mumbai, India', gradYear: 2026, about: 'Node.js and databases.', skills: ['Node.js', 'Express', 'MongoDB', 'SQL', 'Git'], isMentor: true, mentorAreas: ['Backend', 'Databases'], targetRole: 'Backend Developer' }),
  base({ id: 'u-priya', name: 'Priya Nair', email: 'priya@careerup.dev', college: 'NIT Trichy', headline: 'Cloud & DevOps Learner', location: 'Chennai, India', gradYear: 2027, about: 'Learning AWS and Docker.', skills: ['AWS', 'Linux', 'Docker', 'Git'], privacy: 'college', targetRole: 'Cloud Engineer' }),
  base({ id: 'u-karan', name: 'Karan Singh', email: 'karan@careerup.dev', college: 'SRTCE, Maharashtra', headline: 'Product-minded engineer', location: 'Mumbai, India', gradYear: 2028, about: 'Second-year student exploring product management.', skills: ['Product Thinking', 'Analytics', 'Excel'], targetRole: 'Data Analyst' }),
  base({ id: 'u-meera', name: 'Meera Iyer', email: 'meera@careerup.dev', college: 'BITS Pilani', headline: 'Engineering Manager | Alumna', location: 'Hyderabad, India', gradYear: 2016, about: 'Alumna. I hire interns and offer referrals to juniors.', skills: ['System Design', 'Java', 'Leadership'], isMentor: true, isAlumnus: true, mentorAreas: ['Career growth', 'System Design'], privacy: 'me', targetRole: 'Backend Developer' }),
  base({ id: 'u-rohan', name: 'Rohan Kulkarni', email: 'rohan@careerup.dev', college: 'SRTCE, Maharashtra', headline: 'SDE II at Razorpay | Alumnus', location: 'Bengaluru, India', gradYear: 2023, about: 'Payments infra engineer and proud SRTCE alum. Ping me for referrals or mock system design drills.', skills: ['Node.js', 'Express', 'MongoDB', 'SQL', 'System Design', 'TypeScript', 'Git'], isMentor: true, isAlumnus: true, mentorAreas: ['Backend', 'Fintech', 'System Design'], achievements: ['Razorpay Hackathon Winner 2024'], experience: [{ role: 'SDE II', org: 'Razorpay', years: '2023 – Present', summary: 'Checkout reliability and webhook engine.' }], github: 'https://github.com/donnemartin/system-design-primer', targetRole: 'Backend Developer', views: 214 }),
  base({ id: 'u-ananya', name: 'Ananya Deshmukh', email: 'ananya@careerup.dev', college: 'SRTCE, Maharashtra', headline: 'Full Stack Builder | Open Source Contributor', location: 'Pune, India', gradYear: 2027, about: 'Shipping small React + Express tools every weekend and preparing for summer placements.', skills: ['React', 'Node.js', 'MongoDB', 'JavaScript', 'CSS', 'Git'], openToInternships: true, achievements: ['Top 50, Smart India Hackathon Pre-finals'], targetRole: 'Full Stack Intern', views: 98 }),
  base({ id: 'u-tanvi', name: 'Tanvi Joshi', email: 'tanvi@careerup.dev', college: 'SRTCE, Maharashtra', headline: 'Data Analytics & SQL Enthusiast', location: 'Mumbai, India', gradYear: 2027, about: 'Turning raw campus and e-commerce datasets into clean stories with SQL & Python.', skills: ['SQL', 'Python', 'Excel', 'Statistics', 'Analytics'], openToInternships: true, targetRole: 'Data Analyst', views: 73 }),
  base({ id: 'u-vikram', name: 'Vikram Rao', email: 'vikram@careerup.dev', college: 'IIIT Hyderabad', headline: 'Applied AI Researcher | Mentor', location: 'Hyderabad, India', gradYear: 2025, about: 'Working on evaluation harnesses for multilingual LLMs. Love reviewing student AI ships.', skills: ['Python', 'Machine Learning', 'Docker', 'SQL', 'Statistics', 'Git'], isMentor: true, isAlumnus: true, mentorAreas: ['AI / ML', 'Research Papers', 'Resume Roast'], achievements: ['ACL Workshop Paper 2025'], experience: [{ role: 'ML Engineer', org: 'Sarvam AI', years: '2025 – Present', summary: 'Voice evaluation pipelines.' }], targetRole: 'AI / ML Intern', views: 187 }),
  base({ id: 'u-isha', name: 'Isha Gokhale', email: 'isha@careerup.dev', college: 'COEP Technological University, Pune', headline: 'Product Designer & Design Systems Builder', location: 'Pune, India', gradYear: 2026, about: 'Design systems nerd bridging Figma tokens directly into accessible Tailwind components.', skills: ['Figma', 'Prototyping', 'User Research', 'CSS', 'HTML'], isMentor: true, mentorAreas: ['UI/UX', 'Portfolio Review'], openToInternships: true, achievements: ['Adobe Design Jam Runner-up'], targetRole: 'UI/UX Designer', views: 129 }),
  base({ id: 'u-kabir', name: 'Kabir Malhotra', email: 'kabir@careerup.dev', college: 'Delhi Technological University', headline: 'Platform Engineer at Postman | Alumnus', location: 'Bengaluru, India', gradYear: 2022, about: 'Helping students ship reliable APIs, learn testing, and stand out with proof-of-work.', skills: ['JavaScript', 'Node.js', 'Testing', 'Security', 'Docker', 'CI/CD'], isMentor: true, isAlumnus: true, mentorAreas: ['APIs', 'Testing', 'DevRel'], experience: [{ role: 'Platform Engineer', org: 'Postman', years: '2022 – Present', summary: 'API contract testing runtime.' }], targetRole: 'DevOps & SRE', views: 261 }),
  base({ id: 'u-neha', name: 'Neha Chavan', email: 'neha@careerup.dev', college: 'VJTI Mumbai', headline: 'Data Science Junior | Hackathon Regular', location: 'Mumbai, India', gradYear: 2027, about: 'Building practical analytics dashboards and studying ML deployment.', skills: ['Python', 'SQL', 'Machine Learning', 'Statistics', 'Docker'], openToInternships: true, achievements: ['Winner, Mumbai Data Sprint 2026'], targetRole: 'AI / ML Intern', views: 88 }),
  base({ id: 'u-siddharth', name: 'Siddharth Menon', email: 'siddharth@careerup.dev', college: 'NIT Trichy', headline: 'Systems Engineer at Zerodha | Alumnus', location: 'Bengaluru, India', gradYear: 2021, about: 'Minimalist software, fast databases, and zero fluff. Happy to review backend projects.', skills: ['Linux', 'SQL', 'Node.js', 'System Design', 'Kubernetes', 'Git'], isMentor: true, isAlumnus: true, mentorAreas: ['System Design', 'Backend', 'Linux'], experience: [{ role: 'Backend Engineer', org: 'Zerodha', years: '2021 – Present', summary: 'Trading order telemetry.' }], targetRole: 'Backend Developer', views: 302 }),
];

const comm = (id, name, topic, base, description, tag, posts = [], members = []) => ({
  id, name, topic, admin: 'u-riya', members, baseMembers: base, description, posts, tag,
});

export const SEED_COMMUNITIES = [
  comm('com-1', 'Web Developers', 'Tech', 12500, 'HTML, CSS, JavaScript, React and everything web.', undefined, [
    { id: 'p1', author: 'u-riya', text: 'What are you building this winter break? Drop your Ship Launchpad links here so we can boost them!', createdAt: '2026-12-18T10:00:00.000Z' },
    { id: 'p1b', author: 'u-ananya', text: 'Just switched my React state updates to optimistic UI + Express sync — feels night and day faster.', createdAt: '2026-12-20T14:30:00.000Z' },
    { id: 'p1c', author: 'u-kabir', text: 'Reminder: always paginate MongoDB list endpoints and add compound indexes before demo day.', createdAt: '2026-12-21T16:10:00.000Z' },
  ], ['u-anuj', 'u-riya', 'u-ananya', 'u-kabir']),
  // Keep u-anuj OUT of com-2 members so smoke.mjs 403 check passes.
  comm('com-2', 'DSA Learners', 'Tech', 8300, 'Daily problems, contests and interview prep.', undefined, [
    { id: 'p2a', author: 'u-devansh', text: 'Daily Challenge: Solve LeetCode 239 (Sliding Window Maximum) in O(n) using a monotonic deque.', createdAt: '2026-12-19T08:00:00.000Z' },
    { id: 'p2b', author: 'u-rohan', text: 'Don’t just memorize solutions — explain your edge cases out loud in a Peer Prep Arena mock slot.', createdAt: '2026-12-21T11:20:00.000Z' },
  ], ['u-devansh', 'u-rohan']),
  comm('com-3', 'Tech Enthusiasts', 'Tech', 6700, 'News, gadgets, AI tools and builder ideas.', undefined, [
    { id: 'p3a', author: 'u-vikram', text: 'Multilingual voice agents are getting shockingly good on low-end Android phones this year.', createdAt: '2026-12-17T15:00:00.000Z' },
    { id: 'p3b', author: 'u-siddharth', text: 'Unpopular opinion: a boring, indexed Mongo/Postgres backend beats over-engineered microservices for 99% of campus apps.', createdAt: '2026-12-20T09:45:00.000Z' },
  ], ['u-vikram', 'u-siddharth']),
  comm('com-4', 'Data Science Circle', 'Data', 5400, 'Notebooks, datasets, analytics and ML papers.', undefined, [
    { id: 'p4a', author: 'u-neha', text: 'Uploaded my metro ridership forecasting notebook — looking for feedback on feature lag windows.', createdAt: '2026-12-19T12:15:00.000Z' },
    { id: 'p4b', author: 'u-tanvi', text: 'SQLBolt + window function drills helped me breeze through the Flipkart data analyst online test.', createdAt: '2026-12-21T07:30:00.000Z' },
  ], ['u-neha', 'u-tanvi', 'u-devansh']),
  comm('com-5', 'Design Guild', 'Design', 3900, 'Portfolio reviews, UI polish and design critique.', undefined, [
    { id: 'p5a', author: 'u-isha', text: 'Quick accessibility tip: test dark mode contrast on muted captions — aim for at least 4.5:1.', createdAt: '2026-12-18T13:00:00.000Z' },
    { id: 'p5b', author: 'u-sneha', text: 'Dropped my campus carpool Figma prototype in the Launchpad — would love honest UX notes!', createdAt: '2026-12-20T18:20:00.000Z' },
  ], ['u-isha', 'u-sneha']),
  comm('com-6', 'Full Stack Interns 2026', 'Tech', 640, 'Peer study group for the Full Stack Intern role.', 'study', [
    { id: 'p6a', author: 'u-ananya', text: 'This week’s target: finish MongoDB Aggregation Pipelines and deploy one full CRUD project.', createdAt: '2026-12-19T19:00:00.000Z' },
    { id: 'p6b', author: 'u-anuj', text: 'Anyone up for a React + Express debugging session on Sunday evening?', createdAt: '2026-12-21T14:00:00.000Z' },
  ], ['u-anuj', 'u-ananya', 'u-riya']),
  comm('com-7', 'MeetAndHack Study Group', 'Tech', 210, 'Peer study group preparing for MeetAndHack 2026.', 'study', [
    { id: 'p7a', author: 'u-sneha', text: 'Tip for judges: keep your demo under 90 seconds and show live database persistence.', createdAt: '2026-12-18T17:45:00.000Z' },
    { id: 'p7b', author: 'u-ananya', text: 'Pitch deck template is pinned — let’s lock problem statements before Dec 28.', createdAt: '2026-12-20T12:00:00.000Z' },
  ], ['u-sneha', 'u-ananya']),
  comm('com-8', 'Builders Who Ship', 'Career', 1840, 'Weekly accountability club: ship something real every 7 days.', undefined, [
    { id: 'p8a', author: 'u-kabir', text: 'Rule #1: shipped beats polished. Post your v0.1 on Ship Launchpad and iterate from feedback.', createdAt: '2026-12-19T10:30:00.000Z' },
    { id: 'p8b', author: 'u-rohan', text: 'Reviewing 3 student repos from the Launchpad every Friday night. Drop yours!', createdAt: '2026-12-21T19:15:00.000Z' },
  ], ['u-kabir', 'u-rohan', 'u-anuj']),
  comm('com-9', 'AI / ML Builders India', 'Data', 2920, 'Applied LLMs, RAG evaluations, and hackathon demos.', undefined, [
    { id: 'p9a', author: 'u-vikram', text: 'Before chasing fine-tuning, build a clean 30-question eval set. It saves weeks.', createdAt: '2026-12-19T16:10:00.000Z' },
    { id: 'p9b', author: 'u-devansh', text: 'Sharing our red-teaming notes from last weekend’s prompt injection drill.', createdAt: '2026-12-21T09:05:00.000Z' },
  ], ['u-vikram', 'u-devansh', 'u-neha']),
  comm('com-10', 'Cloud & DevOps Sprint', 'Tech', 1520, 'Docker, Kubernetes, CI/CD, and SRE placement prep.', 'study', [
    { id: 'p10a', author: 'u-siddharth', text: 'Challenge: write a multi-stage Dockerfile that shrinks a Node app image under 120 MB.', createdAt: '2026-12-18T11:15:00.000Z' },
    { id: 'p10b', author: 'u-priya', text: 'GitHub Actions cache tips cut our CI build time from 6 minutes to 55 seconds!', createdAt: '2026-12-20T15:40:00.000Z' },
  ], ['u-siddharth', 'u-priya']),
];

// Keep u-riya OUT of grp-1 so smoke.mjs expectation (riya.groups.length === 1 after joining grp-t001) holds.
export const SEED_GROUPS = [
  {
    id: 'grp-1',
    name: 'SRTCE MERN & Placement Squad',
    description: 'Private peer accountability group for projects, mock drills, and referrals.',
    owner: 'u-anuj',
    members: ['u-anuj', 'u-sneha', 'u-ananya'],
    createdAt: '2026-12-10T09:00:00.000Z',
    posts: [
      { id: 'gp-1', author: 'u-anuj', text: 'Let’s keep our Daily Career Sprint streaks alive this week — aiming for 5+ days!', createdAt: '2026-12-20T11:00:00.000Z' },
      { id: 'gp-2', author: 'u-ananya', text: 'Shared my Razorpay interview notes in Placement Playbooks for everyone preparing next month.', createdAt: '2026-12-21T13:30:00.000Z' },
    ],
  },
  {
    id: 'grp-2',
    name: 'Cloud & DevOps Builders Circle',
    description: 'Hands-on peer group for Docker, Kubernetes, CI/CD, Vercel, and AWS/GCP student projects.',
    owner: 'u-sneha',
    members: ['u-sneha', 'u-anuj', 'u-rohan'],
    createdAt: '2026-12-12T10:00:00.000Z',
    posts: [
      { id: 'gp-3', author: 'u-sneha', text: 'Tip: Always cache your Mongoose connection across serverless invocations to cut cold-start latency.', createdAt: '2026-12-22T09:15:00.000Z' },
    ],
  },
  {
    id: 'grp-3',
    name: 'AI/ML & GenAI Research Cohort',
    description: 'Building RAG apps, Gemini agents, and fine-tuned models for hackathons and research papers.',
    owner: 'u-ananya',
    members: ['u-ananya', 'u-anuj', 'u-kabir'],
    createdAt: '2026-12-14T14:00:00.000Z',
    posts: [
      { id: 'gp-4', author: 'u-ananya', text: 'Anyone teaming up for the weekend GenAI Hackathon? Drop your GitHub and preferred role!', createdAt: '2026-12-22T16:40:00.000Z' },
    ],
  },
  {
    id: 'grp-4',
    name: 'DSA & Off-Campus Placements 2026',
    description: 'Daily LeetCode accountability, mock system design drills, and off-campus referral sharing.',
    owner: 'u-rohan',
    members: ['u-rohan', 'u-anuj', 'u-sneha'],
    createdAt: '2026-12-15T08:30:00.000Z',
    posts: [
      { id: 'gp-5', author: 'u-rohan', text: 'Mock interview slot open tonight at 9 PM IST — practicing Graphs + STAR behavioral rounds.', createdAt: '2026-12-23T07:00:00.000Z' },
    ],
  },
  {
    id: 'grp-5',
    name: 'Open Source & GSoC Contributors',
    description: 'First PR reviews, good-first-issue hunting, and open-source portfolio building.',
    owner: 'u-kabir',
    members: ['u-kabir', 'u-anuj'],
    createdAt: '2026-12-16T12:00:00.000Z',
    posts: [
      { id: 'gp-6', author: 'u-kabir', text: 'Reviewed 3 TypeScript PRs today — remember to include reproducible test steps in your PR description.', createdAt: '2026-12-23T11:20:00.000Z' },
    ],
  },
  {
    id: 'grp-6',
    name: 'UI/UX & System Design Guild',
    description: 'Critiquing portfolios, accessibility audits, and whiteboard architecture diagrams.',
    owner: 'u-anuj',
    members: ['u-anuj', 'u-ananya'],
    createdAt: '2026-12-18T15:00:00.000Z',
    posts: [
      { id: 'gp-7', author: 'u-anuj', text: 'Added OpenAPI 3.0 docs and interactive Three.js visuals to CareerUp Launchpad — feedback welcome!', createdAt: '2026-12-23T15:00:00.000Z' },
    ],
  },
];

export const SEED_PROJECTS = [
  { id: 'proj-1', userId: 'u-anuj', title: 'CareerUp MERN Platform', github: 'https://github.com/anujkumar-rgb/CareerUp', stack: ['React', 'Node.js', 'MongoDB', 'TypeScript'], demo: 'https://github.com/anujkumar-rgb/CareerUp', summary: 'Full-stack student career launchpad with Three.js skill topology, Gemini AI CareerPilot agent, verifiable QR/JWS certificates, and WAF + 2FA security.' },
  { id: 'proj-2', userId: 'u-riya', title: 'Task Board', github: 'https://github.com/shadcn-ui/ui', stack: ['React', 'TypeScript', 'Node.js'], demo: 'https://ui.shadcn.com', summary: 'Kanban board with drag and drop.' },
  { id: 'proj-3', userId: 'u-anuj', title: 'Smart Waste Management 2.0', github: 'https://github.com/anujkumar-rgb/smart-waste-management-system-2.0', stack: ['Node.js', 'Express', 'MongoDB'], demo: 'https://github.com/anujkumar-rgb/smart-waste-management-system-2.0', summary: 'Smart municipal waste tracking and routing platform with real-time reporting and analytics.' },
  { id: 'proj-4', userId: 'u-rohan', title: 'Webhook Retry Simulator', github: 'https://github.com/goldbergyoni/nodebestpractices', stack: ['Node.js', 'Express', 'SQL'], demo: 'https://nodejs.org', summary: 'Visualizes exponential backoff and idempotency keys for payment webhooks.' },
  { id: 'proj-5', userId: 'u-ananya', title: 'Code Buddy Assistant', github: 'https://github.com/anujkumar-rgb/code-buddy', stack: ['React', 'JavaScript', 'CSS'], demo: '', summary: 'Developer companion tool that streamlines campus build sprints and interview prep.' },
  { id: 'proj-6', userId: 'u-sneha', title: 'TransitMate Design System', github: 'https://github.com/tailwindlabs/tailwindcss', stack: ['Figma', 'CSS', 'Prototyping'], demo: 'https://tailwindcss.com', summary: 'Accessible UI kit for student carpooling and campus shuttle booking.' },
  { id: 'proj-7', userId: 'u-devansh', title: 'CP Contest Heatmap', github: 'https://github.com/type-challenges/type-challenges', stack: ['Python', 'SQL', 'Data Structures'], demo: '', summary: 'Aggregates Codeforces and LeetCode submissions into a weakness analyzer.' },
  { id: 'proj-8', userId: 'u-vikram', title: 'Indic Eval Harness', github: 'https://github.com/fastapi/fastapi', stack: ['Python', 'Machine Learning', 'Docker'], demo: 'https://fastapi.tiangolo.com', summary: 'Reproducible benchmark suite for Hindi and Marathi Q&A pipelines.' },
  { id: 'proj-9', userId: 'u-isha', title: 'TokenBridge', github: 'https://github.com/emilkowalski/sonner', stack: ['Figma', 'HTML', 'CSS'], demo: '', summary: 'Exports Figma variables straight into Tailwind v4 @theme CSS blocks.' },
  { id: 'proj-10', userId: 'u-kabir', title: 'ContractGuard CLI', github: 'https://github.com/panva/jose', stack: ['Node.js', 'Testing', 'TypeScript'], demo: '', summary: 'Lightweight CLI that catches breaking REST API response changes in CI.' },
  { id: 'proj-11', userId: 'u-neha', title: 'ResqNet Disaster Response', github: 'https://github.com/anujkumar-rgb/ResqNet-Disaster-Management-System-', stack: ['Python', 'Machine Learning', 'SQL'], demo: '', summary: 'Real-time disaster management system for emergency reporting, rescue team tracking, and resource dispatching.' },
  { id: 'proj-12', userId: 'u-siddharth', title: 'TinyMetrics Agent', github: 'https://github.com/prometheus/prometheus', stack: ['Linux', 'Kubernetes', 'SQL'], demo: 'https://prometheus.io', summary: 'Low-overhead Prometheus scraper for small self-hosted VPS clusters.' },
];

export const SEED_POSTED_OPPORTUNITIES = [
  { id: 'post-seed1', author: 'u-rohan', title: 'Backend Intern – Checkout Team', company: 'Razorpay', kind: 'internship', location: 'Bengaluru', deadline: '2027-02-05', skills: ['Node.js', 'Express', 'MongoDB', 'SQL'], category: 'Tech', createdAt: '2026-12-19T10:00:00.000Z' },
  { id: 'post-seed2', author: 'u-riya', title: 'Junior Frontend Engineer (React)', company: 'Flipkart', kind: 'job', location: 'Bengaluru', deadline: '2027-02-12', skills: ['React', 'TypeScript', 'JavaScript', 'CSS'], category: 'Software Development', createdAt: '2026-12-20T09:00:00.000Z' },
  { id: 'post-seed3', author: 'u-kabir', title: 'Developer Tools Intern', company: 'Postman', kind: 'internship', location: 'Remote (India)', deadline: '2027-02-20', skills: ['JavaScript', 'Node.js', 'Testing', 'Git'], category: 'Tech', createdAt: '2026-12-20T14:00:00.000Z' },
  { id: 'post-seed4', author: 'u-siddharth', title: 'Infrastructure Engineer (New Grad)', company: 'Zerodha', kind: 'job', location: 'Bengaluru', deadline: '2027-02-28', skills: ['Linux', 'SQL', 'Docker', 'Git'], category: 'Cloud & DevOps', createdAt: '2026-12-21T08:00:00.000Z' },
  { id: 'post-seed5', author: 'u-meera', title: 'Platform Engineering Intern', company: 'Atlassian', kind: 'internship', location: 'Hyderabad', deadline: '2027-02-15', skills: ['Java', 'React', 'TypeScript', 'Data Structures'], category: 'Tech', createdAt: '2026-12-21T16:00:00.000Z' },
];

export const SEED_TEAM_POSTS = [
  { id: 'tp-1', hackathonId: 'hack-1', author: 'u-sneha', needs: ['React', 'Node.js'], text: 'Designer here, looking for two developers for MeetAndHack. We have an idea for a campus carpooling app.', replies: [{ id: 'tpr-1', author: 'u-ananya', text: 'I can own the Express + MongoDB backend and ride-matching API!', createdAt: '2026-12-19T14:00:00.000Z' }] },
  { id: 'tp-2', hackathonId: 'hack-3', author: 'u-devansh', needs: ['Python', 'Security'], text: 'Need a teammate with security basics for the AI Red Teaming Challenge.', replies: [{ id: 'tpr-2', author: 'u-vikram', text: 'I can share our prompt-injection eval dataset to bootstrap round 1.', createdAt: '2026-12-20T10:20:00.000Z' }] },
  { id: 'tp-3', hackathonId: 'hack-2', author: 'u-priya', needs: ['AWS', 'React'], text: 'Building a serverless cost-leak detector for student AWS accounts. Need 1 frontend builder!', replies: [] },
  { id: 'tp-4', hackathonId: 'hack-4', author: 'u-ananya', needs: ['Machine Learning', 'Figma'], text: 'SIH 2027 problem statement on smart rural ambulance routing. Looking for ML + UI teammates.', replies: [{ id: 'tpr-3', author: 'u-isha', text: 'Interested in designing the dispatcher dashboard — DMing you.', createdAt: '2026-12-21T09:10:00.000Z' }] },
  { id: 'tp-5', hackathonId: 'hack-8', author: 'u-neha', needs: ['Data Structures', 'Backend'], text: 'Flipkart GRiD 8.0 squad — 1 spot open for someone strong in DSA and distributed caching.', replies: [] },
  { id: 'tp-6', hackathonId: 'hack-9', author: 'u-tanvi', needs: ['Flutter', 'Python', 'Analytics'], text: 'Google Solution Challenge idea: tracking college canteen food waste with simple camera check-ins.', replies: [] },
  { id: 'tp-7', hackathonId: 'hack-10', author: 'u-kabir', needs: ['TypeScript', 'Testing'], text: 'FOSS Hack 2027: extending ContractGuard CLI with OpenAPI diff reports. Beginners welcome!', replies: [{ id: 'tpr-4', author: 'u-anuj', text: 'Count me in for the TypeScript report viewer!', createdAt: '2026-12-21T17:45:00.000Z' }] },
];

export const SEED_LAUNCHES = [
  {
    id: 'launch-1', author: 'u-ananya', title: 'CampusSplit v2', tagline: 'Split hostel bills, mess dues & trip costs with instant UPI reminders.',
    category: 'Full Stack', techStack: ['React', 'Node.js', 'MongoDB', 'Express'],
    liveUrl: '', repoUrl: 'https://github.com/anujkumar-rgb/smart-waste-management-system-2.0',
    buildLog: 'Started after losing track of shared groceries with 4 roommates. Implemented a greedy min-cash-flow algorithm in Express, JWT refresh tokens, and MongoDB transactions so balances never drift. Looking for feedback on mobile ergonomics!',
    lookingFor: 'Feedback', upvotes: ['u-ananya', 'u-anuj', 'u-riya', 'u-sneha', 'u-rohan'],
    comments: [
      { id: 'lc-1', author: 'u-rohan', kind: 'Praise', text: 'Super clean debt simplification flow! Using transactions for balance writes is a great call.', createdAt: '2026-12-20T12:00:00.000Z' },
      { id: 'lc-2', author: 'u-sneha', kind: 'Suggestion', text: 'Add a quick "Copy UPI Note" button next to each settlement row so nobody switches apps twice.', createdAt: '2026-12-21T08:15:00.000Z' },
    ],
    createdAt: '2026-12-19T14:00:00.000Z',
  },
  {
    id: 'launch-2', author: 'u-kabir', title: 'ContractGuard CLI', tagline: 'Catch breaking REST API schema changes in CI before frontend breaks.',
    category: 'DevTools', techStack: ['Node.js', 'TypeScript', 'Testing'],
    liveUrl: '', repoUrl: 'https://github.com/panva/jose',
    buildLog: 'Built in 48 hours after a renamed JSON field silently broke staging. Compares live Express route responses against saved snapshots and prints color-coded diffs in GitHub Actions.',
    lookingFor: 'Collaborators', upvotes: ['u-kabir', 'u-riya', 'u-rohan', 'u-siddharth', 'u-anuj', 'u-aman'],
    comments: [
      { id: 'lc-3', author: 'u-siddharth', kind: 'Question', text: 'Does it ignore dynamic fields like timestamps and UUIDs via regex rules?', createdAt: '2026-12-20T16:40:00.000Z' },
    ],
    createdAt: '2026-12-18T11:30:00.000Z',
  },
  {
    id: 'launch-3', author: 'u-vikram', title: 'Indic Eval Harness', tagline: 'One-command benchmark suite for Hindi, Marathi & Tamil RAG bots.',
    category: 'AI & ML', techStack: ['Python', 'Machine Learning', 'Docker'],
    liveUrl: 'https://fastapi.tiangolo.com', repoUrl: 'https://github.com/fastapi/fastapi',
    buildLog: 'Standard English benchmarks miss code-mixing ("Hinglish"). Packaged 200 curated Q&A pairs inside a reproducible Docker runner that scores faithfulness, latency, and citation accuracy.',
    lookingFor: 'Code Review', upvotes: ['u-vikram', 'u-devansh', 'u-neha', 'u-anuj'],
    comments: [
      { id: 'lc-4', author: 'u-devansh', kind: 'Praise', text: 'Code-mixed test cases are gold. Just forked it for our lab seminar demo.', createdAt: '2026-12-20T19:10:00.000Z' },
    ],
    createdAt: '2026-12-17T09:00:00.000Z',
  },
  {
    id: 'launch-4', author: 'u-isha', title: 'TokenBridge for Tailwind v4', tagline: 'Export Figma design variables straight into clean @theme CSS blocks.',
    category: 'Design & UI', techStack: ['Figma', 'CSS', 'HTML', 'JavaScript'],
    liveUrl: 'https://tailwindcss.com', repoUrl: 'https://github.com/tailwindlabs/tailwindcss',
    buildLog: 'Tired of copying hex codes between Figma and index.css every sprint. This plugin validates light/dark WCAG contrast ratios and emits copy-pasteable Tailwind v4 theme variables.',
    lookingFor: 'Feedback', upvotes: ['u-isha', 'u-sneha', 'u-riya', 'u-ananya', 'u-anuj'],
    comments: [
      { id: 'lc-5', author: 'u-riya', kind: 'Praise', text: 'The built-in contrast warning saved me from shipping low-contrast badges!', createdAt: '2026-12-21T10:30:00.000Z' },
    ],
    createdAt: '2026-12-20T15:00:00.000Z',
  },
  {
    id: 'launch-5', author: 'u-anuj', title: 'QuickResume ATS Diff', tagline: 'Paste any JD to highlight missing technical keywords in under 2 seconds.',
    category: 'Full Stack', techStack: ['React', 'JavaScript', 'CSS'],
    liveUrl: '', repoUrl: 'https://github.com/anujkumar-rgb/CareerUp',
    buildLog: 'Created a zero-AI, transparent keyword normalizer that compares resume bullets against job descriptions and explains every gap with suggested study links. Built over a weekend sprint!',
    lookingFor: 'Internship Referral', upvotes: ['u-anuj', 'u-riya', 'u-sneha', 'u-karan'],
    comments: [
      { id: 'lc-6', author: 'u-ananya', kind: 'Suggestion', text: 'Exporting a clean side-by-side PDF checklist would make this unstoppable.', createdAt: '2026-12-21T13:20:00.000Z' },
    ],
    createdAt: '2026-12-21T08:00:00.000Z',
  },
  {
    id: 'launch-6', author: 'u-siddharth', title: 'TinyMetrics VPS Agent', tagline: 'Sub-15 MB monitoring agent for student side-projects on cheap Linux boxes.',
    category: 'Cloud & DevOps', techStack: ['Linux', 'Docker', 'SQL'],
    liveUrl: 'https://prometheus.io', repoUrl: 'https://github.com/prometheus/prometheus',
    buildLog: 'Full Prometheus + Grafana stacks eat half the RAM on a free-tier VM. TinyMetrics stores 30 days of CPU, RAM, and HTTP latency inside SQLite with a crisp single-page dashboard.',
    lookingFor: 'Code Review', upvotes: ['u-siddharth', 'u-aman', 'u-priya', 'u-kabir'],
    comments: [],
    createdAt: '2026-12-16T18:00:00.000Z',
  },
  {
    id: 'launch-7', author: 'u-neha', title: 'Mumbai Monsoon Metro Pulse', tagline: 'Predict peak-hour metro crowding using rainfall + historical footfall.',
    category: 'AI & ML', techStack: ['Python', 'SQL', 'Machine Learning', 'Statistics'],
    liveUrl: '', repoUrl: 'https://github.com/anujkumar-rgb/ResqNet-Disaster-Management-System-',
    buildLog: 'Combined 18 months of open transit records with IMD rain alerts. Gradient boosting beat our baseline ARIMA model by 19% MAE during heavy rain evenings.',
    lookingFor: 'Feedback', upvotes: ['u-neha', 'u-devansh', 'u-tanvi'],
    comments: [],
    createdAt: '2026-12-19T07:30:00.000Z',
  },
  {
    id: 'launch-8', author: 'u-aman', title: 'MongoSeed Studio', tagline: 'Share reproducible, idempotent seed bundles across hackathon teams.',
    category: 'Open Source', techStack: ['Node.js', 'MongoDB', 'Git'],
    liveUrl: 'https://www.mongodb.com', repoUrl: 'https://github.com/mongodb/mongo',
    buildLog: 'Every hackathon wastes 2 hours setting up sample data. MongoSeed lets teams commit declarative upsert scripts so everyone starts with identical realistic records.',
    lookingFor: 'Collaborators', upvotes: ['u-aman', 'u-rohan', 'u-kabir', 'u-ananya'],
    comments: [],
    createdAt: '2026-12-20T20:00:00.000Z',
  },
];

export const SEED_MOCK_SESSIONS = [
  { id: 'mock-1', host: 'u-rohan', partner: '', topic: 'Backend & System Design', targetRole: 'Backend Developer', level: 'Intermediate', scheduledAt: '2026-12-26 19:00 IST', durationMin: 45, meetingUrl: 'https://meet.jit.si/careerup-rohan-backend', focusNotes: 'Design a rate-limiter + webhook retry queue for a fintech app.', status: 'open', takeaways: '', createdAt: '2026-12-21T10:00:00.000Z' },
  { id: 'mock-2', host: 'u-devansh', partner: '', topic: 'DSA & Problem Solving', targetRole: 'Full Stack Intern', level: 'Intermediate', scheduledAt: '2026-12-25 18:00 IST', durationMin: 45, meetingUrl: 'https://meet.jit.si/careerup-devansh-dsa', focusNotes: '2 medium array/graph problems with live complexity walkthrough.', status: 'open', takeaways: '', createdAt: '2026-12-21T09:00:00.000Z' },
  { id: 'mock-3', host: 'u-isha', partner: '', topic: 'Behavioral & HR', targetRole: 'UI/UX Designer', level: 'Beginner', scheduledAt: '2026-12-27 11:00 IST', durationMin: 30, meetingUrl: 'https://meet.jit.si/careerup-isha-portfolio', focusNotes: 'Portfolio storytelling, STAR answers, and design critique defense.', status: 'open', takeaways: '', createdAt: '2026-12-21T08:00:00.000Z' },
  { id: 'mock-4', host: 'u-tanvi', partner: '', topic: 'Data & SQL', targetRole: 'Data Analyst', level: 'Beginner', scheduledAt: '2026-12-26 16:30 IST', durationMin: 40, meetingUrl: 'https://meet.jit.si/careerup-tanvi-sql', focusNotes: 'Joins, GROUP BY vs HAVING, and window functions live drill.', status: 'open', takeaways: '', createdAt: '2026-12-20T18:00:00.000Z' },
  { id: 'mock-5', host: 'u-kabir', partner: '', topic: 'Frontend & React', targetRole: 'Frontend Developer', level: 'Advanced', scheduledAt: '2026-12-28 20:00 IST', durationMin: 50, meetingUrl: 'https://meet.jit.si/careerup-kabir-react', focusNotes: 'State architecture, rendering performance, and debugging a live bug.', status: 'open', takeaways: '', createdAt: '2026-12-20T17:00:00.000Z' },
  { id: 'mock-6', host: 'u-riya', partner: 'u-anuj', topic: 'Frontend & React', targetRole: 'Full Stack Intern', level: 'Intermediate', scheduledAt: '2026-12-24 19:30 IST', durationMin: 45, meetingUrl: 'https://meet.jit.si/careerup-riya-anuj', focusNotes: 'React hooks deep dive + explaining CareerUp architecture end-to-end.', status: 'booked', takeaways: '', createdAt: '2026-12-19T15:00:00.000Z' },
  { id: 'mock-7', host: 'u-siddharth', partner: 'u-ananya', topic: 'Backend & System Design', targetRole: 'Backend Developer', level: 'Intermediate', scheduledAt: '2026-12-18 18:30 IST', durationMin: 45, meetingUrl: 'https://meet.jit.si/careerup-sid-ananya', focusNotes: 'MongoDB indexing, pagination, and API error contracts.', status: 'completed', takeaways: 'Lead with trade-offs before picking schemas; quantify index selectivity and write amplification.', createdAt: '2026-12-15T12:00:00.000Z' },
];

export const SEED_ROASTS = [
  {
    id: 'roast-1', author: 'u-anuj', title: 'Final-Year MERN Intern Resume (v3)', targetRole: 'Full Stack Intern',
    highlights: '• Built CareerUp (React, Node, Express, MongoDB) with JWT auth & REST APIs\n• Created Campus SplitWise API handling expense settlement\n• Finalist, College Hackathon 2025 (top 10 of 60 teams)',
    portfolioUrl: 'https://github.com/anujkumar-rgb', focusAreas: ['Impact Metrics', 'Project Bullets', 'ATS Keywords'],
    feedbacks: [
      { id: 'rfb-1', author: 'u-riya', strength: 'Strong full-stack coherence — recruiters can immediately tell you ship MERN apps end-to-end.', improvement: 'Add numbers to bullet #1 (e.g. number of API endpoints, screens, or test checks passing) instead of listing libraries.', score: 4, createdAt: '2026-12-20T15:00:00.000Z' },
    ],
    createdAt: '2026-12-19T11:00:00.000Z',
  },
  {
    id: 'roast-2', author: 'u-sneha', title: 'Product Design Intern Portfolio Summary', targetRole: 'UI/UX Designer',
    highlights: '• Redesigned hostel laundry booking flow in Figma (38% faster task completion in peer test)\n• Built TransitMate UI kit with 40+ accessible components\n• Proficient in Figma, Prototyping, HTML & CSS',
    portfolioUrl: 'https://github.com/shadcn-ui/ui', focusAreas: ['Case Study Flow', 'Visual Hierarchy'],
    feedbacks: [
      { id: 'rfb-2', author: 'u-isha', strength: 'Great quantified usability metric on the laundry flow — that instantly stands out!', improvement: 'Include one "what failed in user testing" bullet so reviewers see genuine iteration thinking.', score: 5, createdAt: '2026-12-21T09:00:00.000Z' },
    ],
    createdAt: '2026-12-20T09:30:00.000Z',
  },
  {
    id: 'roast-3', author: 'u-tanvi', title: 'Data Analyst Fresher Resume', targetRole: 'Data Analyst',
    highlights: '• Analysed 50k e-commerce rows in SQL & Excel to surface repeat-buyer cohorts\n• Built interactive sales tracker dashboard using pivot tables\n• Completed SQLBolt and Google Statistics refresher',
    portfolioUrl: '', focusAreas: ['SQL Depth', 'Storytelling'],
    feedbacks: [],
    createdAt: '2026-12-21T06:45:00.000Z',
  },
  {
    id: 'roast-4', author: 'u-ananya', title: 'SDE Summer Internship One-Pager', targetRole: 'Full Stack Intern',
    highlights: '• Shipped CampusSplit v2 with MongoDB transactions and optimistic UI\n• Solved 320+ DSA problems focusing on trees, DP, and graphs\n• Led 4-member SIH pre-finalist team',
    portfolioUrl: 'https://github.com/anujkumar-rgb/code-buddy', focusAreas: ['Brevity', 'System Design Signals'],
    feedbacks: [
      { id: 'rfb-3', author: 'u-rohan', strength: 'Transactions + optimistic UI show real production awareness beyond tutorial CRUD apps.', improvement: 'Swap generic "Led 4-member team" for what technical decision you owned and its measurable outcome.', score: 4, createdAt: '2026-12-21T14:20:00.000Z' },
    ],
    createdAt: '2026-12-20T16:15:00.000Z',
  },
  {
    id: 'roast-5', author: 'u-neha', title: 'ML & Applied AI Intern CV', targetRole: 'AI / ML Intern',
    highlights: '• Forecasted Mumbai Metro ridership with Gradient Boosting (19% lower MAE vs baseline)\n• Built Dockerized FastAPI model server handling batch inference\n• Winner, Mumbai Data Sprint 2026',
    portfolioUrl: 'https://github.com/anujkumar-rgb/ResqNet-Disaster-Management-System-', focusAreas: ['Eval Metrics', 'Deployment Clarity'],
    feedbacks: [],
    createdAt: '2026-12-21T12:00:00.000Z',
  },
];

export const SEED_PLAYBOOKS = [
  {
    id: 'pb-1', author: 'u-anuj', company: 'Cloud Counselage', role: 'Full Stack Intern', kind: 'Internship', college: 'SRTCE, Maharashtra',
    difficulty: 'Medium', outcome: 'Selected',
    rounds: ['Resume & GitHub Screen', 'MERN Architecture Discussion', 'Live Feature Task (48 hrs)', 'Culture & Ownership Call'],
    questionsAsked: ['How do you protect Express routes with JWT middleware?', 'Explain optimistic updates vs waiting for the database.', 'How would you model user privacy modes in MongoDB?'],
    tips: 'Ship a clean README with exact run instructions and explain why you chose each Mongoose schema shape. They value clarity over hype.',
    helpful: ['u-anuj', 'u-ananya', 'u-riya', 'u-sneha'], createdAt: '2026-12-19T10:00:00.000Z',
  },
  {
    id: 'pb-2', author: 'u-riya', company: 'Flipkart', role: 'Software Engineer (Frontend)', kind: 'Full-Time', college: 'SRTCE, Maharashtra',
    difficulty: 'Hard', outcome: 'Selected',
    rounds: ['Online Machine Coding (90 min)', 'JavaScript & React Deep Dive', 'DSA Round', 'Hiring Manager Round'],
    questionsAsked: ['Build an autocomplete search bar with debouncing and keyboard nav.', 'Explain event delegation and microtask queue order.', 'How do you measure and fix unnecessary React re-renders?'],
    tips: 'In machine coding, get a working end-to-end version done in the first 45 minutes, then spend the rest on edge cases and accessibility.',
    helpful: ['u-riya', 'u-anuj', 'u-rohan', 'u-isha', 'u-kabir'], createdAt: '2026-12-18T12:00:00.000Z',
  },
  {
    id: 'pb-3', author: 'u-rohan', company: 'Razorpay', role: 'SDE I / Backend Intern', kind: 'Internship', college: 'SRTCE, Maharashtra',
    difficulty: 'Hard', outcome: 'Selected',
    rounds: ['Technical Screen (REST + DB)', 'Low-Level Design & Payments Edge Cases', 'Managerial Round'],
    questionsAsked: ['How do you prevent double-charging on retried POST requests?', 'Design a webhook retry scheduler with exponential backoff.', 'Compare SQL transactions vs MongoDB single-document atomicity.'],
    tips: 'Idempotency keys and clean HTTP status codes (409 vs 400 vs 503) will immediately separate you from tutorial-level candidates.',
    helpful: ['u-rohan', 'u-anuj', 'u-aman', 'u-ananya'], createdAt: '2026-12-17T15:00:00.000Z',
  },
  {
    id: 'pb-4', author: 'u-devansh', company: 'Google', role: 'STEP / Software Engineer', kind: 'Internship', college: 'IIT Bombay',
    difficulty: 'Hard', outcome: 'Shortlisted',
    rounds: ['Resume Shortlist', 'Technical Phone Screen 1', 'Technical Phone Screen 2'],
    questionsAsked: ['Given intervals of meetings, merge overlaps and find max concurrency.', 'Explain time/space complexity of every helper function you write.', 'How would you test your solution on empty and duplicate inputs?'],
    tips: 'Think out loud before typing. Google interviewers care hugely about clean variable names and dry-running your own test cases.',
    helpful: ['u-devansh', 'u-anuj', 'u-vikram'], createdAt: '2026-12-16T09:00:00.000Z',
  },
  {
    id: 'pb-5', author: 'u-siddharth', company: 'Zerodha', role: 'Backend Software Engineer', kind: 'Full-Time', college: 'NIT Trichy',
    difficulty: 'Medium', outcome: 'Selected',
    rounds: ['Open-Source / Portfolio Review', 'Practical Linux + SQL Take-home', 'Engineering Lead Chat'],
    questionsAsked: ['Debug a slow SQL query using EXPLAIN output.', 'How do you handle graceful shutdown in Node.js?', 'What trade-offs do you make when avoiding extra dependencies?'],
    tips: 'Having 2 well-documented GitHub projects beats 10 half-finished clones. Keep your code readable and explain bottlenecks honestly.',
    helpful: ['u-siddharth', 'u-aman', 'u-rohan', 'u-kabir'], createdAt: '2026-12-15T14:00:00.000Z',
  },
  {
    id: 'pb-6', author: 'u-kabir', company: 'Postman', role: 'API Engineering Intern', kind: 'Internship', college: 'Delhi Technological University',
    difficulty: 'Medium', outcome: 'Selected',
    rounds: ['API Critique Assignment', 'Pair Programming (Node + Testing)', 'Team Fit Chat'],
    questionsAsked: ['Review a sample REST API spec and list 5 improvements.', 'Write unit tests covering auth failure and malformed JSON.', 'Explain CORS preflight requests in plain English.'],
    tips: 'Care about developer experience — clear error messages and predictable JSON payloads are huge green flags at Postman.',
    helpful: ['u-kabir', 'u-ananya', 'u-anuj'], createdAt: '2026-12-14T11:30:00.000Z',
  },
  {
    id: 'pb-7', author: 'u-meera', company: 'Atlassian', role: 'Full Stack Engineer', kind: 'Full-Time', college: 'BITS Pilani',
    difficulty: 'Hard', outcome: 'Selected',
    rounds: ['Code Design Round', 'Frontend/Backend Pair Session', 'Values Interview'],
    questionsAsked: ['Design a rate limiter supporting sliding windows.', 'How do you handle partial failures when two services disagree?', 'Tell us about a time you disagreed with a teammate constructively.'],
    tips: 'Take the Values round seriously! Prepare concrete stories showing empathy, ownership, and open feedback.',
    helpful: ['u-meera', 'u-riya', 'u-isha'], createdAt: '2026-12-13T16:00:00.000Z',
  },
  {
    id: 'pb-8', author: 'u-aman', company: 'Amazon', role: 'SDE I', kind: 'Full-Time', college: 'VJTI Mumbai',
    difficulty: 'Hard', outcome: 'Shortlisted',
    rounds: ['Online Assessment (2 DSA + Work Simulation)', 'Technical Round 1', 'Bar Raiser Round'],
    questionsAsked: ['Shortest path in a weighted grid with obstacles.', 'Explain Leadership Principle: Dive Deep with a project example.', 'How would you paginate 10 million records safely?'],
    tips: 'Tie every project story back to an Amazon Leadership Principle with metrics and what you would change next time.',
    helpful: ['u-aman', 'u-devansh', 'u-rohan'], createdAt: '2026-12-12T10:30:00.000Z',
  },
  {
    id: 'pb-9', author: 'u-ananya', company: 'Microsoft', role: 'Software Engineer', kind: 'Full-Time', college: 'SRTCE, Maharashtra',
    difficulty: 'Medium', outcome: 'Shortlisted',
    rounds: ['Codility OA', 'DSA + CS Fundamentals', 'System Design & Behavioral'],
    questionsAsked: ['Difference between process and thread, and deadlock conditions.', 'Reverse nodes in k-group in a linked list.', 'Explain indexing trade-offs in relational databases.'],
    tips: 'Brush up on core OS/DBMS basics alongside LeetCode mediums — Microsoft asks crisp conceptual follow-ups.',
    helpful: ['u-ananya', 'u-anuj', 'u-tanvi'], createdAt: '2026-12-11T17:00:00.000Z',
  },
  {
    id: 'pb-10', author: 'u-rohan', company: 'Stripe', role: 'Software Engineer – Payments API', kind: 'Full-Time', college: 'SRTCE, Maharashtra',
    difficulty: 'Hard', outcome: 'Shortlisted',
    rounds: ['Practical Programming (HTTP/JSON Parser)', 'Bug Squash in Real Repo', 'API Integration & Design', 'Manager Chat'],
    questionsAsked: ['Parse HTTP Accept-Language headers and match supported locales cleanly.', 'Debug a failing webhook signature check in an existing codebase.', 'Design an idempotent billing retry endpoint.'],
    tips: 'Stripe skips trick LeetCode puzzles — practice writing clean, modular, well-tested real-world code quickly.',
    helpful: ['u-rohan', 'u-anuj', 'u-kabir'], createdAt: '2026-12-10T15:00:00.000Z',
  },
  {
    id: 'pb-11', author: 'u-kabir', company: 'MongoDB', role: 'Campus Cloud Intern', kind: 'Internship', college: 'Delhi Technological University',
    difficulty: 'Medium', outcome: 'Selected',
    rounds: ['Karat Technical Screen', 'Data Modeling & Schema Design', 'Hiring Manager Deep Dive'],
    questionsAsked: ['Model a multi-tenant notification feed with TTL cleanup and indexing.', 'Compare embedded documents vs $lookup references at scale.', 'Walk through a real bug you fixed in a full-stack app.'],
    tips: 'Know B-tree indexes, ESR rule (Equality, Sort, Range), and explain schema trade-offs clearly.',
    helpful: ['u-kabir', 'u-anuj', 'u-ananya'], createdAt: '2026-12-09T14:00:00.000Z',
  },
  {
    id: 'pb-12', author: 'u-vikram', company: 'Uber', role: 'UberSTAR Software Intern', kind: 'Internship', college: 'IIIT Hyderabad',
    difficulty: 'Hard', outcome: 'Selected',
    rounds: ['CodeSignal OA (70 min)', 'DSA + Graph Round', 'System Thinking & Behavioral'],
    questionsAsked: ['Minimum time to reach destination with dynamic traffic edge weights.', 'Design a rate limiter per driver-id for location pings.', 'Explain concurrency edge cases in ride matching.'],
    tips: 'Practice timed CodeSignal problems to keep speed sharp, and always talk through time/space complexity.',
    helpful: ['u-vikram', 'u-devansh', 'u-anuj'], createdAt: '2026-12-08T12:00:00.000Z',
  },
];

const dayOffset = (daysAgo) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return d.toISOString().slice(0, 10);
};

export function createSeedSprints() {
  return [
    // Give u-anuj a live 4-day streak ending yesterday so checking in today visibly bumps it to 5!
    { id: `sp:u-anuj:${dayOffset(1)}`, userId: 'u-anuj', day: dayOffset(1), focus: 'Project Build', minutes: 90, note: 'Wired JWT middleware and tested protected Express endpoints.', createdAt: new Date(Date.now() - 86_400_000).toISOString() },
    { id: `sp:u-anuj:${dayOffset(2)}`, userId: 'u-anuj', day: dayOffset(2), focus: 'Roadmap & Course', minutes: 60, note: 'Completed TypeScript interfaces & generic utility patterns.', createdAt: new Date(Date.now() - 2 * 86_400_000).toISOString() },
    { id: `sp:u-anuj:${dayOffset(3)}`, userId: 'u-anuj', day: dayOffset(3), focus: 'DSA Practice', minutes: 50, note: 'Solved 3 sliding-window problems and logged edge cases.', createdAt: new Date(Date.now() - 3 * 86_400_000).toISOString() },
    { id: `sp:u-anuj:${dayOffset(4)}`, userId: 'u-anuj', day: dayOffset(4), focus: 'Applications', minutes: 40, note: 'Tailored MERN bullets and applied to 2 verified internships.', createdAt: new Date(Date.now() - 4 * 86_400_000).toISOString() },
    // Fresh peer activity for the Live Campus Build Pulse
    { id: `sp:u-ananya:${dayOffset(0)}`, userId: 'u-ananya', day: dayOffset(0), focus: 'Project Build', minutes: 75, note: 'Added UPI settlement copy button to CampusSplit v2.', createdAt: new Date(Date.now() - 30 * 60_000).toISOString() },
    { id: `sp:u-rohan:${dayOffset(0)}`, userId: 'u-rohan', day: dayOffset(0), focus: 'Mock Prep', minutes: 45, note: 'Published a Backend System Design mock interview slot for Friday.', createdAt: new Date(Date.now() - 95 * 60_000).toISOString() },
    { id: `sp:u-sneha:${dayOffset(0)}`, userId: 'u-sneha', day: dayOffset(0), focus: 'Project Build', minutes: 65, note: 'Refined dark-mode card contrast ratios in TransitMate UI.', createdAt: new Date(Date.now() - 180 * 60_000).toISOString() },
    { id: `sp:u-kabir:${dayOffset(0)}`, userId: 'u-kabir', day: dayOffset(0), focus: 'Roadmap & Course', minutes: 55, note: 'Drafted OpenAPI snapshot diff spec for ContractGuard CLI.', createdAt: new Date(Date.now() - 240 * 60_000).toISOString() },
    { id: `sp:u-devansh:${dayOffset(1)}`, userId: 'u-devansh', day: dayOffset(1), focus: 'DSA Practice', minutes: 80, note: 'Finished dynamic programming contest upsolve.', createdAt: new Date(Date.now() - 26 * 3_600_000).toISOString() },
    { id: `sp:u-neha:${dayOffset(1)}`, userId: 'u-neha', day: dayOffset(1), focus: 'Project Build', minutes: 70, note: 'Containerized metro ridership API with Docker Compose.', createdAt: new Date(Date.now() - 28 * 3_600_000).toISOString() },
    { id: `sp:u-isha:${dayOffset(1)}`, userId: 'u-isha', day: dayOffset(1), focus: 'Mock Prep', minutes: 40, note: 'Reviewed Sneha’s portfolio roast and gave iteration tips.', createdAt: new Date(Date.now() - 30 * 3_600_000).toISOString() },
    { id: `sp:u-tanvi:${dayOffset(1)}`, userId: 'u-tanvi', day: dayOffset(1), focus: 'Roadmap & Course', minutes: 45, note: 'Practiced SQL window functions (LAG, LEAD, DENSE_RANK).', createdAt: new Date(Date.now() - 32 * 3_600_000).toISOString() },
  ];
}
