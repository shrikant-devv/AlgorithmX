// Smart Mock AI Engine — Dynamically matches real user input
// No API key needed! Uses intelligent keyword matching.

// ─────────────────────────────────────────────────────────
// CAREER DATABASE — each career has keyword triggers
// ─────────────────────────────────────────────────────────
const CAREER_DB = [
  {
    title: 'Java Backend Developer',
    salary: '₹6-18 LPA', demand: 'Very High', timeline: '4-6 months',
    keywords: ['java', 'spring', 'springboot', 'spring boot', 'jvm', 'maven', 'gradle', 'hibernate', 'backend', 'j2ee', 'microservices', 'servlet'],
    interestKeywords: ['backend', 'server', 'api', 'microservice', 'enterprise', 'system'],
    skills: ['Spring Boot', 'REST APIs', 'MySQL', 'Docker', 'Microservices'],
    baseMatch: 88,
  },
  {
    title: 'Full Stack Web Developer',
    salary: '₹6-15 LPA', demand: 'Very High', timeline: '6-8 months',
    keywords: ['html', 'css', 'javascript', 'js', 'react', 'node', 'nodejs', 'web', 'frontend', 'fullstack', 'full stack', 'vue', 'angular', 'express', 'bootstrap'],
    interestKeywords: ['web', 'website', 'app', 'frontend', 'fullstack', 'ui', 'interface'],
    skills: ['React', 'Node.js', 'MongoDB', 'REST APIs', 'TypeScript'],
    baseMatch: 90,
  },
  {
    title: 'Python Developer',
    salary: '₹5-14 LPA', demand: 'Very High', timeline: '5-7 months',
    keywords: ['python', 'django', 'flask', 'fastapi', 'pip', 'pandas', 'numpy', 'pytorch', 'tensorflow'],
    interestKeywords: ['automation', 'scripting', 'backend', 'data', 'ai', 'ml', 'machine learning'],
    skills: ['Python', 'Django/Flask', 'REST APIs', 'SQL', 'Docker'],
    baseMatch: 86,
  },
  {
    title: 'Data Analyst',
    salary: '₹5-12 LPA', demand: 'High', timeline: '4-6 months',
    keywords: ['excel', 'sql', 'power bi', 'powerbi', 'tableau', 'data', 'analytics', 'statistics', 'report', 'dashboard'],
    interestKeywords: ['data', 'analytics', 'insights', 'business', 'reports', 'visualization'],
    skills: ['Python/Excel', 'SQL', 'Power BI', 'Statistics', 'Data Visualization'],
    baseMatch: 82,
  },
  {
    title: 'Machine Learning Engineer',
    salary: '₹8-22 LPA', demand: 'Very High', timeline: '8-12 months',
    keywords: ['ml', 'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'keras', 'sklearn', 'scikit', 'neural', 'ai', 'nlp', 'computer vision'],
    interestKeywords: ['ai', 'machine learning', 'artificial intelligence', 'neural', 'automation', 'model', 'prediction'],
    skills: ['Python', 'TensorFlow/PyTorch', 'Scikit-learn', 'Statistics', 'MLOps'],
    baseMatch: 85,
  },
  {
    title: 'DevOps / Cloud Engineer',
    salary: '₹8-20 LPA', demand: 'Very High', timeline: '6-9 months',
    keywords: ['docker', 'kubernetes', 'aws', 'azure', 'gcp', 'devops', 'ci/cd', 'linux', 'terraform', 'jenkins', 'ansible', 'cloud'],
    interestKeywords: ['devops', 'cloud', 'infrastructure', 'deployment', 'automation', 'server'],
    skills: ['Docker', 'Kubernetes', 'AWS/Azure', 'CI/CD', 'Terraform'],
    baseMatch: 84,
  },
  {
    title: 'Android Developer',
    salary: '₹5-14 LPA', demand: 'High', timeline: '5-7 months',
    keywords: ['android', 'kotlin', 'java android', 'mobile', 'xml', 'jetpack', 'gradle android', 'firebase'],
    interestKeywords: ['mobile', 'android', 'app', 'smartphone', 'google play'],
    skills: ['Kotlin', 'Android SDK', 'Jetpack Compose', 'Firebase', 'REST APIs'],
    baseMatch: 83,
  },
  {
    title: 'iOS Developer',
    salary: '₹6-16 LPA', demand: 'High', timeline: '5-7 months',
    keywords: ['swift', 'ios', 'xcode', 'swiftui', 'objective-c', 'cocoa', 'apple'],
    interestKeywords: ['mobile', 'ios', 'apple', 'iphone', 'app'],
    skills: ['Swift', 'SwiftUI', 'Xcode', 'Core Data', 'REST APIs'],
    baseMatch: 83,
  },
  {
    title: 'UI/UX Designer',
    salary: '₹4-12 LPA', demand: 'High', timeline: '3-5 months',
    keywords: ['figma', 'design', 'ui', 'ux', 'photoshop', 'illustrator', 'sketch', 'wireframe', 'prototype', 'adobe', 'canva'],
    interestKeywords: ['design', 'ui', 'ux', 'creative', 'visual', 'user experience', 'interface'],
    skills: ['Figma', 'Adobe XD', 'User Research', 'Prototyping', 'Design Systems'],
    baseMatch: 80,
  },
  {
    title: 'Data Scientist',
    salary: '₹8-20 LPA', demand: 'Very High', timeline: '8-10 months',
    keywords: ['data science', 'r language', 'statistics', 'regression', 'classification', 'clustering', 'jupyter', 'pandas', 'numpy', 'matplotlib'],
    interestKeywords: ['data science', 'research', 'statistics', 'prediction', 'insights', 'analytics'],
    skills: ['Python', 'Statistics', 'ML Algorithms', 'SQL', 'Data Visualization'],
    baseMatch: 84,
  },
  {
    title: 'Cybersecurity Analyst',
    salary: '₹6-16 LPA', demand: 'Very High', timeline: '6-8 months',
    keywords: ['security', 'cybersecurity', 'ethical hacking', 'penetration', 'network', 'firewall', 'kali', 'linux', 'ctf', 'vulnerability'],
    interestKeywords: ['security', 'hacking', 'cyber', 'network', 'protection', 'ethical hacking'],
    skills: ['Network Security', 'Penetration Testing', 'Linux', 'SIEM Tools', 'Python'],
    baseMatch: 82,
  },
  {
    title: 'Digital Marketing Specialist',
    salary: '₹3-8 LPA', demand: 'Medium', timeline: '2-4 months',
    keywords: ['seo', 'sem', 'google ads', 'social media', 'marketing', 'facebook ads', 'content', 'email marketing', 'analytics'],
    interestKeywords: ['marketing', 'social media', 'branding', 'content', 'advertising', 'digital'],
    skills: ['SEO/SEM', 'Google Ads', 'Social Media', 'Analytics', 'Content Marketing'],
    baseMatch: 78,
  },
  {
    title: 'Blockchain Developer',
    salary: '₹8-25 LPA', demand: 'High', timeline: '7-10 months',
    keywords: ['blockchain', 'solidity', 'ethereum', 'web3', 'smart contract', 'crypto', 'defi', 'nft', 'rust blockchain'],
    interestKeywords: ['blockchain', 'crypto', 'web3', 'defi', 'decentralized', 'nft'],
    skills: ['Solidity', 'Ethereum', 'Web3.js', 'Smart Contracts', 'Node.js'],
    baseMatch: 82,
  },
  {
    title: 'React Native Developer',
    salary: '₹5-14 LPA', demand: 'High', timeline: '5-6 months',
    keywords: ['react native', 'expo', 'mobile react', 'cross platform', 'react'],
    interestKeywords: ['mobile', 'cross platform', 'app', 'react'],
    skills: ['React Native', 'JavaScript', 'Expo', 'Redux', 'REST APIs'],
    baseMatch: 84,
  },
  {
    title: 'Database Administrator',
    salary: '₹5-14 LPA', demand: 'Medium', timeline: '4-6 months',
    keywords: ['mysql', 'postgresql', 'oracle', 'sql server', 'mongodb', 'database', 'dba', 'nosql', 'redis'],
    interestKeywords: ['database', 'data management', 'sql', 'storage', 'backend'],
    skills: ['MySQL/PostgreSQL', 'MongoDB', 'Query Optimization', 'Backup & Recovery', 'PL/SQL'],
    baseMatch: 79,
  },
];

// ─────────────────────────────────────────────────────────
// SMART CAREER MATCHING ENGINE
// ─────────────────────────────────────────────────────────
const mockCareerPredict = (skills, interests, educationStream) => {
  const skillLower = (skills || '').toLowerCase();
  const interestLower = (interests || '').toLowerCase();
  const streamLower = (educationStream || '').toLowerCase();

  // Stream-specific career pools for fallback
  const STREAM_POOLS = {
    arts: ['UI/UX Designer', 'Digital Marketing Specialist', 'Blockchain Developer'],
    commerce: ['Digital Marketing Specialist', 'Database Administrator', 'Data Analyst'],
    science: ['Data Scientist', 'Machine Learning Engineer', 'Python Developer'],
    cs: ['Full Stack Web Developer', 'Java Backend Developer', 'DevOps / Cloud Engineer'],
    it: ['Full Stack Web Developer', 'Cybersecurity Analyst', 'React Native Developer'],
    engineering: ['Java Backend Developer', 'DevOps / Cloud Engineer', 'Machine Learning Engineer'],
  };

  // Detect stream
  let streamKey = null;
  if (streamLower.includes('art') || streamLower.includes('humanit')) streamKey = 'arts';
  else if (streamLower.includes('commerce') || streamLower.includes('business')) streamKey = 'commerce';
  else if (streamLower.includes('science') && !streamLower.includes('cs') && !streamLower.includes('computer')) streamKey = 'science';
  else if (streamLower.includes('cs') || streamLower.includes('computer science')) streamKey = 'cs';
  else if (streamLower.includes('it') || streamLower.includes('information')) streamKey = 'it';
  else if (streamLower.includes('engin')) streamKey = 'engineering';

  const scored = CAREER_DB.map(career => {
    let skillHits = 0;
    let interestHits = 0;

    career.keywords.forEach(kw => {
      if (skillLower.includes(kw)) skillHits++;
    });
    career.interestKeywords.forEach(kw => {
      if (interestLower.includes(kw) || skillLower.includes(kw)) interestHits++;
    });

    let score;
    if (skillHits === 0 && interestHits === 0) {
      score = 30 + Math.floor(Math.random() * 18);
    } else {
      score = 55 + (skillHits * 10) + (interestHits * 7);
      score = Math.min(98, score);
    }

    // Boost careers from stream pool
    if (streamKey && STREAM_POOLS[streamKey]?.includes(career.title)) {
      score = Math.max(score, 65);
    }

    return { ...career, match: Math.round(score) };
  });

  return scored
    .sort((a, b) => b.match - a.match)
    .slice(0, 3)
    .map(c => ({
      title: c.title,
      match: c.match,
      salary: c.salary,
      salaryRangeIndia: c.salary,
      demand: c.demand,
      growthOutlook: c.demand,
      skills: c.skills,
      skillsToMaster: c.skills,
      timeline: c.timeline,
      timeToPrepare: c.timeline,
      description: `A high-demand career in ${c.category || 'tech & industry'} well-suited to your background.`,
      whyThisFits: `Your skills and interests align with the core requirements of this career path.`,
    }));
};

// ─────────────────────────────────────────────────────────
// SMART ROADMAP — dynamically picks based on goal keyword
// ─────────────────────────────────────────────────────────
const ROADMAP_DB = {
  java: {
    title: 'Java Backend Developer Roadmap', totalDuration: '5-7 months',
    phases: [
      { phase: 'Phase 1 — Java Core', duration: '4 weeks', level: 'Beginner', topics: ['Java Basics & OOP', 'Collections Framework', 'Exception Handling', 'File I/O'], projects: ['Library Management System', 'Bank Account CLI App'], resources: ['Java Brains YouTube', 'Baeldung.com', 'Official Java Docs'] },
      { phase: 'Phase 2 — Spring Boot', duration: '5 weeks', level: 'Intermediate', topics: ['Spring Core & IoC', 'Spring Boot REST APIs', 'Spring Data JPA', 'Spring Security'], projects: ['REST API for Blog App', 'User Authentication Service'], resources: ['Spring Docs', 'Amigoscode YouTube', 'Baeldung Spring'] },
      { phase: 'Phase 3 — Databases & Tools', duration: '4 weeks', level: 'Intermediate', topics: ['MySQL & PostgreSQL', 'Hibernate ORM', 'Maven/Gradle', 'Docker Basics'], projects: ['Full CRUD REST API', 'Dockerized microservice'], resources: ['MySQL Docs', 'Hibernate Docs', 'Docker Official'] },
      { phase: 'Phase 4 — Microservices & Jobs', duration: '5 weeks', level: 'Advanced', topics: ['Microservices Architecture', 'Kafka / RabbitMQ', 'AWS / GCP Basics', 'System Design'], projects: ['E-Commerce Microservices App', 'Kafka Messaging System'], resources: ['Microservices.io', 'AWS Free Tier', 'LeetCode DSA'] },
    ],
  },
  python: {
    title: 'Python Developer Roadmap', totalDuration: '5-7 months',
    phases: [
      { phase: 'Phase 1 — Python Core', duration: '3 weeks', level: 'Beginner', topics: ['Python Basics', 'OOP in Python', 'File Handling', 'Modules & Packages'], projects: ['CLI Calculator', 'File Organizer Script'], resources: ['Python.org Docs', 'Automate the Boring Stuff', 'CS50P'] },
      { phase: 'Phase 2 — Web Development', duration: '5 weeks', level: 'Intermediate', topics: ['Django / Flask', 'REST APIs with DRF', 'Templates & Forms', 'ORM & PostgreSQL'], projects: ['Blog API with Django', 'Flask URL Shortener'], resources: ['Django Docs', 'DRF Docs', 'Full Stack Python'] },
      { phase: 'Phase 3 — Advanced Python', duration: '4 weeks', level: 'Intermediate', topics: ['Async Python', 'Unit Testing', 'Celery & Task Queues', 'Redis Caching'], projects: ['Async Web Scraper', 'Task Queue System'], resources: ['Real Python', 'TestDriven.io', 'Celery Docs'] },
      { phase: 'Phase 4 — Deployment & DSA', duration: '4 weeks', level: 'Advanced', topics: ['Docker & Docker Compose', 'AWS EC2 / Heroku', 'CI/CD with GitHub Actions', 'LeetCode Python'], projects: ['Deployed REST API', 'Automated CI/CD Pipeline'], resources: ['Docker Docs', 'GitHub Actions', 'LeetCode'] },
    ],
  },
  web: {
    title: 'Full Stack Web Developer Roadmap', totalDuration: '6-8 months',
    phases: [
      { phase: 'Phase 1 — HTML, CSS & JS', duration: '4 weeks', level: 'Beginner', topics: ['HTML5 Semantics', 'CSS3 & Flexbox/Grid', 'JavaScript ES6+', 'Git & GitHub'], projects: ['Portfolio Website', 'CSS Animations Page'], resources: ['freeCodeCamp', 'MDN Web Docs', 'The Odin Project'] },
      { phase: 'Phase 2 — React', duration: '5 weeks', level: 'Intermediate', topics: ['React Fundamentals', 'Hooks & State', 'React Router', 'Context API / Redux'], projects: ['Task Manager App', 'Weather App with API'], resources: ['React Docs', 'Scrimba React', 'JavaScript.info'] },
      { phase: 'Phase 3 — Node.js & Backend', duration: '5 weeks', level: 'Intermediate', topics: ['Node.js & Express', 'REST APIs', 'MongoDB / SQL', 'JWT Authentication'], projects: ['Full Stack Blog', 'Auth System with JWT'], resources: ['Node Docs', 'MongoDB University', 'Postman Academy'] },
      { phase: 'Phase 4 — Deployment', duration: '4 weeks', level: 'Advanced', topics: ['Vercel / Netlify', 'Docker Basics', 'CI/CD Pipelines', 'System Design'], projects: ['Deployed Full Stack App', 'Portfolio with all projects'], resources: ['Vercel Docs', 'DevOps Roadmap', 'LeetCode'] },
    ],
  },
  data: {
    title: 'Data Analyst Roadmap', totalDuration: '4-6 months',
    phases: [
      { phase: 'Phase 1 — Excel & Stats', duration: '3 weeks', level: 'Beginner', topics: ['Excel Formulas', 'Pivot Tables', 'Descriptive Statistics', 'Data Cleaning'], projects: ['Sales Dashboard in Excel'], resources: ['Excel Easy', 'Khan Academy Stats', 'ExcelJet'] },
      { phase: 'Phase 2 — SQL', duration: '4 weeks', level: 'Beginner', topics: ['SQL Queries', 'Joins & Aggregations', 'PostgreSQL', 'Window Functions'], projects: ['Business Analytics Report', 'E-Commerce SQL Analysis'], resources: ['SQLZoo', 'Mode Analytics SQL', 'LeetCode SQL'] },
      { phase: 'Phase 3 — Python for Data', duration: '5 weeks', level: 'Intermediate', topics: ['Pandas & NumPy', 'Matplotlib / Seaborn', 'EDA & Feature Engineering', 'Jupyter Notebooks'], projects: ['COVID-19 Data Analysis', 'Customer Churn EDA'], resources: ['Kaggle Learn', 'DataCamp', 'Towards Data Science'] },
      { phase: 'Phase 4 — BI & Portfolio', duration: '4 weeks', level: 'Advanced', topics: ['Power BI', 'Tableau Basics', 'Dashboard Design', 'Storytelling with Data'], projects: ['Interactive Sales Dashboard', 'End-to-End Analytics Project'], resources: ['Power BI Docs', 'Tableau Public', 'Data.world'] },
    ],
  },
  ml: {
    title: 'Machine Learning Engineer Roadmap', totalDuration: '8-12 months',
    phases: [
      { phase: 'Phase 1 — Python & Math', duration: '5 weeks', level: 'Beginner', topics: ['Python OOP', 'Linear Algebra', 'Statistics & Probability', 'Numpy & Pandas'], projects: ['Statistical Analysis Notebook', 'Data Exploration Project'], resources: ['3Blue1Brown (YouTube)', 'Khan Academy Math', 'CS50 Python'] },
      { phase: 'Phase 2 — ML Fundamentals', duration: '6 weeks', level: 'Intermediate', topics: ['Supervised Learning', 'Unsupervised Learning', 'Model Evaluation', 'Scikit-learn'], projects: ['House Price Predictor', 'Customer Segmentation'], resources: ['Andrew Ng ML Course', 'Kaggle', 'Scikit-learn Docs'] },
      { phase: 'Phase 3 — Deep Learning', duration: '7 weeks', level: 'Advanced', topics: ['Neural Networks', 'CNNs & RNNs', 'TensorFlow / PyTorch', 'Transfer Learning'], projects: ['Image Classifier CNN', 'Sentiment Analysis NLP'], resources: ['fast.ai', 'Deep Learning Book', 'Papers with Code'] },
      { phase: 'Phase 4 — MLOps & Deployment', duration: '4 weeks', level: 'Advanced', topics: ['Model Deployment (Flask/FastAPI)', 'MLflow', 'Docker for ML', 'AWS SageMaker'], projects: ['Deployed ML API', 'End-to-End ML Pipeline'], resources: ['MLflow Docs', 'Coursera MLOps', 'AWS ML Docs'] },
    ],
  },
  cloud: {
    title: 'DevOps / Cloud Engineer Roadmap', totalDuration: '6-9 months',
    phases: [
      { phase: 'Phase 1 — Linux & Networking', duration: '4 weeks', level: 'Beginner', topics: ['Linux Commands', 'Shell Scripting', 'Networking Basics', 'Git & Version Control'], projects: ['Automation Shell Scripts', 'Linux Server Setup'], resources: ['Linux Journey', 'The Linux Command Line Book', 'NetworkChuck YouTube'] },
      { phase: 'Phase 2 — Containers & CI/CD', duration: '5 weeks', level: 'Intermediate', topics: ['Docker', 'Docker Compose', 'Jenkins / GitHub Actions', 'CI/CD Pipelines'], projects: ['Dockerized App', 'Automated CI/CD Pipeline'], resources: ['Docker Docs', 'GitHub Actions Docs', 'TechWorld with Nana'] },
      { phase: 'Phase 3 — Cloud & Kubernetes', duration: '6 weeks', level: 'Advanced', topics: ['AWS / Azure / GCP', 'Kubernetes (K8s)', 'Helm Charts', 'Infrastructure as Code'], projects: ['Deploy App to AWS EKS', 'Terraform Infrastructure'], resources: ['AWS Free Tier', 'Kubernetes Docs', 'Terraform Docs'] },
      { phase: 'Phase 4 — Monitoring & Security', duration: '4 weeks', level: 'Advanced', topics: ['Prometheus & Grafana', 'ELK Stack', 'Security Best Practices', 'Cost Optimization'], projects: ['Monitoring Dashboard', 'Secure Production Pipeline'], resources: ['Prometheus Docs', 'Grafana Labs', 'AWS Well-Architected'] },
    ],
  },
};

const mockRoadmap = (goal) => {
  const g = (goal || '').toLowerCase();
  if (g.includes('java') || g.includes('spring') || g.includes('backend java')) return ROADMAP_DB.java;
  if (g.includes('ml') || g.includes('machine learning') || g.includes('ai') || g.includes('deep learning')) return ROADMAP_DB.ml;
  if (g.includes('data') || g.includes('analyst') || g.includes('sql') || g.includes('excel')) return ROADMAP_DB.data;
  if (g.includes('python') || g.includes('django') || g.includes('flask')) return ROADMAP_DB.python;
  if (g.includes('devops') || g.includes('cloud') || g.includes('docker') || g.includes('kubernetes') || g.includes('aws')) return ROADMAP_DB.cloud;
  if (g.includes('web') || g.includes('react') || g.includes('frontend') || g.includes('fullstack') || g.includes('developer')) return ROADMAP_DB.web;
  // Generic fallback
  return {
    title: `${goal} Learning Roadmap`, totalDuration: '4-6 months',
    phases: [
      { phase: 'Phase 1 — Basics', duration: '3 weeks', level: 'Beginner', topics: ['Core Concepts', 'Tools Setup', 'First Project', 'Git & GitHub'], projects: ['Beginner Project'], resources: ['Official Docs', 'YouTube Tutorials'] },
      { phase: 'Phase 2 — Core Skills', duration: '5 weeks', level: 'Intermediate', topics: ['Practical Projects', 'Best Practices', 'Common Patterns', 'Problem Solving'], projects: ['Intermediate Project'], resources: ['Udemy / Coursera', 'GitHub Examples'] },
      { phase: 'Phase 3 — Portfolio & Jobs', duration: '4 weeks', level: 'Advanced', topics: ['Portfolio Building', 'Interview Prep', 'Open Source Contribution', 'Networking'], projects: ['Capstone Project'], resources: ['LinkedIn Learning', 'LeetCode'] },
    ],
  };
};

// ─────────────────────────────────────────────────────────
// REST STAY SAME — explain, resume, interview
// ─────────────────────────────────────────────────────────
const mockExplain = (text, mode, language) => {
  const langPrefix = language === 'hi' ? '**हिंदी में समझाया गया:**\n\n' : language === 'mr' ? '**मराठीत समजावले:**\n\n' : '';
  const wordCount = text ? Math.ceil(text.trim().split(/\s+/).length) : 0;
  const topic = text && text.length > 30 ? text.substring(0, 40).trim() + '...' : (text || 'your notes');

  if (mode === 'explain') {
    return `${langPrefix}# 📖 Simple Explanation\n\nHere's a clear breakdown of: **"${topic}"**\n\n**🔹 What it is:**\nThis topic covers fundamental concepts that are critical for understanding the subject area. At its core, it deals with principles that connect theory to real-world application.\n\n**🔹 How it works:**\n1. **Foundation** — Start with the basic building blocks\n2. **Core Logic** — Understand the rules & patterns\n3. **Application** — Apply to real-world scenarios\n4. **Mastery** — Practice until it becomes second nature\n\n**🔹 Simple Analogy:**\nThink of it like learning to ride a bike. You start with balance (basics), then pedaling (core skills), and finally riding confidently on any road (mastery).\n\n**🔹 Why it matters:**\nMastering this unlocks deeper understanding of related topics and opens up new career opportunities. 🚀\n\n*Content analyzed: ~${wordCount} words*`;
  }
  if (mode === 'summary') {
    return `${langPrefix}# 📝 Smart Summary\n\n**Topic:** ${topic}\n**Words Analyzed:** ${wordCount} words\n**Complexity:** Intermediate\n\n---\n\n**🎯 Key Takeaways:**\n1. ✅ The content builds from fundamentals to advanced concepts progressively\n2. ✅ Practical application is emphasized throughout\n3. ✅ Core principles can be applied across multiple scenarios\n4. ✅ Understanding context is as important as memorizing facts\n\n**📌 Critical Points:**\n- Master the basics before advancing — skipping steps leads to confusion\n- Connect new knowledge to what you already know (mental models)\n- Regular revision using spaced repetition improves retention by 80%\n- Teaching others is the best way to test your own understanding\n\n**⏱️ Recommended Study Time:** 20-30 minutes for this content\n**🔁 Review After:** 1 day, 1 week, 1 month (spaced repetition)`;
  }
  if (mode === 'quiz') {
    return `${langPrefix}# 🧠 Auto-Generated Quiz\n\nBased on your notes: *"${topic}"*\n\n---\n\n**Q1. What is the primary purpose of the concept in your notes?**\n- A) To memorise syntax only\n- B) ✅ To understand and apply core principles practically\n- C) To pass exams without deep understanding\n- D) None of the above\n\n**Q2. Which learning approach is most effective for this topic?**\n- A) Reading theory once and moving on\n- B) Watching videos passively\n- C) ✅ Practice + real projects + regular revision\n- D) Copying notes multiple times\n\n**Q3. How should you handle complex concepts?**\n- A) Skip them and hope they don't appear\n- B) ✅ Break them into smaller parts and understand each step\n- C) Memorise without understanding\n- D) Avoid until exam\n\n**Q4. Best way to test your understanding?**\n- A) Re-read your notes\n- B) ✅ Explain it to someone else (Feynman Technique)\n- C) Circle keywords\n- D) Wait for exam results\n\n**Q5. When should you start applying what you learn?**\n- A) Only after finishing the entire course\n- B) Never during learning phase\n- C) ✅ As soon as possible — start small projects immediately\n- D) Only for final projects\n\n---\n✨ **Score:** Each ✅ = 20 XP | Perfect = 100 XP 🎯\n💡 **Tip:** Re-read your notes, then retake the quiz tomorrow for better retention!`;
  }
};

const mockResumeReview = (resume) => {
  const len = (resume || '').length;
  const score = Math.min(88, Math.max(55, 60 + Math.floor(len / 80)));
  const grade = score >= 85 ? 'A' : score >= 75 ? 'B+' : score >= 65 ? 'B' : 'C+';
  return {
    score, grade,
    strengths: ['Contact information present', 'Educational background structured', 'Projects/skills section included', 'Readable formatting'],
    improvements: [
      { issue: 'Missing quantified achievements', suggestion: 'Add numbers: "Reduced load time by 40%" instead of "Improved performance"', priority: 'High' },
      { issue: 'Weak action verbs', suggestion: 'Use: "Developed", "Architected", "Optimized", "Spearheaded", "Delivered"', priority: 'High' },
      { issue: 'No GitHub/LinkedIn links', suggestion: 'Add GitHub and LinkedIn URLs prominently at the top', priority: 'Medium' },
      { issue: 'No professional summary', suggestion: 'Add a 2-3 line summary at the top highlighting your key value proposition', priority: 'Medium' },
      { issue: 'Skills not categorized', suggestion: 'Group: Languages | Frameworks | Tools | Databases | Soft Skills', priority: 'Low' },
    ],
    improved_summary: `Results-driven ${score > 75 ? 'experienced' : 'motivated'} developer with hands-on experience building scalable applications. Passionate about clean code, performance, and delivering user-focused solutions. Seeking opportunities to contribute to innovative teams and grow professionally.`,
    ats_score: Math.floor(score * 0.85),
    ats_tips: ['Use keywords from the job description verbatim', 'Use standard section headers (Experience, Education, Skills)', 'Avoid tables, columns, and graphics — ATS cannot parse them'],
  };
};

const mockInterview = (question, answer, round) => {
  const score = Math.floor(Math.random() * 25) + 68;
  const nextQuestions = [
    'Tell me about a challenging project and how you overcame obstacles.',
    'Where do you see yourself in 5 years, and how does this role fit?',
    'Describe a time you had to learn something new quickly under pressure.',
    'How do you handle disagreements with teammates?',
    'What\'s your approach to debugging a difficult production issue?',
    'Do you have any questions for us about the team or tech stack?',
  ];
  return {
    score,
    strengths: ['Clear communication style', 'Relevant experience mentioned', 'Good structure in response'],
    improvements: ['Be more specific with measurable outcomes', 'Use the STAR method (Situation, Task, Action, Result)', 'Pause briefly to organize thoughts before answering'],
    model_answer: `A strong answer frames the situation briefly, explains specific actions taken, and highlights measurable results. Example: "In my last project, we faced [situation]. I initiated [specific action with tools/methods], which resulted in [quantified result — e.g., 30% faster load time, 0 downtime in 6 months]."`,
    next_question: nextQuestions[Math.min(round - 1, nextQuestions.length - 1)],
  };
};

module.exports = { mockCareerPredict, mockRoadmap, mockExplain, mockResumeReview, mockInterview };
