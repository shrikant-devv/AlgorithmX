# ⚡ SkillBridge AI — Learn Today. Earn Tomorrow.

> 🏆 **Hackathon 2026 — SDG Champion Project**
> Addressing **SDG 4** (Education), **SDG 8** (Decent Work) & **SDG 10** (Reduced Inequalities)

---

## 🌟 What is SkillBridge AI?

An AI-powered platform that converts **learning into earning** by providing personalised skill training, multilingual support, and job readiness tools — built for every student in India.

---

## 🔥 Features

| Feature | Description |
|---------|-------------|
| 🎯 **Career Predictor** | Input skills & interests → AI predicts best career paths with salary & demand |
| 🗺️ **AI Roadmap Generator** | Step-by-step learning plan from Beginner → Pro with projects & resources |
| 📚 **AI Learning Assistant** | Upload notes → get Simple Explanation / Summary / Auto Quiz |
| 💼 **Resume Coach** | AI scores resume, checks ATS compatibility, suggests improvements |
| 🎙️ **Mock Interview** | 5-round voice interview with real-time AI feedback & scoring |
| 💰 **Micro-Earning Tasks** | 9 real freelance gigs matched to your skill level |
| 📊 **Progress Dashboard** | XP, levels, streaks, skill bars, badges, activity feed |
| 🌍 **Multilingual** | Full support for English / हिंदी / मराठी |
| 🔊 **Voice AI** | Text-to-speech output + Speech-to-text interview answers |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm

### 1. Clone / Open the project
```bash
cd "SkillBridge AI"
```

### 2. Start the Backend
```bash
cd backend
npm install        # first time only
node server.js
# ✅ Running at http://localhost:3001
# 🤖 Mode: MOCK (no API key needed)
```

### 3. Start the Frontend (new terminal)
```bash
cd frontend
npm install        # first time only
npm run dev
# ✅ Running at http://localhost:5173
```

### 4. Open the app
👉 **http://localhost:5173**

---

## 🤖 AI Mode

The app runs in **MOCK mode** by default — all AI features work **without any API key**. Perfect for hackathon demos!

To switch to **live OpenAI GPT-4o**:
```env
# backend/.env
OPENAI_API_KEY=sk-your-key-here
MOCK_MODE=false
```

---

## 🗂️ Project Structure

```
SkillBridge AI/
├── backend/
│   ├── server.js           ← Express server (port 3001)
│   ├── mockAI.js           ← Mock AI engine
│   ├── routes/
│   │   ├── ai.js           ← Career, Roadmap, Explain, Resume, Interview APIs
│   │   ├── user.js         ← XP & progress tracking
│   │   └── gigs.js         ← Micro-earning tasks
│   └── .env
│
└── frontend/
    ├── src/
    │   ├── App.jsx          ← Router + Navbar + Lang switcher
    │   ├── index.css        ← Premium dark design system
    │   ├── pages/
    │   │   ├── Landing.jsx  ← Hero + Features + SDGs
    │   │   ├── Career.jsx   ← Career Predictor
    │   │   ├── Roadmap.jsx  ← Roadmap Generator
    │   │   ├── Learn.jsx    ← Learning Assistant
    │   │   ├── Coach.jsx    ← Resume + Interview Coach
    │   │   ├── Earn.jsx     ← Micro-Earning Tasks 💰
    │   │   └── Dashboard.jsx← Progress Dashboard
    │   └── services/lang.js ← API service + Language context
    ├── index.html
    └── vite.config.js       ← Proxy API → localhost:3001
```

---

## ⚙️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite 5 |
| Styling | Vanilla CSS (dark glassmorphism) |
| Backend | Node.js + Express 5 |
| Database | In-memory (Supabase-ready) |
| AI | OpenAI GPT-4o / Mock Engine |
| Voice | Web Speech API (browser-native) |
| Fonts | Google Fonts — Outfit + Inter |

---

## 🌍 SDG Impact

- **SDG 4 — Quality Education:** Personalized AI learning for every student
- **SDG 8 — Decent Work & Growth:** Skill → Job readiness → Micro-earning
- **SDG 10 — Reduced Inequalities:** Hindi/Marathi/English multilingual support

---

## 📜 API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/ai/career-predict` | Career path prediction |
| POST | `/api/ai/roadmap` | Learning roadmap |
| POST | `/api/ai/explain` | Explain / Summarize / Quiz |
| POST | `/api/ai/resume-review` | Resume scoring + improvements |
| POST | `/api/ai/mock-interview` | Interview feedback |
| GET | `/api/gigs` | All micro-earning tasks |
| GET | `/api/gigs/recommended` | Skill-matched gig suggestions |
| GET | `/api/user/progress` | User XP + progress |
| POST | `/api/user/update-xp` | Award XP for activity |
| GET | `/api/health` | Server health check |

---

*Built with ❤️ for Hackathon 2026 — Empowering every learner.*
