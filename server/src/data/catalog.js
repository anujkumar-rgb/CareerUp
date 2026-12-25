// Seed data for the catalog collections (jobs, courses, roadmaps...). Loaded into MongoDB by npm run seed.
// Expanded CareerUp catalog with Indian tech companies, startups, hackathons, courses, roadmaps, and quizzes.
import { COURSE_CONTENT } from './courseContent.js';
import { COURSE_PLAYLISTS } from './coursePlaylists.js';

export const JOB_CATEGORIES = ['Software Development', 'Data Science', 'Product', 'Design', 'Cloud & DevOps', 'Marketing'];
export const INTERNSHIP_CATEGORIES = ['Tech', 'Data', 'Product', 'Design'];
export const COURSE_CATEGORIES = ['Programming', 'Data Science', 'System Design', 'Web Dev', 'Cloud'];
export const COLLEGES = [
  'SRTCE, Maharashtra',
  'IIT Bombay',
  'VJTI Mumbai',
  'NIT Trichy',
  'BITS Pilani',
  'Delhi Technological University',
  'IIIT Hyderabad',
  'COEP Technological University, Pune',
  'VIT Vellore',
  'Jadavpur University',
];

const desc = (role) =>
  `Build scalable systems that impact millions of users. As a ${role} you will work with a small, supportive team, ship real features every sprint and learn from experienced mentors.`;
const reqs = (skills) => [
  `Working knowledge of ${skills.slice(0, 3).join(', ')}`,
  'Good problem-solving and communication skills',
  'Currently pursuing or recently completed a relevant degree',
  'Portfolio, GitHub or project links are a plus',
];
const perks = ['Flexible working hours', 'Mentorship from senior engineers', 'Learning budget', 'Health insurance'];

export const JOBS = [
  { id: 'job-1', title: 'Software Engineer', company: 'Google', location: 'Bengaluru', type: 'Full-time', category: 'Software Development', remote: false, skills: ['JavaScript', 'React', 'Data Structures', 'Git'], about: desc('Software Engineer'), requirements: reqs(['JavaScript', 'React', 'Data Structures']), benefits: perks, url: 'https://www.google.com/about/careers/applications/', posted: '3d ago', verified: true, salary: '₹18–28 LPA' },
  { id: 'job-2', title: 'Software Engineer', company: 'Microsoft', location: 'Hyderabad', type: 'Full-time', category: 'Software Development', remote: false, skills: ['TypeScript', 'React', 'Node.js', 'SQL'], about: desc('Software Engineer'), requirements: reqs(['TypeScript', 'React', 'Node.js']), benefits: perks, url: 'https://careers.microsoft.com/', posted: '3d ago', verified: true, salary: '₹16–26 LPA' },
  { id: 'job-3', title: 'SDE I', company: 'Amazon', location: 'Bengaluru', type: 'Full-time', category: 'Software Development', remote: false, skills: ['Java', 'Data Structures', 'SQL', 'System Design'], about: desc('SDE I'), requirements: reqs(['Java', 'Data Structures', 'SQL']), benefits: perks, url: 'https://www.amazon.jobs/', posted: '3d ago', verified: true, salary: '₹15–24 LPA' },
  { id: 'job-4', title: 'Software Engineer', company: 'Meta', location: 'Remote (India)', type: 'Full-time', category: 'Software Development', remote: true, skills: ['JavaScript', 'React', 'GraphQL', 'Testing'], about: desc('Software Engineer'), requirements: reqs(['JavaScript', 'React', 'GraphQL']), benefits: perks, url: 'https://www.metacareers.com/', posted: '1w ago', verified: true, salary: '₹20–32 LPA' },
  { id: 'job-5', title: 'Data Analyst', company: 'Flipkart', location: 'Bengaluru', type: 'Full-time', category: 'Data Science', remote: false, skills: ['SQL', 'Python', 'Excel', 'Statistics'], about: desc('Data Analyst'), requirements: reqs(['SQL', 'Python', 'Statistics']), benefits: perks, url: 'https://www.flipkartcareers.com/', posted: '2d ago', verified: true, salary: '₹10–16 LPA' },
  { id: 'job-6', title: 'Machine Learning Engineer', company: 'Swiggy', location: 'Bengaluru', type: 'Full-time', category: 'Data Science', remote: true, skills: ['Python', 'Machine Learning', 'SQL', 'Statistics'], about: desc('Machine Learning Engineer'), requirements: reqs(['Python', 'Machine Learning', 'SQL']), benefits: perks, url: 'https://careers.swiggy.com/', posted: '5d ago', verified: false, salary: '₹14–22 LPA' },
  { id: 'job-7', title: 'Associate Product Manager', company: 'Razorpay', location: 'Bengaluru', type: 'Full-time', category: 'Product', remote: false, skills: ['Product Thinking', 'SQL', 'Communication', 'Analytics'], about: desc('Associate Product Manager'), requirements: reqs(['Product Thinking', 'SQL', 'Analytics']), benefits: perks, url: 'https://razorpay.com/jobs/', posted: '1w ago', verified: true, salary: '₹12–18 LPA' },
  { id: 'job-8', title: 'UI/UX Designer', company: 'Zomato', location: 'Gurugram', type: 'Full-time', category: 'Design', remote: false, skills: ['Figma', 'User Research', 'Prototyping', 'CSS'], about: desc('UI/UX Designer'), requirements: reqs(['Figma', 'User Research', 'Prototyping']), benefits: perks, url: 'https://www.zomato.com/careers', posted: '4d ago', verified: false, salary: '₹9–15 LPA' },
  { id: 'job-9', title: 'Cloud Engineer', company: 'Infosys', location: 'Pune', type: 'Full-time', category: 'Cloud & DevOps', remote: true, skills: ['AWS', 'Linux', 'Docker', 'Git'], about: desc('Cloud Engineer'), requirements: reqs(['AWS', 'Linux', 'Docker']), benefits: perks, url: 'https://www.infosys.com/careers/', posted: '6d ago', verified: true, salary: '₹8–14 LPA' },
  { id: 'job-10', title: 'Full Stack Developer', company: 'Cloud Counselage', location: 'Mumbai', type: 'Full-time', category: 'Software Development', remote: true, skills: ['React', 'Node.js', 'MongoDB', 'Express', 'JavaScript'], about: desc('Full Stack Developer'), requirements: reqs(['React', 'Node.js', 'MongoDB']), benefits: perks, url: 'https://cloudcounselage.com/', posted: '2d ago', verified: true, salary: '₹6–10 LPA' },
  { id: 'job-11', title: 'Digital Marketing Associate', company: 'Nykaa', location: 'Mumbai', type: 'Part-time', category: 'Marketing', remote: false, skills: ['SEO', 'Content Writing', 'Analytics', 'Communication'], about: desc('Digital Marketing Associate'), requirements: reqs(['SEO', 'Content Writing', 'Analytics']), benefits: perks, url: 'https://www.nykaa.com/careers', posted: '1w ago', verified: false },
  { id: 'job-12', title: 'DevOps Engineer', company: 'TCS', location: 'Chennai', type: 'Contract', category: 'Cloud & DevOps', remote: false, skills: ['Docker', 'Kubernetes', 'Linux', 'CI/CD', 'Git'], about: desc('DevOps Engineer'), requirements: reqs(['Docker', 'Kubernetes', 'Linux']), benefits: perks, url: 'https://www.tcs.com/careers', posted: '2w ago', verified: true, salary: '₹7–12 LPA' },
  { id: 'job-13', title: 'Backend Software Engineer', company: 'Zerodha', location: 'Bengaluru', type: 'Full-time', category: 'Software Development', remote: false, skills: ['Node.js', 'SQL', 'Linux', 'System Design', 'Git'], about: 'Work with a lean, high-ownership engineering team running India’s largest stock broking platform.', requirements: reqs(['Node.js', 'SQL', 'System Design']), benefits: perks, url: 'https://zerodha.com/careers/', posted: '1d ago', verified: true, salary: '₹18–26 LPA' },
  { id: 'job-14', title: 'Full Stack Engineer (Platform)', company: 'Atlassian', location: 'Bengaluru', type: 'Full-time', category: 'Software Development', remote: true, skills: ['TypeScript', 'React', 'Node.js', 'GraphQL', 'Testing'], about: desc('Full Stack Engineer'), requirements: reqs(['TypeScript', 'React', 'Node.js']), benefits: perks, url: 'https://www.atlassian.com/company/careers', posted: '2d ago', verified: true, salary: '₹22–34 LPA' },
  { id: 'job-15', title: 'Developer Relations Engineer', company: 'Postman', location: 'Bengaluru', type: 'Full-time', category: 'Product', remote: true, skills: ['JavaScript', 'Node.js', 'Communication', 'Git', 'Security'], about: 'Help millions of developers build, test, and document reliable APIs while showcasing community builds.', requirements: reqs(['JavaScript', 'Node.js', 'Communication']), benefits: perks, url: 'https://www.postman.com/company/careers/', posted: '4d ago', verified: true, salary: '₹14–22 LPA' },
  { id: 'job-16', title: 'Software Engineer – Payments', company: 'PhonePe', location: 'Pune', type: 'Full-time', category: 'Software Development', remote: false, skills: ['Java', 'Data Structures', 'SQL', 'MongoDB', 'System Design'], about: desc('Payments Engineer'), requirements: reqs(['Java', 'Data Structures', 'MongoDB']), benefits: perks, url: 'https://www.phonepe.com/careers/', posted: '3d ago', verified: true, salary: '₹16–25 LPA' },
  { id: 'job-17', title: 'Product Designer', company: 'CRED', location: 'Bengaluru', type: 'Full-time', category: 'Design', remote: false, skills: ['Figma', 'Prototyping', 'User Research', 'CSS'], about: 'Craft tactile, high-trust financial interfaces with obsessively crisp motion and typography.', requirements: reqs(['Figma', 'Prototyping', 'User Research']), benefits: perks, url: 'https://careers.cred.club/', posted: '5d ago', verified: true, salary: '₹14–20 LPA' },
  { id: 'job-18', title: 'Applied AI Engineer', company: 'Sarvam AI', location: 'Bengaluru', type: 'Full-time', category: 'Data Science', remote: false, skills: ['Python', 'Machine Learning', 'Statistics', 'Docker', 'Git'], about: 'Build full-stack voice and multilingual LLM applications tailored for Indian enterprises and students.', requirements: reqs(['Python', 'Machine Learning', 'Docker']), benefits: perks, url: 'https://www.sarvam.ai/careers', posted: '1d ago', verified: true, salary: '₹18–30 LPA' },
  { id: 'job-19', title: 'Frontend Engineer', company: 'Freshworks', location: 'Chennai', type: 'Full-time', category: 'Software Development', remote: true, skills: ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript'], about: desc('Frontend Engineer'), requirements: reqs(['React', 'TypeScript', 'CSS']), benefits: perks, url: 'https://www.freshworks.com/company/careers/', posted: '6d ago', verified: true, salary: '₹10–16 LPA' },
  { id: 'job-20', title: 'Systems & GPU Engineer', company: 'NVIDIA', location: 'Pune', type: 'Full-time', category: 'Cloud & DevOps', remote: false, skills: ['C++', 'Linux', 'Python', 'Docker', 'Git'], about: desc('Systems Engineer'), requirements: reqs(['C++', 'Linux', 'Python']), benefits: perks, url: 'https://www.nvidia.com/en-in/about-nvidia/careers/', posted: '4d ago', verified: true, salary: '₹20–30 LPA' },
  { id: 'job-21', title: 'Data Scientist – Growth', company: 'Meesho', location: 'Bengaluru', type: 'Full-time', category: 'Data Science', remote: false, skills: ['Python', 'SQL', 'Machine Learning', 'Statistics', 'Excel'], about: desc('Data Scientist'), requirements: reqs(['Python', 'SQL', 'Statistics']), benefits: perks, url: 'https://www.meesho.io/jobs', posted: '3d ago', verified: true, salary: '₹14–22 LPA' },
  { id: 'job-22', title: 'Platform Reliability Engineer', company: 'Juspay', location: 'Bengaluru', type: 'Full-time', category: 'Cloud & DevOps', remote: false, skills: ['Linux', 'Kubernetes', 'AWS', 'CI/CD', 'Security'], about: desc('SRE'), requirements: reqs(['Linux', 'Kubernetes', 'AWS']), benefits: perks, url: 'https://juspay.in/careers', posted: '2d ago', verified: true, salary: '₹12–20 LPA' },
  { id: 'job-23', title: 'Software Engineer – Payments API', company: 'Stripe', location: 'Bengaluru', type: 'Full-time', category: 'Software Development', remote: true, skills: ['TypeScript', 'Node.js', 'SQL', 'System Design', 'Security'], about: 'Build global financial infrastructure powering millions of internet businesses.', requirements: reqs(['TypeScript', 'Node.js', 'System Design']), benefits: perks, url: 'https://stripe.com/jobs', posted: '1d ago', verified: true, salary: '₹28–42 LPA' },
  { id: 'job-24', title: 'Full Stack Engineer – Atlas Cloud', company: 'MongoDB', location: 'Gurugram', type: 'Full-time', category: 'Software Development', remote: true, skills: ['React', 'TypeScript', 'MongoDB', 'Node.js', 'Docker'], about: 'Build developer workflows and query visualizers for MongoDB Atlas.', requirements: reqs(['React', 'MongoDB', 'TypeScript']), benefits: perks, url: 'https://www.mongodb.com/company/careers', posted: '2d ago', verified: true, salary: '₹20–32 LPA' },
  { id: 'job-25', title: 'Systems Engineer – Edge Network', company: 'Cloudflare', location: 'Bengaluru', type: 'Full-time', category: 'Cloud & DevOps', remote: true, skills: ['Linux', 'C++', 'Security', 'Docker', 'Git'], about: 'Scale globally distributed edge workers and DDoS mitigation services.', requirements: reqs(['Linux', 'C++', 'Security']), benefits: perks, url: 'https://www.cloudflare.com/careers/', posted: '2d ago', verified: true, salary: '₹22–34 LPA' },
  { id: 'job-26', title: 'Data Platform Engineer', company: 'Databricks', location: 'Bengaluru', type: 'Full-time', category: 'Data Science', remote: false, skills: ['Python', 'SQL', 'Machine Learning', 'AWS', 'System Design'], about: 'Build lakehouse query execution and AI workflow engines.', requirements: reqs(['Python', 'SQL', 'System Design']), benefits: perks, url: 'https://www.databricks.com/company/careers', posted: '3d ago', verified: true, salary: '₹26–40 LPA' },
  { id: 'job-27', title: 'Product Design Engineer', company: 'Figma', location: 'Remote (India)', type: 'Full-time', category: 'Design', remote: true, skills: ['TypeScript', 'React', 'CSS', 'Figma', 'Prototyping'], about: 'Bridge interactive canvas engineering and crisp UI polish for design teams.', requirements: reqs(['TypeScript', 'React', 'Figma']), benefits: perks, url: 'https://www.figma.com/careers/', posted: '3d ago', verified: true, salary: '₹24–36 LPA' },
  { id: 'job-28', title: 'Associate Backend Engineer', company: 'GitLab', location: 'Remote (India)', type: 'Full-time', category: 'Software Development', remote: true, skills: ['SQL', 'Git', 'CI/CD', 'Docker', 'Testing'], about: 'Ship developer productivity features in an all-remote open-core engineering culture.', requirements: reqs(['SQL', 'Git', 'CI/CD']), benefits: perks, url: 'https://about.gitlab.com/jobs/', posted: '1d ago', verified: true, salary: '₹18–28 LPA' },
  { id: 'job-29', title: 'Frontend Platform Engineer', company: 'Vercel', location: 'Remote (India)', type: 'Full-time', category: 'Software Development', remote: true, skills: ['React', 'TypeScript', 'JavaScript', 'CSS', 'Testing'], about: 'Improve developer experience across Next.js, build previews, and edge deployments.', requirements: reqs(['React', 'TypeScript', 'CSS']), benefits: perks, url: 'https://vercel.com/careers', posted: '2d ago', verified: true, salary: '₹24–38 LPA' },
  { id: 'job-30', title: 'Software Engineer I – Mobility', company: 'Uber', location: 'Hyderabad', type: 'Full-time', category: 'Software Development', remote: false, skills: ['Java', 'Data Structures', 'System Design', 'SQL', 'Git'], about: 'Solve real-time dispatch, ETA routing, and marketplace reliability at global scale.', requirements: reqs(['Java', 'Data Structures', 'System Design']), benefits: perks, url: 'https://www.uber.com/in/en/careers/', posted: '3d ago', verified: true, salary: '₹24–36 LPA' },
  { id: 'job-31', title: 'Software Analyst – Engineering', company: 'Goldman Sachs', location: 'Bengaluru', type: 'Full-time', category: 'Software Development', remote: false, skills: ['Java', 'Python', 'SQL', 'Data Structures', 'Security'], about: 'Build low-latency risk analytics and global markets engineering platforms.', requirements: reqs(['Java', 'SQL', 'Data Structures']), benefits: perks, url: 'https://www.goldmansachs.com/careers', posted: '4d ago', verified: true, salary: '₹20–30 LPA' },
  { id: 'job-32', title: 'Full Stack Test Cloud Engineer', company: 'BrowserStack', location: 'Mumbai', type: 'Full-time', category: 'Software Development', remote: true, skills: ['React', 'Node.js', 'Docker', 'Testing', 'JavaScript'], about: 'Build cloud browser & real-device testing infrastructure used by 50,000+ teams.', requirements: reqs(['React', 'Node.js', 'Docker']), benefits: perks, url: 'https://www.browserstack.com/careers', posted: '2d ago', verified: true, salary: '₹14–22 LPA' },
];

const internBase = (about) => ({ about, benefits: ['Certificate of completion', 'Pre-placement offer opportunity', 'Mentorship from senior engineers'] });

export const INTERNSHIPS = [
  { id: 'int-1', title: 'Software Development Intern', company: 'Intel', location: 'Bengaluru', category: 'Tech', stipend: '₹50,000/month', duration: '6 months', remote: false, skills: ['C++', 'Data Structures', 'Git'], requirements: reqs(['C++', 'Data Structures']), url: 'https://jobs.intel.com/', verified: true, posted: '2d ago', deadline: '2027-01-15', ...internBase('Work on systems software with the validation team.') },
  { id: 'int-2', title: 'TCS iON Internship', company: 'TCS', location: 'Mumbai', category: 'Tech', stipend: '₹40,000/month', duration: '3 months', remote: true, skills: ['Java', 'SQL', 'Communication'], requirements: reqs(['Java', 'SQL']), url: 'https://www.tcs.com/careers', verified: true, posted: '4d ago', deadline: '2027-01-10', ...internBase('Real-world industry projects with guided learning.') },
  { id: 'int-3', title: 'STEP Internship', company: 'Google', location: 'Bengaluru', category: 'Tech', stipend: '₹1,20,000/month', duration: '3 months', remote: false, skills: ['JavaScript', 'Data Structures', 'Python'], requirements: reqs(['JavaScript', 'Data Structures']), url: 'https://buildyourfuture.withgoogle.com/programs/step', verified: true, posted: '1w ago', deadline: '2027-02-01', ...internBase('Student Training in Engineering Program for first and second year students.') },
  { id: 'int-4', title: 'Data Science Intern', company: 'Mu Sigma', location: 'Bengaluru', category: 'Data', stipend: '₹25,000/month', duration: '4 months', remote: true, skills: ['Python', 'SQL', 'Statistics', 'Machine Learning'], requirements: reqs(['Python', 'SQL']), url: 'https://www.mu-sigma.com/careers', verified: false, posted: '3d ago', deadline: '2027-01-25', ...internBase('Analyse client datasets and build simple predictive models.') },
  { id: 'int-5', title: 'Product Management Intern', company: 'Paytm', location: 'Noida', category: 'Product', stipend: '₹30,000/month', duration: '3 months', remote: false, skills: ['Product Thinking', 'Analytics', 'Communication'], requirements: reqs(['Product Thinking', 'Analytics']), url: 'https://paytm.com/careers', verified: true, posted: '5d ago', deadline: '2027-01-20', ...internBase('Support PMs with user research and feature specs.') },
  { id: 'int-6', title: 'UI/UX Design Intern', company: 'Cred', location: 'Bengaluru', category: 'Design', stipend: '₹35,000/month', duration: '3 months', remote: true, skills: ['Figma', 'Prototyping', 'User Research'], requirements: reqs(['Figma', 'Prototyping']), url: 'https://careers.cred.club/', verified: false, posted: '1w ago', deadline: '2027-01-30', ...internBase('Design polished mobile flows with the growth team.') },
  { id: 'int-7', title: 'Full Stack Intern', company: 'Cloud Counselage', location: 'Mumbai', category: 'Tech', stipend: '₹15,000/month', duration: '6 months', remote: true, skills: ['React', 'Node.js', 'MongoDB', 'JavaScript'], requirements: reqs(['React', 'Node.js', 'MongoDB']), url: 'https://cloudcounselage.com/', verified: true, posted: '1d ago', deadline: '2027-01-12', ...internBase('Global professional internship building MERN applications.') },
  { id: 'int-8', title: 'Analytics Intern', company: 'Zomato', location: 'Gurugram', category: 'Data', stipend: '₹30,000/month', duration: '3 months', remote: false, skills: ['SQL', 'Excel', 'Statistics'], requirements: reqs(['SQL', 'Excel']), url: 'https://www.zomato.com/careers', verified: true, posted: '6d ago', deadline: '2027-02-05', ...internBase('Dashboards and ad-hoc analysis for city operations.') },
  { id: 'int-9', title: 'Frontend Engineering Intern', company: 'Razorpay', location: 'Bengaluru', category: 'Tech', stipend: '₹45,000/month', duration: '6 months', remote: false, skills: ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript'], requirements: reqs(['React', 'TypeScript', 'JavaScript']), url: 'https://razorpay.com/jobs/', verified: true, posted: '1d ago', deadline: '2027-01-22', ...internBase('Ship checkout components and dashboard improvements used by thousands of Indian merchants.') },
  { id: 'int-10', title: 'API Engineering Intern', company: 'Postman', location: 'Remote (India)', category: 'Tech', stipend: '₹55,000/month', duration: '4 months', remote: true, skills: ['JavaScript', 'Node.js', 'Express', 'Git', 'Testing'], requirements: reqs(['Node.js', 'JavaScript', 'Testing']), url: 'https://www.postman.com/company/careers/', verified: true, posted: '2d ago', deadline: '2027-01-28', ...internBase('Build developer tooling features and automated API contract checks.') },
  { id: 'int-11', title: 'Summer Software Intern', company: 'Atlassian', location: 'Bengaluru', category: 'Tech', stipend: '₹1,10,000/month', duration: '2 months', remote: false, skills: ['React', 'TypeScript', 'Data Structures', 'Git'], requirements: reqs(['React', 'TypeScript', 'Data Structures']), url: 'https://www.atlassian.com/company/careers', verified: true, posted: '3d ago', deadline: '2027-02-10', ...internBase('Pair with Jira & Confluence engineers on production features with high PPO conversion.') },
  { id: 'int-12', title: 'Product Design Intern', company: 'Adobe', location: 'Noida', category: 'Design', stipend: '₹70,000/month', duration: '3 months', remote: false, skills: ['Figma', 'Prototyping', 'User Research', 'CSS'], requirements: reqs(['Figma', 'Prototyping', 'User Research']), url: 'https://www.adobe.com/careers.html', verified: true, posted: '4d ago', deadline: '2027-02-12', ...internBase('Design collaborative web workflows for Creative Cloud on the browser.') },
  { id: 'int-13', title: 'Fintech Backend Intern', company: 'Zerodha', location: 'Bengaluru', category: 'Tech', stipend: '₹40,000/month', duration: '6 months', remote: true, skills: ['Node.js', 'SQL', 'Linux', 'Git'], requirements: reqs(['Node.js', 'SQL', 'Linux']), url: 'https://zerodha.com/careers/', verified: true, posted: '2d ago', deadline: '2027-01-31', ...internBase('Contribute to open-source tools and internal brokerage data pipelines.') },
  { id: 'int-14', title: 'Flipkart Runway Intern', company: 'Flipkart', location: 'Bengaluru', category: 'Tech', stipend: '₹80,000/month', duration: '2 months', remote: false, skills: ['Data Structures', 'Java', 'SQL', 'System Design'], requirements: reqs(['Data Structures', 'Java', 'SQL']), url: 'https://www.flipkartcareers.com/', verified: true, posted: '5d ago', deadline: '2027-02-18', ...internBase('Fast-track internship program for high-potential engineering students.') },
  { id: 'int-15', title: 'ML & Demand Forecasting Intern', company: 'Swiggy', location: 'Bengaluru', category: 'Data', stipend: '₹45,000/month', duration: '4 months', remote: true, skills: ['Python', 'Machine Learning', 'Statistics', 'SQL'], requirements: reqs(['Python', 'Machine Learning', 'Statistics']), url: 'https://careers.swiggy.com/', verified: true, posted: '3d ago', deadline: '2027-02-02', ...internBase('Improve delivery ETA models and run offline backtests on order data.') },
  { id: 'int-16', title: 'Product Growth Intern', company: 'Freshworks', location: 'Chennai', category: 'Product', stipend: '₹28,000/month', duration: '3 months', remote: true, skills: ['Product Thinking', 'Analytics', 'SQL', 'Communication'], requirements: reqs(['Product Thinking', 'Analytics', 'SQL']), url: 'https://www.freshworks.com/company/careers/', verified: true, posted: '6d ago', deadline: '2027-02-08', ...internBase('Run onboarding experiments and build product funnels across SaaS suites.') },
  { id: 'int-17', title: 'Software Engineering Intern', company: 'Stripe', location: 'Bengaluru', category: 'Tech', stipend: '₹1,25,000/month', duration: '3 months', remote: false, skills: ['TypeScript', 'Node.js', 'Data Structures', 'SQL'], requirements: reqs(['TypeScript', 'Node.js', 'Data Structures']), url: 'https://stripe.com/jobs', verified: true, posted: '1d ago', deadline: '2027-02-15', ...internBase('Ship API & billing features alongside Stripe India platform engineers.') },
  { id: 'int-18', title: 'Campus Cloud Intern', company: 'MongoDB', location: 'Gurugram', category: 'Tech', stipend: '₹90,000/month', duration: '3 months', remote: true, skills: ['MongoDB', 'React', 'Node.js', 'JavaScript'], requirements: reqs(['MongoDB', 'React', 'Node.js']), url: 'https://www.mongodb.com/company/careers/students', verified: true, posted: '2d ago', deadline: '2027-02-18', ...internBase('Build real features for Atlas developer tooling with a high PPO rate.') },
  { id: 'int-19', title: 'Summer Engineering Analyst', company: 'Goldman Sachs', location: 'Bengaluru', category: 'Tech', stipend: '₹1,00,000/month', duration: '2 months', remote: false, skills: ['Java', 'Python', 'Data Structures', 'SQL'], requirements: reqs(['Java', 'Data Structures', 'SQL']), url: 'https://www.goldmansachs.com/careers/students', verified: true, posted: '3d ago', deadline: '2027-02-20', ...internBase('10-week flagship summer internship across global banking technology teams.') },
  { id: 'int-20', title: 'UberSTAR Software Intern', company: 'Uber', location: 'Hyderabad', category: 'Tech', stipend: '₹1,10,000/month', duration: '3 months', remote: false, skills: ['Java', 'Data Structures', 'Git', 'SQL'], requirements: reqs(['Java', 'Data Structures', 'SQL']), url: 'https://www.uber.com/in/en/careers/teams/university/', verified: true, posted: '2d ago', deadline: '2027-02-25', ...internBase('Work on high-throughput backend or mobile mobility services.') },
  { id: 'int-21', title: 'Product & Frontend Intern', company: 'Groww', location: 'Bengaluru', category: 'Tech', stipend: '₹50,000/month', duration: '6 months', remote: false, skills: ['React', 'JavaScript', 'CSS', 'TypeScript'], requirements: reqs(['React', 'JavaScript', 'CSS']), url: 'https://groww.in/careers', verified: true, posted: '1d ago', deadline: '2027-02-14', ...internBase('Build clean investing dashboards used by 10M+ Indian retail investors.') },
  { id: 'int-22', title: 'Cloud Infrastructure Intern', company: 'BrowserStack', location: 'Mumbai', category: 'Tech', stipend: '₹45,000/month', duration: '6 months', remote: true, skills: ['Docker', 'Linux', 'Node.js', 'Git'], requirements: reqs(['Docker', 'Linux', 'Node.js']), url: 'https://www.browserstack.com/careers', verified: true, posted: '3d ago', deadline: '2027-02-22', ...internBase('Automate real-device cloud orchestration and observability pipelines.') },
];

const CO = (id, name, domain, color, industry, hq, size, careersUrl, about, techStack, avgCTC, avgStipend, greenhouseBoard = '', campusHiring = true) => ({
  id, name, domain, color, industry, hq, size, careersUrl, about, techStack, avgCTC, avgStipend, greenhouseBoard, campusHiring,
});

export const COMPANIES = [
  // Live Greenhouse ATS Connected Companies
  CO('co-stripe', 'Stripe', 'stripe.com', '#635BFF', 'Fintech', 'Bengaluru', '8,000+', 'https://stripe.com/jobs', 'Financial infrastructure platform for the internet — APIs for payments, billing, and global treasury.', ['TypeScript', 'Node.js', 'SQL', 'System Design', 'Security'], '₹28–45 LPA', '₹1.25L/mo', 'stripe'),
  CO('co-mongodb', 'MongoDB', 'mongodb.com', '#00A35C', 'DevTools & SaaS', 'Gurugram', '5,000+', 'https://www.mongodb.com/company/careers', 'The developer data platform behind modern MERN apps, Atlas Cloud, and Vector Search.', ['MongoDB', 'Node.js', 'React', 'TypeScript', 'Docker'], '₹20–34 LPA', '₹90k/mo', 'mongodb'),
  CO('co-cloudflare', 'Cloudflare', 'cloudflare.com', '#F38020', 'Cloud & Security', 'Bengaluru', '4,000+', 'https://www.cloudflare.com/careers/', 'Global connectivity cloud powering edge compute, DNS, zero-trust security, and DDoS defense.', ['Linux', 'C++', 'Security', 'Docker', 'JavaScript'], '₹22–36 LPA', '₹85k/mo', 'cloudflare'),
  CO('co-databricks', 'Databricks', 'databricks.com', '#FF3621', 'AI & Data', 'Bengaluru', '7,000+', 'https://www.databricks.com/company/careers', 'Data intelligence and lakehouse platform unifying analytics, Spark, and enterprise AI.', ['Python', 'SQL', 'Machine Learning', 'AWS', 'System Design'], '₹26–42 LPA', '₹1.1L/mo', 'databricks'),
  CO('co-figma', 'Figma', 'figma.com', '#A259FF', 'Design & DevTools', 'Remote (India)', '1,500+', 'https://www.figma.com/careers/', 'Collaborative browser-based interface design and prototyping platform.', ['TypeScript', 'React', 'CSS', 'Figma', 'C++'], '₹24–38 LPA', '₹95k/mo', 'figma'),
  CO('co-gitlab', 'GitLab', 'gitlab.com', '#FC6D26', 'DevTools & SaaS', 'Remote (India)', '2,200+', 'https://about.gitlab.com/jobs/', 'All-remote DevSecOps platform unifying Git repositories, CI/CD pipelines, and security.', ['Git', 'CI/CD', 'Docker', 'SQL', 'Testing'], '₹18–30 LPA', '₹70k/mo', 'gitlab'),
  CO('co-vercel', 'Vercel', 'vercel.com', '#111827', 'DevTools & SaaS', 'Remote (India)', '600+', 'https://vercel.com/careers', 'Frontend cloud and creators of Next.js, enabling instant previews and edge delivery.', ['React', 'TypeScript', 'JavaScript', 'CSS', 'Node.js'], '₹24–38 LPA', '₹80k/mo', 'vercel'),
  CO('co-twilio', 'Twilio', 'twilio.com', '#F22F46', 'DevTools & SaaS', 'Bengaluru', '5,500+', 'https://www.twilio.com/en-us/company/jobs', 'Customer engagement and programmable communications APIs for messaging, voice, and auth.', ['Java', 'Node.js', 'AWS', 'SQL', 'System Design'], '₹20–32 LPA', '₹75k/mo', 'twilio'),
  CO('co-coinbase', 'Coinbase', 'coinbase.com', '#0052FF', 'Fintech', 'Remote (India)', '3,500+', 'https://www.coinbase.com/careers', 'Global crypto exchange and on-chain developer platform with strong India engineering hubs.', ['TypeScript', 'React', 'Node.js', 'Security', 'System Design'], '₹26–42 LPA', '₹1.0L/mo', 'coinbase'),
  CO('co-airbnb', 'Airbnb', 'airbnb.com', '#FF5A5F', 'Consumer Tech', 'Bengaluru', '7,000+', 'https://careers.airbnb.com/', 'Global hospitality marketplace renowned for design craft and scalable web architecture.', ['React', 'TypeScript', 'Java', 'GraphQL', 'System Design'], '₹28–44 LPA', '₹1.1L/mo', 'airbnb'),
  CO('co-groww', 'Groww', 'groww.in', '#00D09C', 'Fintech', 'Bengaluru', '2,000+', 'https://groww.in/careers', 'India’s fastest-growing retail investing and mutual funds platform.', ['React', 'JavaScript', 'Java', 'SQL', 'System Design'], '₹16–26 LPA', '₹50k/mo', 'groww'),

  // Top Global & Indian Campus Recruiters
  CO('co-google', 'Google', 'google.com', '#4285F4', 'Big Tech', 'Bengaluru & Hyderabad', '180,000+', 'https://www.google.com/about/careers/applications/', 'Search, Android, Cloud, DeepMind, and Workspace — flagship STEP and SWE campus recruiter.', ['Data Structures', 'JavaScript', 'Python', 'React', 'System Design'], '₹24–36 LPA', '₹1.2L/mo'),
  CO('co-microsoft', 'Microsoft', 'microsoft.com', '#00A4EF', 'Big Tech', 'Hyderabad & Bengaluru', '220,000+', 'https://careers.microsoft.com/', 'Azure Cloud, GitHub, VS Code, Copilot, and Windows engineering centers across India.', ['TypeScript', 'React', 'Node.js', 'SQL', 'System Design'], '₹20–32 LPA', '₹1.25L/mo'),
  CO('co-amazon', 'Amazon', 'amazon.com', '#FF9900', 'Big Tech', 'Bengaluru & Hyderabad', '1,500,000+', 'https://www.amazon.jobs/', 'Global e-commerce and AWS cloud computing giant hiring thousands of SDE interns & freshers.', ['Java', 'Data Structures', 'SQL', 'AWS', 'System Design'], '₹18–28 LPA', '₹1.1L/mo'),
  CO('co-meta', 'Meta', 'meta.com', '#0668E1', 'Big Tech', 'Remote (India)', '70,000+', 'https://www.metacareers.com/', 'Creators of React, PyTorch, and GraphQL powering Instagram, WhatsApp, and Llama AI.', ['React', 'JavaScript', 'GraphQL', 'Python', 'Testing'], '₹26–40 LPA', '₹1.2L/mo'),
  CO('co-flipkart', 'Flipkart', 'flipkart.com', '#2874F0', 'Consumer Tech', 'Bengaluru', '22,000+', 'https://www.flipkartcareers.com/', 'India’s leading e-commerce marketplace running Flipkart GRiD and Runway student tracks.', ['Java', 'React', 'SQL', 'Data Structures', 'System Design'], '₹16–28 LPA', '₹80k/mo'),
  CO('co-razorpay', 'Razorpay', 'razorpay.com', '#3395FF', 'Fintech', 'Bengaluru', '3,500+', 'https://razorpay.com/jobs/', 'Full-stack payments, banking, and checkout infrastructure trusted by Indian startups.', ['React', 'TypeScript', 'Node.js', 'SQL', 'System Design'], '₹16–26 LPA', '₹45k/mo'),
  CO('co-zerodha', 'Zerodha', 'zerodha.com', '#387ED1', 'Fintech', 'Bengaluru', '1,200+', 'https://zerodha.com/careers/', 'Bootstrapped fintech powerhouse known for lean engineering, open source, and reliability.', ['Node.js', 'SQL', 'Linux', 'Git', 'System Design'], '₹18–28 LPA', '₹40k/mo'),
  CO('co-atlassian', 'Atlassian', 'atlassian.com', '#0052CC', 'DevTools & SaaS', 'Bengaluru', '12,000+', 'https://www.atlassian.com/company/careers', 'Makers of Jira, Confluence, Trello, and Bitbucket with a high-PPO campus intern program.', ['TypeScript', 'React', 'Java', 'GraphQL', 'Testing'], '₹24–38 LPA', '₹1.1L/mo'),
  CO('co-postman', 'Postman', 'postman.com', '#FF6C37', 'DevTools & SaaS', 'Bengaluru', '1,400+', 'https://www.postman.com/company/careers/', 'API platform used by 35M+ developers worldwide with active Student Expert programs.', ['JavaScript', 'Node.js', 'Express', 'Testing', 'Security'], '₹16–26 LPA', '₹55k/mo'),
  CO('co-phonepe', 'PhonePe', 'phonepe.com', '#5F259F', 'Fintech', 'Bengaluru & Pune', '5,000+', 'https://www.phonepe.com/careers/', 'India’s largest UPI payments and financial services super-app processing billions of transactions.', ['Java', 'Data Structures', 'SQL', 'MongoDB', 'System Design'], '₹18–28 LPA', '₹60k/mo'),
  CO('co-cred', 'CRED', 'cred.club', '#18181B', 'Fintech', 'Bengaluru', '1,200+', 'https://careers.cred.club/', 'High-craft members-only fintech & design leader famous for tactile UI engineering.', ['Figma', 'React', 'Prototyping', 'Java', 'SQL'], '₹18–30 LPA', '₹50k/mo'),
  CO('co-swiggy', 'Swiggy', 'swiggy.com', '#FC8019', 'Consumer Tech', 'Bengaluru', '6,000+', 'https://careers.swiggy.com/', 'Food delivery and Instamart quick-commerce driven by real-time ML routing models.', ['Python', 'Machine Learning', 'SQL', 'Java', 'Statistics'], '₹16–26 LPA', '₹45k/mo'),
  CO('co-zomato', 'Zomato', 'zomato.com', '#E23744', 'Consumer Tech', 'Gurugram', '5,500+', 'https://www.zomato.com/careers', 'Consumer food-tech & Blinkit commerce platform with strong design and analytics teams.', ['SQL', 'Figma', 'Python', 'Analytics', 'React'], '₹14–24 LPA', '₹35k/mo'),
  CO('co-nvidia', 'NVIDIA', 'nvidia.com', '#76B900', 'AI & Semiconductors', 'Pune & Bengaluru', '30,000+', 'https://www.nvidia.com/en-in/about-nvidia/careers/', 'Accelerated computing, CUDA, and AI hardware/systems pioneer with huge Pune R&D labs.', ['C++', 'Linux', 'Python', 'Docker', 'Machine Learning'], '₹22–34 LPA', '₹80k/mo'),
  CO('co-adobe', 'Adobe', 'adobe.com', '#FF0000', 'Design & DevTools', 'Noida & Bengaluru', '30,000+', 'https://www.adobe.com/careers.html', 'Creative Cloud, Firefly AI, and Document Cloud engineering centers across Noida and Bengaluru.', ['Figma', 'React', 'C++', 'Python', 'Machine Learning'], '₹20–32 LPA', '₹1.0L/mo'),
  CO('co-uber', 'Uber', 'uber.com', '#111827', 'Consumer Tech', 'Hyderabad & Bengaluru', '30,000+', 'https://www.uber.com/in/en/careers/', 'Global mobility and delivery platform hiring top campus engineers through UberSTAR & HackTag.', ['Java', 'Data Structures', 'System Design', 'SQL', 'Git'], '₹24–38 LPA', '₹1.1L/mo'),
  CO('co-goldman', 'Goldman Sachs', 'goldmansachs.com', '#7399C6', 'Banking & Quant', 'Bengaluru & Hyderabad', '45,000+', 'https://www.goldmansachs.com/careers', 'Global investment bank with one of India’s biggest campus engineering analyst intakes.', ['Java', 'Python', 'SQL', 'Data Structures', 'Security'], '₹20–30 LPA', '₹1.0L/mo'),
  CO('co-intel', 'Intel', 'intel.com', '#0071C5', 'AI & Semiconductors', 'Bengaluru', '120,000+', 'https://jobs.intel.com/', 'Semiconductor, validation, and systems software giant with a deep 6-month student intern pipeline.', ['C++', 'Linux', 'Data Structures', 'Python', 'Git'], '₹14–22 LPA', '₹50k/mo'),
  CO('co-browserstack', 'BrowserStack', 'browserstack.com', '#F97316', 'DevTools & SaaS', 'Mumbai', '1,300+', 'https://www.browserstack.com/careers', 'Mumbai-born global testing cloud trusted by Microsoft, Twitter, and Amazon engineers.', ['React', 'Node.js', 'Docker', 'Testing', 'Linux'], '₹14–24 LPA', '₹45k/mo'),
  CO('co-freshworks', 'Freshworks', 'freshworks.com', '#17A34A', 'DevTools & SaaS', 'Chennai', '5,000+', 'https://www.freshworks.com/company/careers/', 'SaaS leader built from Chennai serving 65,000+ global businesses with CRM & ITSM tools.', ['React', 'TypeScript', 'Node.js', 'SQL', 'Product Thinking'], '₹10–18 LPA', '₹30k/mo'),
  CO('co-meesho', 'Meesho', 'meesho.com', '#F43397', 'Consumer Tech', 'Bengaluru', '2,200+', 'https://www.meesho.io/jobs', 'Value e-commerce leader hiring strongly for Data Science, Product, and Backend roles.', ['Python', 'SQL', 'Machine Learning', 'Java', 'Analytics'], '₹16–24 LPA', '₹50k/mo'),
  CO('co-juspay', 'Juspay', 'juspay.in', '#0EA5E9', 'Fintech', 'Bengaluru', '1,200+', 'https://juspay.in/careers', 'High-throughput payments orchestration engine known for deep functional & SRE hiring challenges.', ['Linux', 'Kubernetes', 'AWS', 'CI/CD', 'Data Structures'], '₹14–24 LPA', '₹40k/mo'),
  CO('co-sarvam', 'Sarvam AI', 'sarvam.ai', '#7C3AED', 'AI & Data', 'Bengaluru', '150+', 'https://www.sarvam.ai/careers', 'Full-stack sovereign Indian AI startup building voice agents and Indic language models.', ['Python', 'Machine Learning', 'Docker', 'Statistics', 'Git'], '₹18–32 LPA', '₹60k/mo'),
  CO('co-cloudcounselage', 'Cloud Counselage', 'cloudcounselage.com', '#0D9488', 'EdTech & Consulting', 'Mumbai', '250+', 'https://cloudcounselage.com/', 'Industry-academia career accelerator running global MERN internships and placement clinics.', ['React', 'Node.js', 'MongoDB', 'Express', 'JavaScript'], '₹6–10 LPA', '₹15k/mo'),
  CO('co-tcs', 'TCS', 'tcs.com', '#0F4C81', 'IT Services', 'Mumbai & Chennai', '600,000+', 'https://www.tcs.com/careers', 'India’s largest IT & digital engineering enterprise offering NQT, Digital, Prime, and iON tracks.', ['Java', 'SQL', 'Docker', 'Kubernetes', 'Communication'], '₹7–12 LPA', '₹40k/mo'),
  CO('co-infosys', 'Infosys', 'infosys.com', '#007CC3', 'IT Services', 'Pune & Bengaluru', '315,000+', 'https://www.infosys.com/careers/', 'Global consulting and cloud engineering leader with HackWithInfy Specialist Programmer roles.', ['AWS', 'Linux', 'Docker', 'Java', 'SQL'], '₹8–14 LPA', '₹25k/mo'),
  CO('co-paytm', 'Paytm', 'paytm.com', '#00BAF2', 'Fintech', 'Noida', '10,000+', 'https://paytm.com/careers', 'Digital payments, merchant soundbox, and financial products pioneer across India.', ['Product Thinking', 'Analytics', 'Java', 'SQL', 'React'], '₹12–20 LPA', '₹30k/mo'),
  CO('co-nykaa', 'Nykaa', 'nykaa.com', '#FC2779', 'Consumer Tech', 'Mumbai', '3,000+', 'https://www.nykaa.com/careers', 'Beauty and lifestyle e-commerce platform hiring for engineering, growth, and analytics.', ['SEO', 'Analytics', 'React', 'Node.js', 'SQL'], '₹9–15 LPA', '₹25k/mo'),
  CO('co-musigma', 'Mu Sigma', 'mu-sigma.com', '#DC2626', 'AI & Data', 'Bengaluru', '3,500+', 'https://www.mu-sigma.com/careers', 'Decision sciences and enterprise analytics firm training freshers in real-world problem solving.', ['Python', 'SQL', 'Statistics', 'Machine Learning', 'Excel'], '₹7–11 LPA', '₹25k/mo'),
];

export const HACKATHONS = [
  { id: 'hack-1', title: 'MeetAndHack 2026', organizer: 'Unstop', dates: 'Dec 15 – Jan 31, 2027', status: 'Ongoing', prize: '₹5,00,000', url: 'https://unstop.com/hackathons', mode: 'Online', start: '2026-12-15', end: '2027-01-31' },
  { id: 'hack-2', title: 'AWS Winter League 2026', organizer: 'AWS', dates: 'Dec 20 – Jan 20, 2027', status: 'Ongoing', prize: '$10,000 credits', url: 'https://aws.amazon.com/events/', mode: 'Online', start: '2026-12-20', end: '2027-01-20' },
  { id: 'hack-3', title: 'AI Red Teaming Challenge', organizer: 'Starlight Arena', dates: 'Jan 10 – Jan 24, 2027', status: 'Upcoming', prize: '₹2,00,000', url: 'https://devpost.com/hackathons', mode: 'Hybrid', start: '2027-01-10', end: '2027-01-24' },
  { id: 'hack-4', title: 'Smart India Hackathon 2027', organizer: 'Government of India', dates: 'Feb 5 – Feb 7, 2027', status: 'Upcoming', prize: '₹1,00,000 per team', url: 'https://www.sih.gov.in/', mode: 'Offline', start: '2027-02-05', end: '2027-02-07' },
  { id: 'hack-5', title: 'Hack the Campus', organizer: 'MLH', dates: 'Nov 6 – Nov 8, 2026', status: 'Past', prize: 'Swag + mentorship', url: 'https://mlh.io/seasons/2027/events', mode: 'Online', start: '2026-11-06', end: '2026-11-08' },
  { id: 'hack-6', title: 'Open Source Sprint', organizer: 'GitHub', dates: 'Oct 1 – Oct 31, 2026', status: 'Past', prize: 'Hacktoberfest tee', url: 'https://hacktoberfest.com/', mode: 'Online', start: '2026-10-01', end: '2026-10-31' },
  { id: 'hack-7', title: 'ETHIndia Builders Fellowship', organizer: 'Devfolio', dates: 'Jan 18 – Feb 28, 2027', status: 'Upcoming', prize: '$25,000 grants', url: 'https://devfolio.co/', mode: 'Online', start: '2027-01-18', end: '2027-02-28' },
  { id: 'hack-8', title: 'Flipkart GRiD 8.0', organizer: 'Flipkart', dates: 'Jan 25 – Feb 20, 2027', status: 'Upcoming', prize: '₹3,50,000 + PPO', url: 'https://unstop.com/', mode: 'Hybrid', start: '2027-01-25', end: '2027-02-20' },
  { id: 'hack-9', title: 'Google Solution Challenge India', organizer: 'Google Developers', dates: 'Jan 5 – Mar 15, 2027', status: 'Upcoming', prize: '₹4,00,000 + Cloud credits', url: 'https://developers.google.com/community', mode: 'Online', start: '2027-01-05', end: '2027-03-15' },
  { id: 'hack-10', title: 'FOSS Hack 2027', organizer: 'FOSS United', dates: 'Feb 20 – Feb 22, 2027', status: 'Upcoming', prize: '₹10,00,000 pool', url: 'https://fossunited.org/fosshack', mode: 'Hybrid', start: '2027-02-20', end: '2027-02-22' },
];

const C = (id, title, provider, category, level, skills, url, hours) => {
  const base = COURSE_CONTENT[id] ?? {};
  const ext = COURSE_PLAYLISTS[id] ?? {};
  return {
    id, title, provider, category, level, skills, url, hours,
    ...base,
    videos: ext.videos ?? (base.videoId ? [{ id: base.videoId, title, channel: base.videoAuthor || provider, duration: `${hours}h`, focus: 'Full Course' }] : []),
    lessons: [...(base.lessons ?? []), ...(ext.extraLessons ?? [])],
    resources: ext.resources ?? [{ title: `${provider} Official Docs`, url, type: 'Official Docs' }],
  };
};

export const COURSES = [
  C('course-1', 'Complete React: From Beginner to Pro', 'React.dev', 'Web Dev', 'Beginner', ['React', 'JavaScript'], 'https://react.dev/learn', 20),
  C('course-2', 'JavaScript Fundamentals', 'MDN Web Docs', 'Programming', 'Beginner', ['JavaScript'], 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting', 15),
  C('course-3', 'HTML & CSS Foundations', 'freeCodeCamp', 'Web Dev', 'Beginner', ['HTML', 'CSS'], 'https://www.freecodecamp.org/learn/2022/responsive-web-design/', 25),
  C('course-4', 'Node.js and Express Basics', 'Node.js Learn', 'Web Dev', 'Intermediate', ['Node.js', 'Express'], 'https://nodejs.org/en/learn', 12),
  C('course-5', 'MongoDB University: Intro to MongoDB', 'MongoDB', 'Data Science', 'Beginner', ['MongoDB', 'SQL'], 'https://learn.mongodb.com/', 8),
  C('course-6', 'Data Structures & Algorithms in C++', 'GeeksforGeeks', 'Programming', 'Intermediate', ['Data Structures', 'C++'], 'https://www.geeksforgeeks.org/learn-data-structures-and-algorithms-dsa-tutorial/', 40),
  C('course-7', 'System Design Primer', 'GitHub', 'System Design', 'Advanced', ['System Design'], 'https://github.com/donnemartin/system-design-primer', 30),
  C('course-8', 'Python for Everybody', 'University of Michigan', 'Programming', 'Beginner', ['Python'], 'https://www.py4e.com/', 30),
  C('course-9', 'SQL Tutorial', 'SQLBolt', 'Data Science', 'Beginner', ['SQL'], 'https://sqlbolt.com/', 6),
  C('course-10', 'Machine Learning Crash Course', 'Google', 'Data Science', 'Intermediate', ['Machine Learning', 'Statistics', 'Python'], 'https://developers.google.com/machine-learning/crash-course', 15),
  C('course-11', 'Git and GitHub for Beginners', 'GitHub Skills', 'Programming', 'Beginner', ['Git'], 'https://skills.github.com/', 4),
  C('course-12', 'AWS Cloud Practitioner Essentials', 'AWS Skill Builder', 'Cloud', 'Beginner', ['AWS', 'Linux'], 'https://explore.skillbuilder.aws/', 6),
  C('course-13', 'Docker for Developers', 'Docker', 'Cloud', 'Intermediate', ['Docker', 'CI/CD'], 'https://docs.docker.com/get-started/', 5),
  C('course-14', 'TypeScript Handbook', 'TypeScript', 'Web Dev', 'Intermediate', ['TypeScript'], 'https://www.typescriptlang.org/docs/handbook/intro.html', 10),
  C('course-15', 'Figma Design Basics', 'Figma', 'Web Dev', 'Beginner', ['Figma', 'Prototyping'], 'https://help.figma.com/hc/en-us/articles/360040328273', 4),
  C('course-16', 'Testing JavaScript with Jest', 'Jest', 'Programming', 'Intermediate', ['Testing'], 'https://jestjs.io/docs/getting-started', 4),
  C('course-17', 'Web Security Basics', 'MDN Web Docs', 'Web Dev', 'Intermediate', ['Security'], 'https://developer.mozilla.org/en-US/docs/Web/Security', 5),
  C('course-18', 'Next.js App Router Mastery', 'Vercel Learn', 'Web Dev', 'Intermediate', ['React', 'TypeScript'], 'https://nextjs.org/learn', 10),
  C('course-19', 'REST API Security & OWASP', 'OWASP Foundation', 'System Design', 'Intermediate', ['Security', 'Express', 'Node.js'], 'https://owasp.org/www-project-api-security/', 8),
  C('course-20', 'MongoDB Aggregation Pipelines', 'MongoDB University', 'Data Science', 'Intermediate', ['MongoDB', 'Analytics'], 'https://learn.mongodb.com/', 9),
  C('course-21', 'Kubernetes Basics for Builders', 'Kubernetes.io', 'Cloud', 'Advanced', ['Kubernetes', 'Docker', 'CI/CD'], 'https://kubernetes.io/docs/tutorials/kubernetes-basics/', 14),
  C('course-22', 'GraphQL API Design', 'Apollo Odyssey', 'Web Dev', 'Intermediate', ['GraphQL', 'Node.js', 'TypeScript'], 'https://www.apollographql.com/tutorials/', 7),
  C('course-23', 'Data Structures in Java', 'Princeton Coursera', 'Programming', 'Intermediate', ['Java', 'Data Structures'], 'https://algs4.cs.princeton.edu/', 32),
  C('course-24', 'Product Metrics & Experimentation', 'Amplitude Academy', 'System Design', 'Beginner', ['Product Thinking', 'Analytics', 'Statistics'], 'https://academy.amplitude.com/', 6),
];

export const EVENTS = [
  { id: 'evt-1', title: 'Build with AWS', type: 'Webinar', date: '2026-12-22', host: 'AWS Student Community', url: 'https://aws.amazon.com/events/' },
  { id: 'evt-2', title: 'Product Design Workshop', type: 'Workshop', date: '2026-12-28', host: 'Design Guild', url: 'https://www.meetup.com/' },
  { id: 'evt-3', title: 'AI for Developers', type: 'Webinar', date: '2026-12-30', host: 'Google Developer Groups', url: 'https://gdg.community.dev/' },
  { id: 'evt-4', title: 'Open Source India Conference', type: 'Conference', date: '2027-01-14', host: 'FOSS United', url: 'https://fossunited.org/' },
  { id: 'evt-5', title: 'Resume & Portfolio Clinic', type: 'Workshop', date: '2027-01-18', host: 'Cloud Counselage', url: 'https://cloudcounselage.com/' },
  { id: 'evt-6', title: 'Cloud Native Meetup', type: 'Conference', date: '2027-02-02', host: 'CNCF Mumbai', url: 'https://community.cncf.io/' },
  { id: 'evt-7', title: 'MERN Production Architecture Jam', type: 'Workshop', date: '2026-12-26', host: 'CareerUp Builders Club', url: 'https://nodejs.org/en/learn' },
  { id: 'evt-8', title: 'Campus Mock Interview Blitz', type: 'Workshop', date: '2027-01-04', host: 'SRTCE Placement Cell', url: 'https://www.meetup.com/' },
  { id: 'evt-9', title: 'Postman API Day – Bengaluru', type: 'Conference', date: '2027-01-09', host: 'Postman Student Programs', url: 'https://www.postman.com/events/' },
  { id: 'evt-10', title: 'Demystifying System Design for Interns', type: 'Webinar', date: '2027-01-21', host: 'Zerodha Alumni Circle', url: 'https://github.com/donnemartin/system-design-primer' },
  { id: 'evt-11', title: 'LLM Agents & Eval Engineering', type: 'Webinar', date: '2027-01-27', host: 'Sarvam AI Community', url: 'https://gdg.community.dev/' },
  { id: 'evt-12', title: 'Student Demo Day – Winter Cohort', type: 'Conference', date: '2027-02-08', host: 'CareerUp Launchpad', url: 'https://fossunited.org/' },
];

export const ROLES = [
  { name: 'Full Stack Intern', skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'MongoDB', 'Git'] },
  { name: 'Frontend Developer', skills: ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript', 'Testing'] },
  { name: 'Backend Developer', skills: ['Node.js', 'Express', 'MongoDB', 'SQL', 'Security', 'Git'] },
  { name: 'Data Analyst', skills: ['SQL', 'Python', 'Excel', 'Statistics'] },
  { name: 'Machine Learning Engineer', skills: ['Python', 'Machine Learning', 'Statistics', 'SQL', 'Git'] },
  { name: 'Cloud Engineer', skills: ['AWS', 'Linux', 'Docker', 'CI/CD', 'Git'] },
  { name: 'UI/UX Designer', skills: ['Figma', 'Prototyping', 'User Research', 'CSS'] },
  { name: 'AI / ML Intern', skills: ['Python', 'Machine Learning', 'Statistics', 'SQL', 'Docker', 'Git'] },
  { name: 'DevOps & SRE', skills: ['Linux', 'Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Security'] },
];

const step = (title, skill, courseId) => ({ title, skill, courseId });

export const ROADMAPS = [
  { role: 'Full Stack Intern', steps: [step('Learn HTML & CSS', 'HTML', 'course-3'), step('Master JavaScript', 'JavaScript', 'course-2'), step('Build UIs with React', 'React', 'course-1'), step('Create APIs with Node & Express', 'Node.js', 'course-4'), step('Store data in MongoDB', 'MongoDB', 'course-5'), step('Version control with Git', 'Git', 'course-11')] },
  { role: 'Frontend Developer', steps: [step('Learn HTML & CSS', 'HTML', 'course-3'), step('Master JavaScript', 'JavaScript', 'course-2'), step('Build UIs with React', 'React', 'course-1'), step('Add TypeScript', 'TypeScript', 'course-14'), step('Test your components', 'Testing', 'course-16'), step('Design in Figma', 'Figma', 'course-15')] },
  { role: 'Backend Developer', steps: [step('JavaScript essentials', 'JavaScript', 'course-2'), step('Node.js and Express', 'Node.js', 'course-4'), step('Learn SQL', 'SQL', 'course-9'), step('MongoDB', 'MongoDB', 'course-5'), step('Web security basics', 'Security', 'course-17'), step('Git & GitHub', 'Git', 'course-11')] },
  { role: 'Data Analyst', steps: [step('Python basics', 'Python', 'course-8'), step('SQL queries', 'SQL', 'course-9'), step('Statistics refresher', 'Statistics', 'course-10'), step('Dashboards & Excel', 'Excel')] },
  { role: 'Machine Learning Engineer', steps: [step('Python basics', 'Python', 'course-8'), step('Statistics', 'Statistics', 'course-10'), step('Machine Learning crash course', 'Machine Learning', 'course-10'), step('SQL for data', 'SQL', 'course-9'), step('Git & GitHub', 'Git', 'course-11')] },
  { role: 'Cloud Engineer', steps: [step('Linux & AWS essentials', 'AWS', 'course-12'), step('Containers with Docker', 'Docker', 'course-13'), step('CI/CD pipelines', 'CI/CD', 'course-13'), step('Git & GitHub', 'Git', 'course-11')] },
  { role: 'UI/UX Designer', steps: [step('Figma basics', 'Figma', 'course-15'), step('Prototyping', 'Prototyping', 'course-15'), step('User research methods', 'User Research'), step('CSS for designers', 'CSS', 'course-3')] },
  { role: 'AI / ML Intern', steps: [step('Python programming', 'Python', 'course-8'), step('Statistics & probability', 'Statistics', 'course-10'), step('ML fundamentals', 'Machine Learning', 'course-10'), step('SQL for feature datasets', 'SQL', 'course-9'), step('Containerize model APIs', 'Docker', 'course-13'), step('Git & experiment tracking', 'Git', 'course-11')] },
  { role: 'DevOps & SRE', steps: [step('Linux command line & networking', 'Linux', 'course-12'), step('AWS core services', 'AWS', 'course-12'), step('Containers with Docker', 'Docker', 'course-13'), step('Kubernetes orchestration', 'Kubernetes', 'course-21'), step('CI/CD & automation', 'CI/CD', 'course-13'), step('API & infra security', 'Security', 'course-19')] },
];

export const INTERVIEW_QUESTIONS = {
  'Full Stack Intern': ['Explain the difference between props and state in React.', 'What is the event loop in Node.js?', 'How does a JWT work and where would you store it?', 'Describe REST vs GraphQL.', 'How do you model one-to-many data in MongoDB?', 'How would you prevent N+1 queries and optimise list rendering?'],
  'Frontend Developer': ['What causes a re-render in React?', 'Explain the CSS box model and flexbox vs grid.', 'How do you improve Core Web Vitals?', 'What is a closure in JavaScript?', 'When should you choose useMemo vs useCallback?'],
  'Backend Developer': ['How do you hash passwords securely?', 'What are database indexes and when do they hurt?', 'Explain middleware in Express.', 'How would you paginate a large collection?', 'How does idempotency work in payment APIs?'],
  'Data Analyst': ['Write a SQL query to find the second highest salary.', 'Explain mean, median and mode and when each is misleading.', 'What is a left join?', 'How do window functions differ from GROUP BY?', 'How would you diagnose a sudden 15% drop in daily signups?'],
  'Machine Learning Engineer': ['What is overfitting and how do you prevent it?', 'Explain precision vs recall.', 'How do you handle missing data?', 'What is gradient descent and learning rate scheduling?', 'How do you monitor model drift in production?'],
  'Cloud Engineer': ['What is the difference between a container and a VM?', 'Explain a basic CI/CD pipeline.', 'What is IAM?', 'How do VPC subnets and security groups protect workloads?', 'What is blue-green vs canary deployment?'],
  'UI/UX Designer': ['Walk through your design process.', 'How do you validate a design with users?', 'Explain accessibility basics (contrast, focus order).', 'How do you handle conflicting feedback between PM and engineering?', 'Critique an onboarding flow you recently used.'],
  'AI / ML Intern': ['What is the bias-variance tradeoff?', 'How does retrieval-augmented generation (RAG) reduce hallucinations?', 'Explain train/validation/test splits for time-series data.', 'When would you use F1 score instead of accuracy?', 'How do you serve a Python ML model behind a low-latency API?'],
  'DevOps & SRE': ['What is the difference between SLI, SLO, and SLA?', 'Explain how Kubernetes readiness and liveness probes work.', 'How do you debug a container stuck in CrashLoopBackOff?', 'What belongs in a blameless postmortem?', 'How do you manage secrets safely across environments?'],
  'GenAI & LLM Engineer': ['How do vector embeddings and hybrid search improve RAG accuracy?', 'Explain structured output (JSON Schema) vs free-form prompting.', 'How do you evaluate an LLM app for hallucination, latency, and cost?', 'What is prompt injection and how do you defend against it?', 'When should you fine-tune a model vs use context/RAG?'],
  'System Design & Behavioral (STAR)': ['Tell me about a time you debugged a critical production bug under a tight deadline (STAR).', 'Design a URL shortener or QR certificate verification service handling 10k req/sec.', 'Describe a technical disagreement with a teammate and how you resolved it.', 'How would you design a real-time notification and feed system for 1M students?', 'Tell me about a project where you had to learn a new stack quickly and deliver measurable impact.'],
  'Cybersecurity & AppSec': ['Explain OWASP Top 10: XSS, CSRF, and NoSQL Injection mitigations in MERN.', 'How do RS256 JWKS and HS256 JWS signatures differ?', 'Why should sensitive credentials never be stored in client-side localStorage without safeguards?', 'How do Helmet CSP headers and rate limiting protect public REST APIs?', 'How would you prevent privilege escalation (IDOR) in a multi-tenant student portal?'],
};

const q = (text, options, answer) => ({ text, options, answer });

export const QUIZZES = [
  { skill: 'JavaScript', questions: [
    q('Which keyword declares a block-scoped variable that can be reassigned?', ['var', 'let', 'const', 'static'], 1),
    q('What does === check?', ['Value only', 'Type only', 'Value and type', 'Reference only'], 2),
    q('What is the output of typeof null?', ['null', 'undefined', 'object', 'number'], 2),
    q('Which method creates a new array from calling a function on every element?', ['forEach', 'map', 'reduce', 'push'], 1),
    q('What does async/await simplify?', ['Styling', 'Promise-based code', 'Type checking', 'Loops'], 1),
    q('Which value is falsy?', ['"0"', '[]', '0', '{}'], 2),
    q('What does JSON.parse do?', ['Converts object to string', 'Converts string to object', 'Sorts keys', 'Deletes keys'], 1),
    q('A closure is…', ['A loop', 'A function with access to its outer scope', 'A class', 'A module'], 1),
  ] },
  { skill: 'React', questions: [
    q('Which hook stores local component state?', ['useEffect', 'useState', 'useRef', 'useMemo'], 1),
    q('What must a list of elements have for stable rendering?', ['A class', 'A key', 'A ref', 'A style'], 1),
    q('Props are…', ['Mutable by the child', 'Read-only inputs', 'Global state', 'CSS rules'], 1),
    q('When does useEffect with [] run?', ['Every render', 'Once after first render', 'Never', 'Before render'], 1),
    q('Which tool shares state without prop drilling?', ['Context API', 'CSS modules', 'Fragments', 'Portals'], 0),
    q('JSX is compiled to…', ['HTML strings', 'JavaScript function calls', 'CSS', 'SQL'], 1),
    q('What does React.StrictMode help with?', ['Minifying', 'Highlighting potential problems', 'Routing', 'Styling'], 1),
    q('Which hook memoises an expensive calculation?', ['useMemo', 'useId', 'useState', 'useContext'], 0),
  ] },
  { skill: 'Python', questions: [
    q('Which is an immutable type?', ['list', 'dict', 'tuple', 'set'], 2),
    q('What does len([1,2,3]) return?', ['2', '3', '4', 'Error'], 1),
    q('Which keyword defines a function?', ['func', 'def', 'function', 'lambda only'], 1),
    q('What is a list comprehension?', ['A loop statement', 'A concise way to build lists', 'A class', 'A module'], 1),
    q('How do you start a comment?', ['//', '#', '/*', '--'], 1),
    q('What does range(3) produce?', ['1,2,3', '0,1,2', '0,1,2,3', '3'], 1),
    q('Which handles exceptions?', ['try/except', 'catch/throw', 'if/else', 'with only'], 0),
    q('What does pip do?', ['Compile code', 'Install packages', 'Format code', 'Run tests'], 1),
  ] },
  { skill: 'SQL', questions: [
    q('Which clause filters rows?', ['ORDER BY', 'GROUP BY', 'WHERE', 'LIMIT'], 2),
    q('Which join returns all rows from the left table?', ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'SELF JOIN'], 1),
    q('Which function counts rows?', ['SUM', 'COUNT', 'AVG', 'MAX'], 1),
    q('What does PRIMARY KEY guarantee?', ['Uniqueness and not null', 'Fast writes', 'Encryption', 'Sorting'], 0),
    q('Which clause groups rows for aggregation?', ['GROUP BY', 'WHERE', 'HAVING only', 'UNION'], 0),
    q('Which keyword removes duplicate rows in a SELECT?', ['UNIQUE', 'DISTINCT', 'DIFFERENT', 'ONLY'], 1),
    q('What does HAVING filter?', ['Rows before grouping', 'Groups after aggregation', 'Columns', 'Tables'], 1),
    q('Which statement changes existing rows?', ['INSERT', 'UPDATE', 'ALTER', 'SELECT'], 1),
  ] },
  { skill: 'HTML', questions: [
    q('Which tag defines the largest heading?', ['<h6>', '<head>', '<h1>', '<title>'], 2),
    q('Which attribute provides alternative text for an image?', ['title', 'alt', 'src', 'name'], 1),
    q('Which element is semantic for navigation links?', ['<div>', '<nav>', '<span>', '<section>'], 1),
    q('What does <!DOCTYPE html> declare?', ['A comment', 'The HTML5 document type', 'A script', 'A link'], 1),
    q('Which tag creates a hyperlink?', ['<a>', '<link>', '<href>', '<url>'], 0),
    q('Which input type hides typed characters?', ['text', 'password', 'hidden', 'secret'], 1),
    q('Which tag holds metadata?', ['<body>', '<head>', '<footer>', '<main>'], 1),
    q('Which attribute makes a field required?', ['must', 'required', 'needed', 'validate'], 1),
  ] },
  { skill: 'Node.js', questions: [
    q('Node.js runs JavaScript on…', ['The browser only', 'The server using V8', 'Java VM', 'PHP'], 1),
    q('Which module system uses require()?', ['ES modules', 'CommonJS', 'AMD', 'UMD'], 1),
    q('Which file lists project dependencies?', ['index.html', 'package.json', 'readme.md', 'tsconfig.json'], 1),
    q('Express is…', ['A database', 'A web framework', 'A test runner', 'A bundler'], 1),
    q('What is middleware in Express?', ['A database layer', 'Functions that run during the request cycle', 'A template', 'A CSS tool'], 1),
    q('Which status code means Unauthorized?', ['200', '401', '404', '500'], 1),
    q('Why use environment variables?', ['Speed', 'Keep secrets out of code', 'Styling', 'Routing'], 1),
    q('Which is non-blocking?', ['fs.readFileSync', 'fs.readFile with callback', 'while(true)', 'process.exit'], 1),
  ] },
  { skill: 'MongoDB', questions: [
    q('In MongoDB, data is stored as…', ['Rows in tables', 'BSON documents in collections', 'XML trees', 'CSV blobs'], 1),
    q('Which operator adds a value to an array only if it does not already exist?', ['$push', '$addToSet', '$set', '$append'], 1),
    q('What is the primary key field on every MongoDB document?', ['id', 'pk', '_id', 'key'], 2),
    q('Which Mongoose method returns plain JavaScript objects instead of full documents?', ['.plain()', '.lean()', '.raw()', '.json()'], 1),
    q('Which aggregation stage filters documents early in the pipeline?', ['$match', '$group', '$project', '$sort'], 0),
    q('Which operator removes a matching element from an array?', ['$popOnly', '$pull', '$slice', '$unset'], 1),
    q('Indexes in MongoDB primarily improve…', ['Query read performance', 'JSON formatting', 'Disk compression', 'Password hashing'], 0),
    q('Which stage joins documents from another collection?', ['$join', '$mergeCol', '$lookup', '$link'], 2),
  ] },
  { skill: 'TypeScript', questions: [
    q('What does TypeScript compile down to?', ['WebAssembly', 'Plain JavaScript', 'Java bytecode', 'Machine code'], 1),
    q('Which type is safer than any when the value shape is not yet known?', ['object', 'unknown', 'never', 'void'], 1),
    q('How do you mark an interface property as optional?', ['prop!: string', 'prop?: string', 'optional prop: string', 'prop*: string'], 1),
    q('What does Partial<T> do?', ['Deletes all keys', 'Makes all properties of T optional', 'Makes all properties readonly', 'Converts T to an array'], 1),
    q('Which keyword creates a type alias?', ['alias', 'typedef', 'type', 'shape'], 2),
    q('A union type string | number means…', ['Both at once', 'Either a string or a number', 'Neither', 'Only strings'], 1),
    q('What does Pick<T, "id"> produce?', ['T without id', 'An object type containing only id from T', 'An array of ids', 'A boolean'], 1),
    q('Which TS flag flags unused local variables?', ['strictNullChecks', 'noUnusedLocals', 'isolatedModules', 'skipLibCheck'], 1),
  ] },
  { skill: 'Data Structures', questions: [
    q('What is the average lookup time complexity of a Hash Map?', ['O(n)', 'O(log n)', 'O(1)', 'O(n log n)'], 2),
    q('Which data structure follows FIFO (First In, First Out)?', ['Stack', 'Queue', 'Heap', 'BST'], 1),
    q('Which traversal of a Binary Search Tree yields sorted values?', ['Preorder', 'Postorder', 'Inorder', 'Level order'], 2),
    q('What is the time complexity of Binary Search on a sorted array?', ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], 1),
    q('Which data structure is best suited for implementing Undo?', ['Queue', 'Stack', 'Graph', 'Trie'], 1),
    q('Dijkstra’s algorithm requires edge weights to be…', ['Prime numbers', 'Non-negative', 'Unique', 'Integers only'], 1),
    q('Which structure efficiently supports prefix autocomplete queries?', ['Linked List', 'Trie', 'Stack', 'Matrix'], 1),
    q('What is the worst-case time complexity of QuickSort?', ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], 2),
  ] },
  { skill: 'System Design', questions: [
    q('What is the primary purpose of a CDN (Content Delivery Network)?', ['Run SQL joins', 'Serve static/cached content closer to users', 'Hash passwords', 'Compile TypeScript'], 1),
    q('Which HTTP header enables edge caching with background refresh?', ['Authorization', 'Cache-Control: s-maxage + stale-while-revalidate', 'Content-Type', 'User-Agent'], 1),
    q('What does horizontal scaling mean?', ['Adding more RAM to one server', 'Adding more server instances behind a load balancer', 'Compressing images', 'Minifying CSS'], 1),
    q('In the CAP theorem, during a network Partition, a distributed system must choose between…', ['CPU and RAM', 'Consistency and Availability', 'SQL and NoSQL', 'HTTP and HTTPS'], 1),
    q('Which component protects an API from traffic spikes and abuse?', ['Rate Limiter', 'CSS Grid', 'LocalStorage', 'Source Map'], 0),
    q('Why is database indexing used on frequently queried columns?', ['Reduce disk space', 'Speed up read lookups at a small write cost', 'Encrypt rows', 'Disable foreign keys'], 1),
  ] },
  { skill: 'Docker & Kubernetes', questions: [
    q('How does a container differ from a Virtual Machine?', ['Containers share the host OS kernel', 'Containers require a separate guest OS', 'VMs cannot run Linux', 'Containers have no isolation'], 0),
    q('Which file defines the steps to build a Docker image?', ['package.json', 'Dockerfile', 'tsconfig.json', 'docker.env'], 1),
    q('What is the smallest deployable compute unit in Kubernetes?', ['Cluster', 'Pod', 'Namespace', 'Ingress'], 1),
    q('Which Kubernetes probe determines whether a container is ready to receive traffic?', ['Liveness probe', 'Readiness probe', 'Startup script', 'CronJob'], 1),
    q('What does `docker compose up` do?', ['Deletes all images', 'Starts multi-container services defined in compose.yaml', 'Publishes to npm', 'Formats code'], 1),
    q('Why should production Dockerfiles use multi-stage builds?', ['Increase image size', 'Keep final runtime images small and secure', 'Disable caching', 'Run tests in browser'], 1),
  ] },
  { skill: 'GenAI & LLM Engineering', questions: [
    q('What does RAG stand for in LLM applications?', ['Random Access Graph', 'Retrieval-Augmented Generation', 'Rapid API Gateway', 'Recursive Array Grouping'], 1),
    q('Why are vector embeddings used in semantic search?', ['Compress PNGs', 'Represent text meaning as numerical vectors for similarity search', 'Hash JWTs', 'Minify JSON'], 1),
    q('What is the main benefit of Structured Output (JSON Schema) with LLMs?', ['Guarantees valid, typed JSON responses for application code', 'Makes prompts longer', 'Disables API keys', 'Replaces databases'], 0),
    q('What is prompt injection?', ['A CSS animation', 'Untrusted user input attempting to override system instructions', 'A MongoDB index', 'A Docker layer'], 1),
    q('Lowering an LLM’s temperature closer to 0 makes outputs…', ['More random', 'More deterministic and focused', 'Slower to tokenize', 'Encrypted'], 1),
    q('How should you evaluate an LLM feature before shipping?', ['Guess once', 'Run automated eval sets measuring accuracy, latency, and hallucination rate', 'Skip testing', 'Disable logging'], 1),
  ] },
  { skill: 'Cybersecurity & AppSec', questions: [
    q('Why should passwords be hashed with bcrypt or Argon2 instead of plain SHA-256?', ['They are reversible', 'They are intentionally slow and salted to resist brute-force attacks', 'They are shorter', 'They work only in browsers'], 1),
    q('What does the Helmet middleware in Express primarily protect against?', ['Slow SQL queries', 'Common web vulnerabilities via secure HTTP response headers', 'Memory leaks', 'CSS overflow'], 1),
    q('How do you prevent NoSQL Injection in MongoDB/Express?', ['Concatenate raw strings', 'Validate & sanitize input types (e.g. Zod) and reject $ operators', 'Disable TLS', 'Use eval()'], 1),
    q('What is an IDOR (Insecure Direct Object Reference) vulnerability?', ['A broken CSS link', 'Accessing another user’s resource by changing an ID without ownership checks', 'A DNS timeout', 'A React key warning'], 1),
    q('Why should JWTs or certificates be cryptographically signed (HS256/RS256)?', ['To compress HTML', 'To guarantee tamper-proof integrity and verify the issuer', 'To speed up images', 'To bypass CORS'], 1),
    q('What is the safest way to handle API keys in a MERN repository?', ['Commit .env to GitHub', 'Store in server-side environment variables and never commit secrets', 'Hardcode in React components', 'Put in README.md'], 1),
  ] },
  { skill: 'Cloud & DevOps (CI/CD)', questions: [
    q('What does CI in CI/CD stand for?', ['Cloud Infrastructure', 'Continuous Integration', 'Container Isolation', 'Code Indexing'], 1),
    q('What is the main benefit of running automated lint, build, and tests in GitHub Actions?', ['Catch regressions automatically before code reaches production', 'Replace Git', 'Increase bundle size', 'Disable branches'], 0),
    q('What is a blue-green deployment strategy?', ['Changing UI colors', 'Running two identical environments and switching traffic for zero-downtime releases', 'Deleting backups', 'Manual FTP upload'], 1),
    q('Why should serverless functions reuse/cache database connections?', ['Avoid connection exhaustion and reduce cold-start latency', 'Increase memory usage', 'Disable TLS', 'Force restarts'], 0),
    q('What does an SLO (Service Level Objective) measure?', ['Developer count', 'Target reliability/performance threshold (e.g. 99.9% uptime)', 'CSS file size', 'Git commit count'], 1),
    q('Why is `Cache-Control: immutable` safe for Vite `/assets/*` files?', ['They never change because filenames include content hashes', 'They are private', 'They are unencrypted', 'They expire in 1 second'], 0),
  ] },
];
