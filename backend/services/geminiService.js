// ══════════════════════════════════════════════════════════════════
//  SkillBridge AI — Unified AI Service
//  OpenAI (sk- / sk-proj-) or Groq OpenAI-compatible API (gsk_)
// ══════════════════════════════════════════════════════════════════
const path = require('path');
const OpenAI = require('openai');

// Ensure backend/.env is loaded even when this module loads before server.js or cwd is wrong
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

function getAI() {
  const key = process.env.OPENAI_API_KEY;
  if (!key || key === 'your_openai_api_key_here') {
    throw new Error('OPENAI_API_KEY is not set in backend/.env');
  }
  if (key.startsWith('gsk_')) {
    return new OpenAI({
      apiKey: key,
      baseURL: 'https://api.groq.com/openai/v1',
    });
  }
  return new OpenAI({ apiKey: key });
}

function getChatModel() {
  const key = process.env.OPENAI_API_KEY || '';
  if (key.startsWith('gsk_')) {
    return process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
  }
  return process.env.OPENAI_MODEL || 'gpt-4o-mini';
}

// ─── Call AI and return raw text (30s timeout) ───────────────
async function callGemini(prompt) {
  const ai = getAI();

  const timeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('AI request timed out after 30s')), 30000)
  );

  const request = ai.chat.completions.create({
    model: getChatModel(),
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 2000,
  });

  const response = await Promise.race([request, timeout]);
  const content = response.choices?.[0]?.message?.content;
  if (content == null || String(content).trim() === '') {
    throw new Error('Empty AI response');
  }
  return content;
}

/** For API responses: which provider is active */
function getLLMProvider() {
  const key = process.env.OPENAI_API_KEY || '';
  if (key.startsWith('gsk_')) return 'groq';
  if (key.startsWith('sk-proj-') || key.startsWith('sk-')) return 'openai';
  return 'unknown';
}

// ─── Strip markdown fences and parse JSON ────────────────────────
function parseJSON(text) {
  let clean = text.trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/ig, '')
    .trim();
  const start = clean.indexOf('{');
  const end   = clean.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('No JSON found in Gemini response');
  return JSON.parse(clean.slice(start, end + 1));
}

// ══════════════════════════════════════════════════════════════════
//  1. CAREER PREDICTOR
// ══════════════════════════════════════════════════════════════════
async function predictCareer(profile) {
  const { currentSkills, interests, educationStream, preferredWorkStyle, futureGoal, languagePreference } = profile;

  const prompt = `You are an expert Indian career counselor who gives personalized, realistic advice to students.

A student has submitted the following profile:
- Education Stream: ${educationStream || 'Not specified'}
- Current Skills: ${Array.isArray(currentSkills) ? currentSkills.join(', ') : currentSkills || 'Not specified'}
- Interests & Passions: ${Array.isArray(interests) ? interests.join(', ') : interests || 'Not specified'}
- Preferred Work Style: ${preferredWorkStyle || 'Not specified'}
- Future Goal: ${futureGoal || 'Not specified'}
- Language Preference: ${languagePreference || 'English'}

RULES:
1. Suggest careers that STRICTLY match the student's education stream and interests.
2. Arts/Commerce/Humanities: suggest writing, media, design, business, law, teaching, finance, HR. Do NOT suggest coding unless explicitly mentioned.
3. Science (Biology): suggest healthcare, pharmacy, biotech, research.
4. Science (Physics/Math)/Engineering: suggest engineering, architecture, data science.
5. CS/IT: suggest software, data engineering, cybersecurity, cloud, AI/ML.
6. Commerce: suggest accounting, finance, banking, business analysis, marketing.
7. Match scores must be between 65 and 98. Not all should be 90+.
8. Explain WHY each career fits this specific student.

Return ONLY raw valid JSON (no markdown, no backticks, no explanation text):
{
  "studentProfile": {
    "educationStream": "${educationStream || 'General'}",
    "skillsSummary": "one sentence summary of skills",
    "interestSummary": "one sentence summary of interests",
    "recommendedDirection": "one sentence recommended career direction"
  },
  "careerMatches": [
    {
      "title": "Career Title",
      "description": "2-3 sentence student-friendly description",
      "salaryRangeIndia": "₹X-Y LPA",
      "growthOutlook": "High",
      "timeToPrepare": "X-Y months",
      "matchScore": 85,
      "whyThisFits": "1-2 sentences on why this fits this student",
      "skillsToMaster": ["Skill1", "Skill2", "Skill3", "Skill4"]
    }
  ]
}
Return EXACTLY 3 career matches. Raw JSON only.`;

  const text = await callGemini(prompt);
  const data = parseJSON(text);

  if (!Array.isArray(data.careerMatches) || data.careerMatches.length === 0) {
    throw new Error('Invalid career matches from Gemini');
  }
  data.careerMatches = data.careerMatches.slice(0, 3).map((c, i) => ({
    title:           c.title || `Career Option ${i + 1}`,
    description:     c.description || 'A promising career path.',
    salaryRangeIndia: c.salaryRangeIndia || '₹4-10 LPA',
    growthOutlook:   ['Low','Medium','High','Very High'].includes(c.growthOutlook) ? c.growthOutlook : 'High',
    timeToPrepare:   c.timeToPrepare || '3-6 months',
    matchScore:      (typeof c.matchScore === 'number' && c.matchScore >= 30 && c.matchScore <= 100) ? Math.round(c.matchScore) : 70 + i * 5,
    whyThisFits:     c.whyThisFits || 'This career aligns with your background.',
    skillsToMaster:  Array.isArray(c.skillsToMaster) ? c.skillsToMaster.slice(0, 5) : ['Core Skills', 'Communication'],
  }));
  if (!data.studentProfile) {
    data.studentProfile = { educationStream: educationStream || 'General', skillsSummary: 'Varied skill set', interestSummary: 'Multiple interest areas', recommendedDirection: 'Explore options' };
  }
  return data;
}

// ══════════════════════════════════════════════════════════════════
//  2. LEARNING ROADMAP
// ══════════════════════════════════════════════════════════════════
async function generateRoadmap(goal, language) {
  const prompt = `Create a detailed, practical learning roadmap for: "${goal}".
Language of response: ${language || 'English'}.

Return ONLY raw valid JSON (no markdown, no backticks):
{
  "title": "Roadmap title",
  "totalDuration": "X months",
  "phases": [
    {
      "phase": "Phase name",
      "duration": "X weeks",
      "level": "Beginner",
      "topics": ["Topic 1", "Topic 2"],
      "projects": ["Project 1"],
      "resources": ["Resource 1"]
    }
  ]
}
Include 3-4 phases. Raw JSON only.`;

  const text = await callGemini(prompt);
  return parseJSON(text);
}

// ══════════════════════════════════════════════════════════════════
//  3. SMART NOTES EXPLAINER
// ══════════════════════════════════════════════════════════════════
async function explainNotes(text, mode, language) {
  const instructions = {
    explain: `Explain the following notes in very simple language for a beginner. Use bullet points and analogies. Language: ${language || 'English'}.`,
    summary: `Create a concise summary with key takeaways. Use numbered points. Language: ${language || 'English'}.`,
    quiz:    `Create 5 multiple choice questions (with correct answers marked) based on the notes. Language: ${language || 'English'}.`,
  };
  const prompt = `${instructions[mode] || instructions.explain}\n\nNotes:\n${text.substring(0, 3000)}`;
  return callGemini(prompt);
}

// ══════════════════════════════════════════════════════════════════
//  4. RESUME REVIEWER
// ══════════════════════════════════════════════════════════════════
async function reviewResume(resumeText) {
  const prompt = `You are an expert resume reviewer and career coach.
Review this resume and return ONLY raw valid JSON (no markdown, no backticks):
{
  "score": 75,
  "grade": "B",
  "strengths": ["Strength 1", "Strength 2"],
  "improvements": [
    { "issue": "Issue description", "suggestion": "How to fix it", "priority": "High" }
  ],
  "improved_summary": "A rewritten professional summary",
  "ats_score": 70,
  "ats_tips": ["ATS tip 1", "ATS tip 2"]
}

Resume:
${resumeText.substring(0, 3000)}

Raw JSON only.`;

  const text = await callGemini(prompt);
  return parseJSON(text);
}

// ══════════════════════════════════════════════════════════════════
//  5. MOCK INTERVIEW FEEDBACK
// ══════════════════════════════════════════════════════════════════
async function interviewFeedback(question, answer, role) {
  const prompt = `You are an expert interviewer evaluating a candidate.
Interview Question: "${question}"
Candidate's Answer: "${answer}"
Role: ${role || 'Software Developer'}

Return ONLY raw valid JSON (no markdown, no backticks):
{
  "score": 75,
  "strengths": ["Strength 1", "Strength 2"],
  "improvements": ["Improvement 1", "Improvement 2"],
  "model_answer": "An ideal answer to this question",
  "next_question": "A follow-up interview question"
}
Raw JSON only.`;

  const text = await callGemini(prompt);
  return parseJSON(text);
}

module.exports = {
  predictCareer,
  generateRoadmap,
  explainNotes,
  reviewResume,
  interviewFeedback,
  getLLMProvider,
};
