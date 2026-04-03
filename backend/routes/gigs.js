const express = require('express');
const router = express.Router();

const gigTasks = [
  {
    id: 1, title: 'Build a Landing Page', category: 'Web Dev', skill: 'HTML/CSS',
    pay: '₹500–₹1,500', duration: '2–4 hrs', difficulty: 'Beginner',
    description: 'Create a responsive landing page for a local business using HTML and CSS.',
    tags: ['HTML', 'CSS', 'Responsive'], icon: '🌐', hot: true,
    steps: ['Understand the client brief', 'Design layout in paper/Figma', 'Code HTML structure', 'Style with CSS', 'Test on mobile'],
  },
  {
    id: 2, title: 'Data Entry & Cleaning', category: 'Data', skill: 'Excel/Sheets',
    pay: '₹300–₹800', duration: '1–3 hrs', difficulty: 'Beginner',
    description: 'Clean and organize a dataset in Google Sheets or Excel for a small business.',
    tags: ['Excel', 'Google Sheets', 'Data'], icon: '📊', hot: false,
    steps: ['Download the raw dataset', 'Remove duplicates & blanks', 'Format columns correctly', 'Create a summary sheet', 'Deliver clean file'],
  },
  {
    id: 3, title: 'Social Media Post Design', category: 'Design', skill: 'Canva',
    pay: '₹200–₹600', duration: '1–2 hrs', difficulty: 'Beginner',
    description: 'Design 5 Instagram posts for a local brand using Canva.',
    tags: ['Canva', 'Design', 'Social Media'], icon: '🎨', hot: true,
    steps: ['Get brand colors & logo', 'Choose Canva templates', 'Customize 5 posts', 'Export as PNG', 'Deliver with captions'],
  },
  {
    id: 4, title: 'Python Script Automation', category: 'Programming', skill: 'Python',
    pay: '₹1,000–₹3,000', duration: '3–6 hrs', difficulty: 'Intermediate',
    description: 'Write a Python script to automate file renaming or report generation.',
    tags: ['Python', 'Automation', 'Scripting'], icon: '🐍', hot: false,
    steps: ['Understand requirements', 'Plan script logic', 'Write & test Python code', 'Handle edge cases', 'Deliver with documentation'],
  },
  {
    id: 5, title: 'WordPress Blog Setup', category: 'Web Dev', skill: 'WordPress',
    pay: '₹800–₹2,000', duration: '2–5 hrs', difficulty: 'Beginner',
    description: 'Install WordPress, choose a theme, and set up a basic blog for a client.',
    tags: ['WordPress', 'Blog', 'CMS'], icon: '📝', hot: false,
    steps: ['Set up hosting & domain', 'Install WordPress', 'Choose & install theme', 'Create 3 sample posts', 'Configure plugins'],
  },
  {
    id: 6, title: 'React Component Library', category: 'Web Dev', skill: 'React',
    pay: '₹2,000–₹5,000', duration: '5–10 hrs', difficulty: 'Intermediate',
    description: 'Build a set of reusable React UI components (button, card, modal, navbar).',
    tags: ['React', 'JavaScript', 'UI'], icon: '⚛️', hot: true,
    steps: ['Plan component list', 'Set up React project', 'Build each component', 'Add props & variants', 'Write Storybook docs'],
  },
  {
    id: 7, title: 'SEO Audit Report', category: 'Marketing', skill: 'SEO',
    pay: '₹500–₹1,200', duration: '2–4 hrs', difficulty: 'Beginner',
    description: 'Run an SEO audit on a client website and deliver a detailed improvement report.',
    tags: ['SEO', 'Marketing', 'Analytics'], icon: '🔍', hot: false,
    steps: ['Use Google Search Console', 'Check page speed score', 'Audit meta tags', 'Check backlinks', 'Write PDF report'],
  },
  {
    id: 8, title: 'API Integration Task', category: 'Programming', skill: 'Node.js',
    pay: '₹1,500–₹4,000', duration: '4–8 hrs', difficulty: 'Intermediate',
    description: 'Integrate a third-party API (payment gateway or SMS) into an existing Node.js app.',
    tags: ['Node.js', 'API', 'Backend'], icon: '🔌', hot: false,
    steps: ['Read API documentation', 'Set up environment variables', 'Write integration code', 'Test all endpoints', 'Handle errors'],
  },
  {
    id: 9, title: 'Translate Content (Hindi/English)', category: 'Language', skill: 'Translation',
    pay: '₹200–₹500', duration: '1–2 hrs', difficulty: 'Beginner',
    description: 'Translate a small article or web content between Hindi and English.',
    tags: ['Translation', 'Hindi', 'Content'], icon: '🌍', hot: false,
    steps: ['Receive source content', 'Translate accurately', 'Maintain original tone', 'Proofread translation', 'Deliver final text'],
  },
];

// GET /api/gigs — all tasks
router.get('/', (req, res) => {
  const { skill, difficulty } = req.query;
  let result = [...gigTasks];
  if (skill) result = result.filter(g => g.tags.some(t => t.toLowerCase().includes(skill.toLowerCase())));
  if (difficulty) result = result.filter(g => g.difficulty === difficulty);
  res.json({ success: true, gigs: result });
});

// GET /api/gigs/recommended — suggest based on skills
router.get('/recommended', (req, res) => {
  const { skills } = req.query;
  if (!skills) return res.json({ success: true, gigs: gigTasks.slice(0, 4) });
  const skillList = skills.toLowerCase().split(',').map(s => s.trim());
  const scored = gigTasks.map(g => {
    const score = g.tags.filter(t => skillList.some(s => t.toLowerCase().includes(s))).length;
    return { ...g, relevance: score };
  }).sort((a, b) => b.relevance - a.relevance || b.hot - a.hot);
  res.json({ success: true, gigs: scored.slice(0, 6) });
});

// GET /api/gigs/:id
router.get('/:id', (req, res) => {
  const gig = gigTasks.find(g => g.id === parseInt(req.params.id));
  if (!gig) return res.status(404).json({ error: 'Gig not found' });
  res.json({ success: true, gig });
});

module.exports = router;
