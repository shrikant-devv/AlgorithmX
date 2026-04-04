const express = require('express');
const router = express.Router();
const { getUser, upsertUser, updateUserXP, addBadge, isSupabaseConnected, getApplications, saveApplication } = require('../services/supabaseClient');

// In-memory fallback store
const localUsers = new Map();
const localApplications = new Map(); // userId -> [{ gigId, title, date, status, recruiter, messages }]
const localMessages = new Map(); // `${userId}:${appId}` -> [{ from, text, time }]

const getOrCreateLocalUser = (id) => {
  if (!localUsers.has(id)) {
    localUsers.set(id, {
      id, name: 'Shrikant', level: 3, xp: 165, xpToNextLevel: 450, streak: 7,
      skills: { 'Web Development': 68, 'Python': 52, 'Data Analysis': 44, 'UI/UX Design': 38, 'JavaScript': 61 },
      badges: ['🎉 First Login', '🧠 Quiz Master', '📝 Resume Wizard', '🗺️ Road Mapper', '🔥 7-Day Streak'],
      completedTasks: 18, totalTasks: 25,
      recentActivity: [
        { action: 'Completed Quiz', topic: 'JavaScript Basics', xp: 50, time: '2 hours ago' },
        { action: 'Generated Roadmap', topic: 'Full Stack Web Developer', xp: 30, time: '5 hours ago' },
        { action: 'Resume Review', topic: 'ATS Score: 82/100', xp: 40, time: 'Yesterday' },
        { action: 'Career Prediction', topic: 'Full Stack Developer — 94% match', xp: 20, time: '2 days ago' },
        { action: 'Notes Explained', topic: 'React Hooks Deep Dive', xp: 25, time: '3 days ago' },
      ],
    });
  }
  return localUsers.get(id);
};

// Simulate status progression after a delay
const simulateRecruiterActivity = (userId, appId, recruiter) => {
  // After 10s -> Under Review
  setTimeout(() => {
    const apps = localApplications.get(userId) || [];
    const app = apps.find(a => a.id === appId);
    if (app && app.status === 'Pending') {
      app.status = 'Under Review';
      app.statusUpdated = new Date().toISOString();
      // Auto message from recruiter
      const chatKey = `${userId}:${appId}`;
      const msgs = localMessages.get(chatKey) || [];
      msgs.push({
        from: 'recruiter',
        senderName: recruiter?.name || 'Recruiter',
        text: `Hi! We received your application for "${app.title}". We'll review your profile and get back to you shortly. 👋`,
        time: new Date().toISOString(),
      });
      localMessages.set(chatKey, msgs);
    }
  }, 10000);

  // After 45s -> Accepted (just for demo — in real life this is manual)
  setTimeout(() => {
    const apps = localApplications.get(userId) || [];
    const app = apps.find(a => a.id === appId);
    if (app && app.status === 'Under Review') {
      app.status = 'Accepted';
      app.statusUpdated = new Date().toISOString();
      const chatKey = `${userId}:${appId}`;
      const msgs = localMessages.get(chatKey) || [];
      msgs.push({
        from: 'recruiter',
        senderName: recruiter?.name || 'Recruiter',
        text: `🎉 Great news! We'd love to work with you on this task. Please reply with your availability so we can get started!`,
        time: new Date().toISOString(),
      });
      localMessages.set(chatKey, msgs);
    }
  }, 45000);
};

// GET /api/user/progress
router.get('/progress', async (req, res) => {
  try {
    const userId = req.query.userId || 'demo-user';
    let user = await getUser(userId);
    if (!user) user = getOrCreateLocalUser(userId);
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
    let user = await updateUserXP(userId, xp, activity);
    if (!user) {
      user = getOrCreateLocalUser(userId);
      user.xp += xp;
      if (detectedSkills && Object.keys(detectedSkills).length > 0) {
        Object.entries(detectedSkills).forEach(([skillName, increase]) => {
          if (user.skills[skillName] !== undefined) {
            user.skills[skillName] = Math.min(user.skills[skillName] + increase, 100);
          }
        });
      }
      while (user.xp >= user.xpToNextLevel) {
        user.xp -= user.xpToNextLevel;
        user.level += 1;
        user.xpToNextLevel = Math.floor(user.xpToNextLevel * 1.5);
      }
      const skillNames = detectedSkills ? Object.keys(detectedSkills).join(', ') : '';
      const activityText = skillNames ? `${activity} (${skillNames})` : activity;
      user.recentActivity.unshift({ action: activityText, xp, time: 'Just now' });
      if (user.recentActivity.length > 10) user.recentActivity.pop();
      localUsers.set(userId, user);
    }
    res.json({ success: true, user, source: isSupabaseConnected() ? 'supabase' : 'memory' });
  } catch (err) {
    console.error('Error updating XP:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/user/applications
router.get('/applications', async (req, res) => {
  try {
    const userId = req.query.userId || 'demo-user';
    let applications = [];

    if (isSupabaseConnected()) {
      applications = await getApplications(userId);
    }

    if (!applications || applications.length === 0) {
      applications = localApplications.get(userId) || [];
    }

    res.json({ success: true, applications });
  } catch (err) {
    console.error('Error fetching applications:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/user/apply
router.post('/apply', async (req, res) => {
  try {
    const { userId = 'demo-user', gigId, title, recruiter } = req.body;
    const apps = localApplications.get(userId) || [];

    // Prevent duplicate applications in fallback memory
    if (apps.find(a => a.gigId === gigId)) {
      return res.json({ success: false, error: 'Already applied to this gig.' });
    }

    const appId = `${gigId}-${Date.now()}`;
    const newApp = {
      id: appId,
      userId,
      gigId,
      title,
      date: new Date().toISOString().split('T')[0],
      status: 'Pending',
      statusUpdated: new Date().toISOString(),
      recruiter: recruiter || null,
      hasNewMessage: false,
      unreadCount: 0,
    };

    let savedApp = null;
    if (isSupabaseConnected()) {
      savedApp = await saveApplication(newApp);
    }

    if (!savedApp) {
      apps.push(newApp);
      localApplications.set(userId, apps);
      if (recruiter) simulateRecruiterActivity(userId, appId, recruiter);
      return res.json({ success: true, application: newApp, source: 'memory' });
    }

    if (recruiter) simulateRecruiterActivity(userId, appId, recruiter);
    res.json({ success: true, application: savedApp, source: 'supabase' });
  } catch (err) {
    console.error('Error applying to gig:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/user/messages/:appId — get chat thread
router.get('/messages/:appId', (req, res) => {
  const userId = req.query.userId || 'demo-user';
  const { appId } = req.params;
  const chatKey = `${userId}:${appId}`;
  const msgs = localMessages.get(chatKey) || [];
  
  // Mark messages as read (clear unread)
  const apps = localApplications.get(userId) || [];
  const app = apps.find(a => a.id === appId);
  if (app) { app.unreadCount = 0; app.hasNewMessage = false; }
  localApplications.set(userId, apps);
  
  res.json({ success: true, messages: msgs });
});

// POST /api/user/messages/:appId — send student message
router.post('/messages/:appId', (req, res) => {
  const userId = req.query.userId || 'demo-user';
  const { appId } = req.params;
  const { text } = req.body;
  if (!text || !text.trim()) return res.status(400).json({ error: 'Message text required' });
  
  const chatKey = `${userId}:${appId}`;
  const msgs = localMessages.get(chatKey) || [];
  const msg = { from: 'student', senderName: 'You', text: text.trim(), time: new Date().toISOString() };
  msgs.push(msg);
  localMessages.set(chatKey, msgs);
  
  // Simulate recruiter reply after 5 seconds
  const apps = localApplications.get(userId) || [];
  const app = apps.find(a => a.id === appId);
  if (app && app.recruiter) {
    setTimeout(() => {
      const replies = [
        'Thanks for reaching out! We\'ll get back to you shortly.',
        'Got your message! Let me check with the team and respond.',
        'Perfect! Could you share your portfolio or GitHub link?',
        'Great question! We\'d love to discuss further. Are you available for a quick call?',
      ];
      const reply = replies[Math.floor(Math.random() * replies.length)];
      msgs.push({
        from: 'recruiter',
        senderName: app.recruiter.name,
        text: reply,
        time: new Date().toISOString(),
      });
      localMessages.set(chatKey, msgs);
      // Mark as having new message
      app.hasNewMessage = true;
      app.unreadCount = (app.unreadCount || 0) + 1;
      localApplications.set(userId, apps);
    }, 5000);
  }
  
  res.json({ success: true, message: msg });
});

module.exports = router;
