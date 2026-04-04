/**
 * SkillBridge AI — Skill Tracker
 * Tracks skill progress dynamically based on user activity.
 * Stored in localStorage so it works without a database.
 *
 * Skill categories are deliberately broad and NOT tech-only —
 * covers nursing, arts, business, teaching, language, etc.
 */

const STORAGE_KEY = 'sb_skills_v2';

// All possible skill categories that map to platform activities
export const SKILL_CATEGORIES = {
  // Tech
  'Web Development':      { icon: '🌐', color: '#3b82f6',  keywords: ['html', 'css', 'react', 'javascript', 'web', 'wordpress', 'frontend', 'website', 'ui', 'landing page'] },
  'Programming':          { icon: '💻', color: '#8b5cf6',  keywords: ['python', 'java', 'node', 'script', 'code', 'api', 'backend', 'programming', 'automation', 'algorithm'] },
  'Data & Analytics':     { icon: '📊', color: '#06b6d4',  keywords: ['data', 'excel', 'sheets', 'power bi', 'analytics', 'analysis', 'csv', 'statistics', 'chart', 'database'] },
  'UI/UX Design':         { icon: '🎨', color: '#ec4899',  keywords: ['design', 'figma', 'canva', 'ux', 'prototype', 'wireframe', 'graphic', 'visual', 'creative', 'illustration'] },
  // Non-tech
  'Healthcare & Nursing': { icon: '🏥', color: '#10b981',  keywords: ['nursing', 'medical', 'healthcare', 'patient', 'hospital', 'clinical', 'health', 'medicine', 'pharmacy', 'doctor'] },
  'Education & Teaching': { icon: '📐', color: '#f59e0b',  keywords: ['teaching', 'tutor', 'education', 'tutoring', 'training', 'school', 'course', 'lecture', 'lesson', 'instructor'] },
  'Business & Marketing': { icon: '📣', color: '#f97316',  keywords: ['marketing', 'seo', 'email', 'social media', 'business', 'sales', 'campaign', 'brand', 'advertising', 'growth'] },
  'Language & Writing':   { icon: '✍️', color: '#6366f1',  keywords: ['writing', 'translation', 'content', 'copywriting', 'hindi', 'english', 'marathi', 'subtitles', 'proofread', 'language'] },
  'Finance & Accounts':   { icon: '💰', color: '#84cc16',  keywords: ['finance', 'accounting', 'tax', 'budget', 'investment', 'banking', 'audit', 'gst', 'tally', 'bookkeeping'] },
  'Art & Creative':       { icon: '🖌️', color: '#a855f7',  keywords: ['art', 'drawing', 'painting', 'photography', 'video', 'animation', 'editing', 'creative', 'sketch', 'illustration'] },
};

/** Get current skill map from localStorage */
export function getSkills() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  return {};
}

/** Persist skill map */
function saveSkills(skills) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(skills)); } catch {}
}

/**
 * Detect which skill categories a given text belongs to.
 * Returns { 'Healthcare & Nursing': 15, 'Data & Analytics': 10, ... }
 */
export function detectSkillsFromText(text, xpAmount = 10) {
  if (!text) return {};
  const lower = text.toLowerCase();
  const detected = {};
  for (const [cat, { keywords }] of Object.entries(SKILL_CATEGORIES)) {
    const matches = keywords.filter(kw => lower.includes(kw)).length;
    if (matches > 0) {
      detected[cat] = Math.min(matches * Math.round(xpAmount / 3), 15);
    }
  }
  return detected;
}

/**
 * Record an activity and update skill progress.
 * @param {string} activityText - e.g. "Applied for Gig: Patient Health Record Entry"
 * @param {number} xp - XP earned
 * @param {Object} explicitSkills - Optional explicit { 'Category': increaseAmount }
 */
export function recordActivity(activityText, xp = 10, explicitSkills = {}) {
  const skills = getSkills();
  const detected = detectSkillsFromText(activityText, xp);
  const merged = { ...detected, ...explicitSkills };

  for (const [cat, inc] of Object.entries(merged)) {
    if (SKILL_CATEGORIES[cat]) {
      skills[cat] = Math.min((skills[cat] || 0) + inc, 100);
    }
  }
  saveSkills(skills);
  return skills;
}

/**
 * Get top N skills for display. Returns array of { name, pct, icon, color }.
 * Falls back to beginner defaults if user has no activity.
 */
export function getTopSkills(n = 5) {
  const skills = getSkills();
  const entries = Object.entries(skills)
    .filter(([, v]) => v > 0)
    .sort(([, a], [, b]) => b - a)
    .slice(0, n);

  if (entries.length === 0) {
    // Default starter skills — generic enough for any student
    return [
      { name: 'Communication',    pct: 20, icon: '💬', color: '#6366f1' },
      { name: 'Problem Solving',  pct: 15, icon: '🧠', color: '#8b5cf6' },
      { name: 'Digital Literacy', pct: 10, icon: '🖥️', color: '#3b82f6' },
    ];
  }

  return entries.map(([name, pct]) => ({
    name,
    pct,
    icon: SKILL_CATEGORIES[name]?.icon || '⭐',
    color: SKILL_CATEGORIES[name]?.color || 'var(--primary)',
  }));
}

/**
 * Force-set a skill (used for seeding from backend/gig data).
 */
export function setSkill(name, pct) {
  const skills = getSkills();
  if (SKILL_CATEGORIES[name]) skills[name] = Math.min(pct, 100);
  saveSkills(skills);
}
