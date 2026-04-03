const express = require('express');
const router = express.Router();
const { getUser, upsertUser, updateUserXP, addBadge, isSupabaseConnected } = require('../services/supabaseClient');

// In-memory fallback store (for demo/hackathon when Supabase tables aren't ready)
const localUsers = new Map();

const getOrCreateLocalUser = (id) => {
  if (!localUsers.has(id)) {
    localUsers.set(id, {
      id,
      name: 'Learner',
      level: 1,
      xp: 0,
      xpToNextLevel: 200,
      streak: 3,
      skills: { 'Web Development': 45, 'Python': 30, 'Data Analysis': 20, 'UI/UX Design': 15 },
      badges: ['First Login 🎉', 'Quiz Master 🧠', 'Resume Wizard 📝'],
      completedTasks: 12,
      totalTasks: 20,
      recentActivity: [
        { action: 'Completed Quiz', topic: 'JavaScript Basics', xp: 50, time: '2 hours ago' },
        { action: 'Generated Roadmap', topic: 'Web Developer', xp: 30, time: '5 hours ago' },
        { action: 'Resume Review', topic: 'ATS Score: 72', xp: 40, time: 'Yesterday' },
        { action: 'Career Prediction', topic: 'Full Stack Developer', xp: 20, time: '2 days ago' },
      ],
    });
  }
  return localUsers.get(id);
};

// GET /api/user/progress
router.get('/progress', async (req, res) => {
  try {
    const userId = req.query.userId || 'demo-user';
    
    // Try Supabase first
    let user = await getUser(userId);
    
    // Fallback to local storage
    if (!user) {
      user = getOrCreateLocalUser(userId);
    }
    
    res.json({ success: true, user, source: isSupabaseConnected() ? 'supabase' : 'memory' });
  } catch (err) {
    console.error('Error fetching progress:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/user/update-xp
router.post('/update-xp', async (req, res) => {
  try {
    const { userId = 'demo-user', xp, activity, detectedSkills } = req.body;
    
    console.log('📝 Update XP called:', { userId, xp, activity, detectedSkills });
    
    // Try Supabase first
    let user = await updateUserXP(userId, xp, activity);
    console.log('🔍 After Supabase call, user:', user ? 'found' : 'null');
    
    // Fallback to local storage
    if (!user) {
      user = getOrCreateLocalUser(userId);
      console.log('📦 Using local user, skills before:', user.skills);
      user.xp += xp;

      // Update skills if detected
      if (detectedSkills && Object.keys(detectedSkills).length > 0) {
        console.log('🎯 Applying detected skills:', detectedSkills);
        Object.entries(detectedSkills).forEach(([skillName, increase]) => {
          if (user.skills[skillName] !== undefined) {
            const oldValue = user.skills[skillName];
            user.skills[skillName] = Math.min(user.skills[skillName] + increase, 100);
            console.log(`   ${skillName}: ${oldValue} -> ${user.skills[skillName]}`);
          }
        });
      }
      console.log('📦 After skill update, skills:', user.skills);

      // Level up logic
      while (user.xp >= user.xpToNextLevel) {
        user.xp -= user.xpToNextLevel;
        user.level += 1;
        user.xpToNextLevel = Math.floor(user.xpToNextLevel * 1.5);
      }

      // Add activity with detected skills
      const skillNames = detectedSkills ? Object.keys(detectedSkills).join(', ') : '';
      const activityText = skillNames ? `${activity} (${skillNames})` : activity;
      user.recentActivity.unshift({ action: activityText, xp, time: 'Just now' });
      if (user.recentActivity.length > 10) user.recentActivity.pop();
      
      // Persist back to local storage Map
      console.log('💾 Persisting user to local map');
      localUsers.set(userId, user);
    }

    console.log('✅ Sending response with skills:', user.skills);
    res.json({ success: true, user, source: isSupabaseConnected() ? 'supabase' : 'memory' });
  } catch (err) {
    console.error('Error updating XP:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
