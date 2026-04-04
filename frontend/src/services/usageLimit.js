/**
 * SkillBridge AI — Usage Limit System
 * Tracks daily feature usage and enforces limits.
 * Free plan: 8 uses/day per feature. Resets every 24 hours.
 */

const STORAGE_KEY = 'sb_usage_v1';
const FREE_LIMIT = 8; // uses per feature per day

const FEATURE_NAMES = {
  career:    'Career Prediction',
  roadmap:   'Roadmap Generator',
  learn:     'AI Study Tools',
  coach:     'Mock Interview',
  earn:      'Gig Applications',
  resume:    'Resume Review',
};

function getTodayKey() {
  return new Date().toISOString().split('T')[0]; // YYYY-MM-DD
}

function getUsageData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

function saveUsageData(data) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
}

/**
 * Get usage count for a feature today.
 */
export function getUsageCount(feature) {
  const data = getUsageData();
  const today = getTodayKey();
  return data[today]?.[feature] || 0;
}

/**
 * Get remaining uses for a feature today.
 */
export function getRemainingUses(feature) {
  return Math.max(0, FREE_LIMIT - getUsageCount(feature));
}

/**
 * Check if user can use the feature. Returns { allowed, count, limit, resetAt }.
 */
export function checkUsage(feature) {
  const count = getUsageCount(feature);
  const allowed = count < FREE_LIMIT;
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  const msUntilReset = tomorrow - now;
  const hoursUntilReset = Math.floor(msUntilReset / 3600000);
  const minutesUntilReset = Math.floor((msUntilReset % 3600000) / 60000);

  return {
    allowed,
    count,
    limit: FREE_LIMIT,
    remaining: Math.max(0, FREE_LIMIT - count),
    resetAt: tomorrow.toISOString(),
    hoursUntilReset,
    minutesUntilReset,
    resetLabel: hoursUntilReset > 0
      ? `${hoursUntilReset}h ${minutesUntilReset}m`
      : `${minutesUntilReset} minutes`,
    featureName: FEATURE_NAMES[feature] || feature,
  };
}

/**
 * Increment usage count for a feature. Call AFTER the action succeeds.
 */
export function recordUsage(feature) {
  const data = getUsageData();
  const today = getTodayKey();
  if (!data[today]) data[today] = {};
  data[today][feature] = (data[today][feature] || 0) + 1;
  // Clean up old days (keep only last 3 days)
  const keys = Object.keys(data).sort();
  while (keys.length > 3) {
    delete data[keys.shift()];
  }
  saveUsageData(data);
  return data[today][feature];
}

/**
 * Get all feature usages for today (for the upgrade modal overview).
 */
export function getAllTodayUsage() {
  const data = getUsageData();
  const today = getTodayKey();
  const todayData = data[today] || {};
  return Object.entries(FEATURE_NAMES).map(([key, name]) => ({
    key,
    name,
    count: todayData[key] || 0,
    limit: FREE_LIMIT,
    pct: Math.min(((todayData[key] || 0) / FREE_LIMIT) * 100, 100),
  }));
}

export { FREE_LIMIT, FEATURE_NAMES };
