// Gemini Career Prediction Service
const { GoogleGenerativeAI } = require('@google/generative-ai');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Build a highly detailed, personalized prompt
function buildCareerPrompt(profile) {
  const {
    currentSkills,
    interests,
    educationStream,
    preferredWorkStyle,
    futureGoal,
    languagePreference,
  } = profile;

  return `You are an expert Indian career counselor who gives personalized, realistic advice to students.

A student has submitted the following profile:

- Education Stream: ${educationStream || 'Not specified'}
- Current Skills: ${Array.isArray(currentSkills) ? currentSkills.join(', ') : currentSkills || 'Not specified'}
- Interests & Passions: ${Array.isArray(interests) ? interests.join(', ') : interests || 'Not specified'}
- Preferred Work Style: ${preferredWorkStyle || 'Not specified'}
- Future Goal: ${futureGoal || 'Not specified'}
- Language Preference: ${languagePreference || 'English'}

CRITICAL RULES you MUST follow:
1. Suggest careers that STRICTLY match the student's education stream and interests.
2. If stream is Arts/Commerce/Humanities: suggest careers in writing, media, design, business, law, teaching, social work, finance, HR, etc. Do NOT suggest programming careers unless the student's skills/interests explicitly include coding.
3. If stream is Science (Biology): suggest healthcare, pharmacy, biotech, research, medicine, lab tech, environmental science.
4. If stream is Science (Physics/Math) or Engineering: suggest engineering, architecture, data science, research.
5. If stream is CS/IT: suggest software development, data engineering, cybersecurity, cloud, AI/ML.
6. If stream is Commerce: suggest accounting, finance, banking, business analysis, marketing, CA, MBA paths.
7. Match scores MUST be between 65 and 98, and must reflect genuine fit — not all careers should be 90+.
8. Explain clearly WHY each career fits THIS specific student.

Return ONLY valid JSON — no markdown, no backticks, no explanation text. Just raw JSON matching this exact structure:

{
  "studentProfile": {
    "educationStream": "${educationStream || 'General'}",
    "skillsSummary": "Brief summary of student's skills in one sentence",
    "interestSummary": "Brief summary of student's interests in one sentence",
    "recommendedDirection": "One sentence about the recommended career direction for this student"
  },
  "careerMatches": [
    {
      "title": "Career Title",
      "description": "2-3 sentence student-friendly description of what this career involves",
      "salaryRangeIndia": "₹X-Y LPA",
      "growthOutlook": "Low | Medium | High | Very High",
      "timeToPrepare": "X-Y months",
      "matchScore": 85,
      "whyThisFits": "1-2 sentences explaining why this specific student is a good fit",
      "skillsToMaster": ["Skill1", "Skill2", "Skill3", "Skill4"]
    }
  ]
}

Return EXACTLY 3 career matches. Match scores must be realistic (not all 90+). Response must be raw JSON only.`;
}

// Safely parse Gemini's text response into JSON
function parseGeminiResponse(text) {
  // Strip markdown code blocks if present
  let cleaned = text.trim();
  cleaned = cleaned.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();

  // Find first { and last } to extract JSON
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('No JSON object found in response');
  
  return JSON.parse(cleaned.slice(start, end + 1));
}

// Validate the parsed result — ensure required fields exist
function validateCareerResult(data) {
  if (!data || typeof data !== 'object') throw new Error('Invalid response object');
  if (!Array.isArray(data.careerMatches)) throw new Error('Missing careerMatches array');
  if (data.careerMatches.length === 0) throw new Error('Empty careerMatches');

  // Sanitize each career match
  data.careerMatches = data.careerMatches.slice(0, 3).map((c, i) => ({
    title: c.title || `Career Option ${i + 1}`,
    description: c.description || 'A promising career path aligned with your profile.',
    salaryRangeIndia: c.salaryRangeIndia || '₹4-10 LPA',
    growthOutlook: ['Low', 'Medium', 'High', 'Very High'].includes(c.growthOutlook)
      ? c.growthOutlook
      : 'High',
    timeToPrepare: c.timeToPrepare || '3-6 months',
    matchScore: (typeof c.matchScore === 'number' && c.matchScore >= 30 && c.matchScore <= 100)
      ? Math.round(c.matchScore)
      : 70 + i * 3,
    whyThisFits: c.whyThisFits || 'This career aligns well with your background and interests.',
    skillsToMaster: Array.isArray(c.skillsToMaster) ? c.skillsToMaster.slice(0, 5) : ['Core Skills', 'Communication', 'Problem Solving'],
  }));

  // Sanitize student profile
  if (!data.studentProfile) {
    data.studentProfile = {
      educationStream: 'General',
      skillsSummary: 'Varied skill set',
      interestSummary: 'Multiple interest areas',
      recommendedDirection: 'Explore multiple career options',
    };
  }

  return data;
}

// Main Gemini prediction function
async function predictWithGemini(profile) {
  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your_gemini_api_key_here') {
    throw new Error('GEMINI_API_KEY not configured');
  }

  const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const prompt = buildCareerPrompt(profile);
  const result = await model.generateContent(prompt);
  const text = result.response.text();

  const parsed = parseGeminiResponse(text);
  return validateCareerResult(parsed);
}

module.exports = { predictWithGemini };
