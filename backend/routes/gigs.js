const express = require('express');
const router = express.Router();

const gigTasks = [
  // --- Web Dev ---
  {
    id: 1, title: 'Build a Landing Page', category: 'Web Dev', skill: 'HTML/CSS',
    pay: '₹500–₹1,500', duration: '2–4 hrs', difficulty: 'Beginner',
    description: 'Create a responsive landing page for a local business using HTML and CSS.',
    tags: ['HTML', 'CSS', 'Responsive'], icon: '🌐', hot: true,
    steps: ['Understand the client brief', 'Design layout in paper/Figma', 'Code HTML structure', 'Style with CSS', 'Test on mobile'],
    recruiter: { name: 'Priya Sharma', role: 'Founder, LocalBiz', avatar: '👩‍💼', contact: 'priya@localbiz.in' },
  },
  {
    id: 5, title: 'WordPress Blog Setup', category: 'Web Dev', skill: 'WordPress',
    pay: '₹800–₹2,000', duration: '2–5 hrs', difficulty: 'Beginner',
    description: 'Install WordPress, choose a theme, and set up a basic blog for a client.',
    tags: ['WordPress', 'Blog', 'CMS'], icon: '📝', hot: false,
    steps: ['Set up hosting & domain', 'Install WordPress', 'Choose & install theme', 'Create 3 sample posts', 'Configure plugins'],
    recruiter: { name: 'Rahul Mehta', role: 'Digital Agency Lead', avatar: '👨‍💻', contact: 'rahul@digagency.in' },
  },
  {
    id: 6, title: 'React Component Library', category: 'Web Dev', skill: 'React',
    pay: '₹2,000–₹5,000', duration: '5–10 hrs', difficulty: 'Intermediate',
    description: 'Build a set of reusable React UI components (button, card, modal, navbar).',
    tags: ['React', 'JavaScript', 'UI'], icon: '⚛️', hot: true,
    steps: ['Plan component list', 'Set up React project', 'Build each component', 'Add props & variants', 'Write Storybook docs'],
    recruiter: { name: 'Anita Desai', role: 'CTO, StartupX', avatar: '👩‍💻', contact: 'anita@startupx.io' },
  },
  {
    id: 10, title: 'Full Stack Dashboard', category: 'Web Dev', skill: 'Full Stack',
    pay: '₹4,000–₹8,000', duration: '8–15 hrs', difficulty: 'Advanced',
    description: 'Build a real-time analytics dashboard with Node.js backend and React frontend.',
    tags: ['React', 'Node.js', 'Full Stack', 'API'], icon: '🖥️', hot: true,
    steps: ['Design DB schema', 'Create REST APIs', 'Build React frontend', 'Connect APIs', 'Deploy on Vercel'],
    recruiter: { name: 'Vikram Singh', role: 'Engineering Manager', avatar: '👨‍🔬', contact: 'vikram@techcorp.in' },
  },
  // --- Data ---
  {
    id: 2, title: 'Data Entry & Cleaning', category: 'Data', skill: 'Excel/Sheets',
    pay: '₹300–₹800', duration: '1–3 hrs', difficulty: 'Beginner',
    description: 'Clean and organize a dataset in Google Sheets or Excel for a small business.',
    tags: ['Excel', 'Google Sheets', 'Data'], icon: '📊', hot: false,
    steps: ['Download the raw dataset', 'Remove duplicates & blanks', 'Format columns correctly', 'Create a summary sheet', 'Deliver clean file'],
    recruiter: { name: 'Sunita Joshi', role: 'Operations Head', avatar: '👩‍🏫', contact: 'sunita@shopify.in' },
  },
  {
    id: 11, title: 'Power BI Report', category: 'Data', skill: 'Power BI',
    pay: '₹1,500–₹3,500', duration: '3–6 hrs', difficulty: 'Intermediate',
    description: 'Create an interactive Power BI report from a given CSV dataset.',
    tags: ['Power BI', 'Data Visualization', 'Analytics'], icon: '📈', hot: true,
    steps: ['Import CSV data', 'Clean columns', 'Build visuals', 'Add slicers', 'Publish report'],
    recruiter: { name: 'Karan Patel', role: 'Data Manager, FinServ', avatar: '👨‍💼', contact: 'karan@finserv.co' },
  },
  // --- Design ---
  {
    id: 3, title: 'Social Media Post Design', category: 'Design', skill: 'Canva',
    pay: '₹200–₹600', duration: '1–2 hrs', difficulty: 'Beginner',
    description: 'Design 5 Instagram posts for a local brand using Canva.',
    tags: ['Canva', 'Design', 'Social Media'], icon: '🎨', hot: true,
    steps: ['Get brand colors & logo', 'Choose Canva templates', 'Customize 5 posts', 'Export as PNG', 'Deliver with captions'],
    recruiter: { name: 'Meera Nair', role: 'Brand Manager', avatar: '👩‍🎨', contact: 'meera@brandco.in' },
  },
  {
    id: 12, title: 'UI/UX Figma Prototype', category: 'Design', skill: 'Figma',
    pay: '₹2,000–₹5,000', duration: '5–10 hrs', difficulty: 'Intermediate',
    description: 'Create a mobile app prototype in Figma with full user flows and interactions.',
    tags: ['Figma', 'UI/UX', 'Prototype', 'Design'], icon: '🖌️', hot: false,
    steps: ['Gather requirements', 'Create wireframes', 'Design high-fidelity screens', 'Add interactions', 'Share prototype link'],
    recruiter: { name: 'Sonal Gupta', role: 'Product Designer, AppStudio', avatar: '👩‍🎨', contact: 'sonal@appstudio.in' },
  },
  // --- Programming ---
  {
    id: 4, title: 'Python Script Automation', category: 'Programming', skill: 'Python',
    pay: '₹1,000–₹3,000', duration: '3–6 hrs', difficulty: 'Intermediate',
    description: 'Write a Python script to automate file renaming or report generation.',
    tags: ['Python', 'Automation', 'Scripting'], icon: '🐍', hot: false,
    steps: ['Understand requirements', 'Plan script logic', 'Write & test Python code', 'Handle edge cases', 'Deliver with documentation'],
    recruiter: { name: 'Aditya Rao', role: 'Tech Lead, AutoSoft', avatar: '👨‍💻', contact: 'aditya@autosoft.io' },
  },
  {
    id: 8, title: 'API Integration Task', category: 'Programming', skill: 'Node.js',
    pay: '₹1,500–₹4,000', duration: '4–8 hrs', difficulty: 'Intermediate',
    description: 'Integrate a third-party API (payment gateway or SMS) into an existing Node.js app.',
    tags: ['Node.js', 'API', 'Backend'], icon: '🔌', hot: false,
    steps: ['Read API documentation', 'Set up environment variables', 'Write integration code', 'Test all endpoints', 'Handle errors'],
    recruiter: { name: 'Nikhil Borse', role: 'Backend Engineer', avatar: '👨‍🔧', contact: 'nikhil@backend.dev' },
  },
  // --- Marketing ---
  {
    id: 7, title: 'SEO Audit Report', category: 'Marketing', skill: 'SEO',
    pay: '₹500–₹1,200', duration: '2–4 hrs', difficulty: 'Beginner',
    description: 'Run an SEO audit on a client website and deliver a detailed improvement report.',
    tags: ['SEO', 'Marketing', 'Analytics'], icon: '🔍', hot: false,
    steps: ['Use Google Search Console', 'Check page speed score', 'Audit meta tags', 'Check backlinks', 'Write PDF report'],
    recruiter: { name: 'Pooja Iyer', role: 'Marketing Lead', avatar: '👩‍💼', contact: 'pooja@growthco.in' },
  },
  {
    id: 13, title: 'Email Marketing Campaign', category: 'Marketing', skill: 'Email Marketing',
    pay: '₹600–₹1,500', duration: '2–4 hrs', difficulty: 'Beginner',
    description: 'Create and schedule an email marketing campaign using Mailchimp for a small brand.',
    tags: ['Email', 'Marketing', 'Mailchimp', 'Copywriting'], icon: '📧', hot: false,
    steps: ['Draft email copy', 'Design email template', 'Set up audience segment', 'Schedule campaign', 'Track open rates'],
    recruiter: { name: 'Rohan Kulkarni', role: 'Growth Hacker', avatar: '👨‍💼', contact: 'rohan@startup.in' },
  },
  // --- Language ---
  {
    id: 9, title: 'Translate Content (Hindi/English)', category: 'Language', skill: 'Translation',
    pay: '₹200–₹500', duration: '1–2 hrs', difficulty: 'Beginner',
    description: 'Translate a small article or web content between Hindi and English.',
    tags: ['Translation', 'Hindi', 'English', 'Content'], icon: '🌍', hot: false,
    steps: ['Receive source content', 'Translate accurately', 'Maintain original tone', 'Proofread translation', 'Deliver final text'],
    recruiter: { name: 'Aditi Verma', role: 'Content Manager', avatar: '👩‍💼', contact: 'aditi@media.in' },
  },
  {
    id: 14, title: 'Subtitles & Captions', category: 'Language', skill: 'Subtitling',
    pay: '₹300–₹700', duration: '1–3 hrs', difficulty: 'Beginner',
    description: 'Add English subtitles to a 5-minute Hindi or Marathi YouTube video.',
    tags: ['Subtitles', 'Language', 'Video', 'Translation'], icon: '🎬', hot: false,
    steps: ['Watch video fully', 'Transcribe audio', 'Translate segments', 'Sync timing', 'Export SRT file'],
    recruiter: { name: 'Ravi Kumar', role: 'Video Producer', avatar: '👨‍🎬', contact: 'ravi@videolab.in' },
  },
  // --- Healthcare (Nursing) ---
  {
    id: 15, title: 'Patient Health Record Entry', category: 'Healthcare', skill: 'Medical Data Entry',
    pay: '₹400–₹900', duration: '2–4 hrs', difficulty: 'Beginner',
    description: 'Enter and organize patient health records into a digital system accurately.',
    tags: ['Nursing', 'Healthcare', 'Data Entry', 'Medical'], icon: '🏥', hot: false,
    steps: ['Collect paper records', 'Verify patient details', 'Enter into EHR system', 'Cross-check data', 'Flag missing info'],
    recruiter: { name: 'Dr. Kavita Sharma', role: 'Hospital Admin', avatar: '👩‍⚕️', contact: 'kavita@cityhospital.in' },
  },
  {
    id: 16, title: 'Medical Content Writing', category: 'Healthcare', skill: 'Medical Writing',
    pay: '₹500–₹1,200', duration: '2–4 hrs', difficulty: 'Intermediate',
    description: 'Write patient-friendly health articles or nursing care guides for a medical website.',
    tags: ['Nursing', 'Healthcare', 'Writing', 'Medical'], icon: '💊', hot: false,
    steps: ['Research topic from trusted sources', 'Create outline', 'Write in simple language', 'Add citations', 'Proofread content'],
    recruiter: { name: 'Dr. Rajan Nair', role: 'Chief Editor, MedBlog', avatar: '👨‍⚕️', contact: 'rajan@medblog.in' },
  },
  // --- Teaching ---
  {
    id: 17, title: 'Online Tutoring (STEM)', category: 'Teaching', skill: 'Tutoring',
    pay: '₹300–₹700', duration: '1 hr session', difficulty: 'Beginner',
    description: 'Tutor school/college students online in Math, Science, or Computer Science subjects.',
    tags: ['Tutoring', 'Teaching', 'STEM', 'Education'], icon: '📐', hot: true,
    steps: ['Understand student level', 'Plan session topics', 'Conduct live session', 'Share notes', 'Schedule follow-up'],
    recruiter: { name: 'Preeti Sharma', role: 'Coordinator, EduConnect', avatar: '👩‍🏫', contact: 'preeti@educonnect.in' },
  },
  {
    id: 18, title: 'Create Online Course Content', category: 'Teaching', skill: 'Instructional Design',
    pay: '₹1,500–₹4,000', duration: '5–10 hrs', difficulty: 'Intermediate',
    description: 'Develop video scripts, slides, and quiz questions for an online learning module.',
    tags: ['Teaching', 'E-Learning', 'Instructional Design', 'Education'], icon: '🎓', hot: false,
    steps: ['Define learning objectives', 'Create content outline', 'Write video scripts', 'Build slides', 'Create quiz questions'],
    recruiter: { name: 'Ajay Tiwari', role: 'EdTech PM', avatar: '👨‍🏫', contact: 'ajay@edtech.in' },
  },
];

// GET /api/gigs — all tasks
router.get('/', (req, res) => {
  const { skill, difficulty, category } = req.query;
  let result = [...gigTasks];
  if (skill) result = result.filter(g => g.tags.some(t => t.toLowerCase().includes(skill.toLowerCase())));
  if (difficulty && difficulty !== 'All Levels') result = result.filter(g => g.difficulty === difficulty);
  if (category && category !== 'All') result = result.filter(g => g.category === category);
  res.json({ success: true, gigs: result });
});

// GET /api/gigs/recommended — suggest based on skills (returns [] when no match, never guesses)
router.get('/recommended', (req, res) => {
  const { skills } = req.query;
  if (!skills || !skills.trim()) return res.json({ success: true, gigs: [], matched: false });

  const skillList = skills.toLowerCase().split(',').map(s => s.trim()).filter(Boolean);

  const scored = gigTasks.map(g => {
    const allSearchable = [
      ...g.tags.map(t => t.toLowerCase()),
      g.category.toLowerCase(),
      g.skill.toLowerCase(),
      g.title.toLowerCase(),
      g.description.toLowerCase(),
    ];
    const score = skillList.reduce((acc, s) => {
      return acc + allSearchable.filter(field => field.includes(s)).length;
    }, 0);
    return { ...g, relevance: score };
  }).sort((a, b) => b.relevance - a.relevance || (b.hot ? 1 : 0) - (a.hot ? 1 : 0));

  const matching = scored.filter(g => g.relevance > 0);
  res.json({ success: true, gigs: matching.slice(0, 6), matched: matching.length > 0, query: skills });
});

// GET /api/gigs/:id
router.get('/:id', (req, res) => {
  const gig = gigTasks.find(g => g.id === parseInt(req.params.id));
  if (!gig) return res.status(404).json({ error: 'Gig not found' });
  res.json({ success: true, gig });
});

module.exports = router;
