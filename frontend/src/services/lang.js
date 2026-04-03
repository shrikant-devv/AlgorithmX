import { createContext, useContext } from 'react'

const LangContext = createContext({ lang: 'en', setLang: () => {} })
export const LangProvider = LangContext.Provider
export const useLang = () => useContext(LangContext)

const BASE = '/api'

export const api = {
  async careerPredict(skills, interests) {
    const res = await fetch(`${BASE}/ai/career-predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ skills, interests }),
    })
    return res.json()
  },
  async roadmap(goal, language) {
    const res = await fetch(`${BASE}/ai/roadmap`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ goal, language }),
    })
    return res.json()
  },
  async explain(text, mode, language) {
    const res = await fetch(`${BASE}/ai/explain`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, mode, language }),
    })
    return res.json()
  },
  async resumeReview(resume) {
    const res = await fetch(`${BASE}/ai/resume-review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resume }),
    })
    return res.json()
  },
  async mockInterview(question, answer, round, role) {
    const res = await fetch(`${BASE}/ai/mock-interview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, answer, round, role }),
    })
    return res.json()
  },
  async getInterviewQuestion(round) {
    const res = await fetch(`${BASE}/ai/interview-question?round=${round}`)
    return res.json()
  },
  async getProgress() {
    const res = await fetch(`${BASE}/user/progress?userId=demo-user`)
    return res.json()
  },
  async updateXP(xp, activity) {
    const res = await fetch(`${BASE}/user/update-xp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'demo-user', xp, activity }),
    })
    return res.json()
  },
  async updateSkillsAndXP(xp, activity, detectedSkills) {
    const res = await fetch(`${BASE}/user/update-xp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'demo-user', xp, activity, detectedSkills }),
    })
    return res.json()
  },
}
