// ══════════════════════════════════════════════════════════════════
//  Skill Tracking Utility
//  Automatically updates skills based on user searches & activities
// ══════════════════════════════════════════════════════════════════

// Map keywords to skills
const SKILL_KEYWORDS = {
  'Web Development': ['web', 'html', 'css', 'javascript', 'js', 'react', 'vue', 'angular', 'node', 'express', 'fullstack', 'frontend', 'backend', 'api', 'rest'],
  'Python': ['python', 'django', 'flask', 'fastapi', 'pandas', 'numpy', 'scikit', 'jupyter', 'pytest'],
  'Data Analysis': ['data', 'analytics', 'sql', 'excel', 'power bi', 'tableau', 'visualization', 'dashboard', 'statistics', 'probability'],
  'UI/UX Design': ['design', 'ui', 'ux', 'figma', 'wireframe', 'prototype', 'adobe', 'photoshop', 'illustrator', 'user experience'],
  'Machine Learning': ['ml', 'machine learning', 'ai', 'neural', 'tensorflow', 'pytorch', 'deep learning', 'nlp', 'computer vision'],
  'Java': ['java', 'spring', 'springboot', 'maven', 'gradle', 'jvm'],
  'DevOps': ['devops', 'docker', 'kubernetes', 'ci/cd', 'jenkins', 'aws', 'azure', 'cloud'],
  'Mobile Development': ['mobile', 'android', 'ios', 'react native', 'flutter', 'swift', 'kotlin'],
  'Database': ['database', 'sql', 'mysql', 'postgresql', 'mongodb', 'nosql', 'firebase'],
  'Security': ['security', 'cybersecurity', 'hacking', 'encryption', 'network'],
};

export function extractSkillsFromText(text) {
  if (!text) return {};

  const textLower = text.toLowerCase();
  const detectedSkills = {};

  // Check which skills match the input
  Object.entries(SKILL_KEYWORDS).forEach(([skill, keywords]) => {
    const matches = keywords.filter(kw => textLower.includes(kw)).length;
    if (matches > 0) {
      detectedSkills[skill] = matches; // Store match count
    }
  });

  return detectedSkills;
}

export function updateUserSkills(currentSkills, detectedSkills) {
  const updated = { ...currentSkills };
  
  // Increase each detected skill
  Object.entries(detectedSkills).forEach(([skill, weight]) => {
    const increase = weight * 2; // Each keyword match increases skill by 2%
    updated[skill] = Math.min((updated[skill] || 0) + increase, 100); // Cap at 100%
  });

  return updated;
}

export function trackActivity(activity, detectedSkills = {}) {
  // Return formatted activity with detected skills
  return {
    action: activity.action,
    topic: activity.topic || Object.keys(detectedSkills).join(', ') || 'Learning',
    xp: activity.xp || 20,
    time: 'Just now',
    detectedSkills,
  };
}

export default {
  extractSkillsFromText,
  updateUserSkills,
  trackActivity,
};
