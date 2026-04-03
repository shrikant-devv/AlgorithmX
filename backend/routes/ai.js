// ══════════════════════════════════════════════════════════════════
//  SkillBridge AI — AI Routes (Powered by OpenAI GPT-4o-mini)
//  Falls back to enhanced mock only if the real API call fails
// ══════════════════════════════════════════════════════════════════
const express = require('express');
const router  = express.Router();

const { mockCareerPredict, mockRoadmap, mockExplain, mockResumeReview, mockInterview } = require('../mockAI');
const {
  predictCareer,
  generateRoadmap,
  explainNotes,
  reviewResume,
  interviewFeedback,
  getLLMProvider,
} = require('../services/geminiService');

const MOCK_MODE = process.env.MOCK_MODE === 'true';

// ──────────────────────────────────────────────────────────────────
// POST /api/ai/career-predict
// ──────────────────────────────────────────────────────────────────
router.post('/career-predict', async (req, res) => {
  try {
    const { skills, interests, currentSkills, educationStream, preferredWorkStyle, futureGoal, languagePreference } = req.body;

    const profile = {
      currentSkills:      currentSkills || skills || '',
      interests:          interests || '',
      educationStream:    educationStream || 'General',
      preferredWorkStyle: preferredWorkStyle || '',
      futureGoal:         futureGoal || '',
      languagePreference: languagePreference || 'English',
    };

    if (!profile.currentSkills && !profile.interests) {
      return res.status(400).json({ error: 'Please provide at least your skills or interests.' });
    }

    if (MOCK_MODE) {
      console.log('🔧 MOCK_MODE=true — using mock AI for career prediction...');
      const mockCareers = mockCareerPredict(profile.currentSkills, profile.interests, profile.educationStream);
      return res.json({
        success: true, source: 'mock', isFallback: false,
        studentProfile: { educationStream: profile.educationStream, skillsSummary: profile.currentSkills || 'Not provided', interestSummary: profile.interests || 'Not provided', recommendedDirection: 'Based on your inputs, here are relevant career options.' },
        careers: mockCareers,
      });
    }

    // ── LIVE AI ──────────────────────────────────────────────────
    console.log('🤖 Calling OpenAI for career prediction...');
    try {
      const data = await predictCareer(profile);
      return res.json({
        success:        true,
        source:         'live',
        provider:       getLLMProvider(),
        isFallback:     false,
        studentProfile: data.studentProfile,
        careers:        data.careerMatches,
      });
    } catch (aiErr) {
      console.warn('⚠️ OpenAI failed, falling back to mock:', aiErr.message);
      const mockCareers = mockCareerPredict(profile.currentSkills, profile.interests, profile.educationStream);
      return res.json({
        success: true, source: 'mock-fallback', isFallback: true,
        fallbackReason: `Live AI unavailable: ${aiErr.message}`,
        studentProfile: { educationStream: profile.educationStream, skillsSummary: profile.currentSkills || 'Not provided', interestSummary: profile.interests || 'Not provided', recommendedDirection: 'Sample career recommendations based on your inputs.' },
        careers: mockCareers,
      });
    }

  } catch (err) {
    console.error('Career predict route error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ──────────────────────────────────────────────────────────────────
// POST /api/ai/roadmap
// ──────────────────────────────────────────────────────────────────
router.post('/roadmap', async (req, res) => {
  try {
    const { goal, language } = req.body;
    if (!goal) return res.status(400).json({ error: 'Goal is required' });

    if (MOCK_MODE) {
      console.log('🔧 MOCK_MODE=true — using mock AI for roadmap...');
      const result = mockRoadmap(goal);
      return res.json({ success: true, roadmap: result, mode: 'mock' });
    }

    console.log('🤖 Calling OpenAI for roadmap...');
    try {
      const result = await generateRoadmap(goal, language);
      return res.json({ success: true, roadmap: result, mode: 'live', provider: getLLMProvider() });
    } catch (aiErr) {
      console.warn('⚠️ OpenAI failed, falling back to mock:', aiErr.message);
      const result = mockRoadmap(goal);
      return res.json({ success: true, roadmap: result, mode: 'mock-fallback', fallbackReason: aiErr.message });
    }

  } catch (err) {
    console.error('Roadmap route error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ──────────────────────────────────────────────────────────────────
// POST /api/ai/explain
// ──────────────────────────────────────────────────────────────────
router.post('/explain', async (req, res) => {
  try {
    const { text, mode, language } = req.body;
    if (!text) return res.status(400).json({ error: 'Text content is required' });

    if (MOCK_MODE) {
      console.log('🔧 MOCK_MODE=true — using mock AI for explain...');
      const result = mockExplain(text, mode || 'explain', language || 'en');
      return res.json({ success: true, content: result, mode: 'mock' });
    }

    console.log('🤖 Calling OpenAI for notes explanation...');
    try {
      const result = await explainNotes(text, mode || 'explain', language || 'en');
      return res.json({ success: true, content: result, mode: 'live', provider: getLLMProvider() });
    } catch (aiErr) {
      console.warn('⚠️ OpenAI failed, falling back to mock:', aiErr.message);
      const result = mockExplain(text, mode || 'explain', language || 'en');
      return res.json({ success: true, content: result, mode: 'mock-fallback', fallbackReason: aiErr.message });
    }

  } catch (err) {
    console.error('Explain route error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ──────────────────────────────────────────────────────────────────
// POST /api/ai/resume-review
// ──────────────────────────────────────────────────────────────────
router.post('/resume-review', async (req, res) => {
  try {
    const { resume } = req.body;
    if (!resume) return res.status(400).json({ error: 'Resume text is required' });

    if (MOCK_MODE) {
      console.log('🔧 MOCK_MODE=true — using mock AI for resume review...');
      const result = mockResumeReview(resume);
      return res.json({ success: true, review: result, mode: 'mock' });
    }

    console.log('🤖 Calling OpenAI for resume review...');
    try {
      const result = await reviewResume(resume);
      return res.json({ success: true, review: result, mode: 'live', provider: getLLMProvider() });
    } catch (aiErr) {
      console.warn('⚠️ OpenAI failed, falling back to mock:', aiErr.message);
      const result = mockResumeReview(resume);
      return res.json({ success: true, review: result, mode: 'mock-fallback', fallbackReason: aiErr.message });
    }

  } catch (err) {
    console.error('Resume-review route error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ──────────────────────────────────────────────────────────────────
// POST /api/ai/mock-interview
// ──────────────────────────────────────────────────────────────────
router.post('/mock-interview', async (req, res) => {
  try {
    const { question, answer, round, role } = req.body;

    if (MOCK_MODE) {
      console.log('🔧 MOCK_MODE=true — using mock AI for interview feedback...');
      const result = mockInterview(question, answer, round || 1);
      return res.json({ success: true, feedback: result, mode: 'mock' });
    }

    console.log('🤖 Calling OpenAI for interview feedback...');
    try {
      const result = await interviewFeedback(question, answer, role || 'Software Developer');
      return res.json({ success: true, feedback: result, mode: 'live', provider: getLLMProvider() });
    } catch (aiErr) {
      console.warn('⚠️ OpenAI failed, falling back to mock:', aiErr.message);
      const result = mockInterview(question, answer, round || 1);
      return res.json({ success: true, feedback: result, mode: 'mock-fallback', fallbackReason: aiErr.message });
    }

  } catch (err) {
    console.error('Interview route error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ──────────────────────────────────────────────────────────────────
// GET /api/ai/interview-question
// ──────────────────────────────────────────────────────────────────
router.get('/interview-question', (req, res) => {
  const { round } = req.query;
  const questions = {
    1: "Tell me about yourself and why you're interested in this role.",
    2: 'Describe a challenging project you worked on. What was your role and what did you learn?',
    3: 'How do you handle tight deadlines and multiple priorities?',
    4: "What is your greatest technical strength? Give an example of how you've used it.",
    5: 'Where do you see yourself in 5 years?',
  };
  res.json({ question: questions[parseInt(round)] || questions[1], round: parseInt(round) || 1 });
});

module.exports = router;
