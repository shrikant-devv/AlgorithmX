import { useState } from 'react'
import { api } from '../services/lang'

const tabs = [
  { key: 'resume', label: 'Resume Coach', icon: '📄' },
  { key: 'interview', label: 'Mock Interview', icon: '🎙️' },
]

function ScoreRing({ score }) {
  const color = score >= 80 ? '#22c55e' : score >= 60 ? '#f59e0b' : '#ef4444'
  const grade = score >= 90 ? 'A+' : score >= 80 ? 'A' : score >= 70 ? 'B+' : score >= 60 ? 'B' : 'C'
  return (
    <div style={{ textAlign: 'center', marginBottom: 24 }}>
      <div style={{ width: 130, height: 130, borderRadius: '50%', background: `conic-gradient(${color} ${score * 3.6}deg, rgba(255,255,255,0.06) 0deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', position: 'relative' }}>
        <div style={{ width: 100, height: 100, borderRadius: '50%', background: 'var(--bg-2)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontSize: '2.2rem', fontWeight: 900, color, lineHeight: 1 }}>{score}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-2)' }}>/ 100</div>
        </div>
      </div>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 18px', borderRadius: 999, fontWeight: 800, fontSize: '1rem', background: `${color}22`, color, border: `1px solid ${color}44` }}>Grade: {grade}</div>
    </div>
  )
}

function ResumeTab({ lang }) {
  const [resume, setResume] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const sampleResume = `Rahul Sharma
rahul@email.com | +91 9876543210
LinkedIn: linkedin.com/in/rahul | GitHub: github.com/rahul

EDUCATION
B.Tech Computer Science — XYZ University, 2024 — CGPA: 7.8

SKILLS
HTML, CSS, JavaScript, React, Node.js, MongoDB, Git

PROJECTS
• Portfolio Website — Built a personal portfolio using React
• Todo App — Created a task management app with CRUD operations

EXPERIENCE
Web Development Intern — ABC Company (June–Aug 2023)
• Worked on frontend development
• Fixed bugs in the existing codebase`

  const analyze = async () => {
    if (!resume.trim()) { setError('Please paste your resume!'); return }
    setError(''); setLoading(true); setResult(null)
    try {
      const data = await api.resumeReview(resume)
      if (data.success) { setResult(data.review); await api.updateXP(40, 'Resume Reviewed') }
      else setError('Something went wrong.')
    } catch { setError('Cannot connect to server. Make sure backend is running.') }
    finally { setLoading(false) }
  }

  return (
    <div className="coach-grid">
      {/* Left */}
      <div>
        <div className="glass-card p-24 mb-16">
          <label className="input-label" htmlFor="resume-input">Paste Your Resume</label>
          <textarea id="resume-input" className="textarea" value={resume} onChange={e => setResume(e.target.value)} placeholder="Paste your resume text here..." style={{ minHeight: 320 }} />
          <button className="btn btn-secondary btn-sm mt-8" id="sample-resume-btn" onClick={() => setResume(sampleResume)}>Try Sample Resume</button>
        </div>
        {error && <div style={{ color: 'var(--error)', fontSize: '0.85rem', marginBottom: 12, padding: '10px 14px', background: 'rgba(239,68,68,0.1)', borderRadius: '8px' }}>⚠️ {error}</div>}
        <button className="btn btn-primary w-full btn-lg" id="analyze-resume-btn" onClick={analyze} disabled={loading}>
          {loading ? 'Analyzing...' : 'Analyze My Resume'}
        </button>
      </div>

      {/* Right */}
      <div>
        {loading && <div className="ai-thinking"><div className="thinking-dots"><span/><span/><span/></div><span>AI is reviewing your resume...</span></div>}

        {!result && !loading && (
          <div className="glass-card p-32" style={{ textAlign: 'center', color: 'var(--text-3)', minHeight: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: 12 }}>📄</div>
            <div style={{ fontWeight: 600, marginBottom: 6 }}>Resume Analyzer Ready</div>
            <div style={{ fontSize: '0.85rem' }}>Paste your resume and click Analyze</div>
          </div>
        )}

        {result && !loading && (
          <div style={{ animation: 'fadeInUp 0.4s ease-out' }} id="resume-result">
            <ScoreRing score={result.score} />

            {/* ATS Score */}
            <div className="glass-card p-20 mb-16">
              <div style={{ fontWeight: 700, marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>🤖 ATS Score</span>
                <span style={{ color: result.ats_score >= 70 ? 'var(--success)' : 'var(--warning)', fontWeight: 800 }}>{result.ats_score}/100</span>
              </div>
              <div className="progress-bar mb-12"><div className="progress-fill" style={{ width: `${result.ats_score}%`, background: `linear-gradient(90deg, var(--warning), var(--success))` }} /></div>
              {result.ats_tips?.map((tip, i) => <div key={i} style={{ fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 4, display: 'flex', gap: 6 }}><span>💡</span>{tip}</div>)}
            </div>

            {/* Strengths */}
            <div className="glass-card p-20 mb-16">
              <div style={{ fontWeight: 700, color: 'var(--success)', marginBottom: 10 }}>✅ Strengths</div>
              {result.strengths?.map((s, i) => <div key={i} style={{ fontSize: '0.85rem', color: 'var(--text-2)', marginBottom: 6, display: 'flex', gap: 6 }}><span>✓</span>{s}</div>)}
            </div>

            {/* Improvements */}
            <div className="glass-card p-20 mb-16">
              <div style={{ fontWeight: 700, color: 'var(--warning)', marginBottom: 10 }}>⚡ Areas to Improve</div>
              {result.improvements?.map((item, i) => (
                <div key={i} className="improvement-item">
                  <div className={`improvement-priority priority-${item.priority?.toLowerCase()}`}>{item.priority}</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem', marginBottom: 2 }}>{item.issue}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-2)' }}>{item.suggestion}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Improved Summary */}
            {result.improved_summary && (
              <div className="glass-card p-20" style={{ borderColor: 'rgba(108,99,255,0.3)' }}>
                <div style={{ fontWeight: 700, color: 'var(--primary-light)', marginBottom: 8 }}>✨ AI-Improved Summary</div>
                <div style={{ fontSize: '0.88rem', color: 'var(--text-2)', lineHeight: 1.7, fontStyle: 'italic' }}>"{result.improved_summary}"</div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function InterviewTab({ lang }) {
  const [round, setRound] = useState(1)
  const [question, setQuestion] = useState("Tell me about yourself and why you're interested in this role.")
  const [answer, setAnswer] = useState('')
  const [loading, setLoading] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [listening, setListening] = useState(false)
  const [done, setDone] = useState(false)

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) { alert('Voice not supported in this browser. Please type your answer.'); return }
    const recognition = new SpeechRecognition()
    recognition.lang = lang === 'hi' ? 'hi-IN' : lang === 'mr' ? 'mr-IN' : 'en-US'
    recognition.continuous = false
    recognition.interimResults = true
    recognition.onstart = () => setListening(true)
    recognition.onresult = (e) => {
      const transcript = Array.from(e.results).map(r => r[0].transcript).join('')
      setAnswer(transcript)
    }
    recognition.onend = () => setListening(false)
    recognition.onerror = () => setListening(false)
    recognition.start()
  }

  const submitAnswer = async () => {
    if (!answer.trim()) return
    setLoading(true); setFeedback(null)
    try {
      const data = await api.mockInterview(question, answer, round, 'Software Developer')
      if (data.success) {
        setFeedback(data.feedback)
        await api.updateXP(round * 15, `Interview Round ${round}`)
        if (round >= 5) setDone(true)
      }
    } catch { }
    finally { setLoading(false) }
  }

  const nextQuestion = () => {
    if (feedback?.next_question) {
      setQuestion(feedback.next_question)
      setRound(r => r + 1)
      setAnswer('')
      setFeedback(null)
    }
  }

  const scoreColor = (s) => s >= 80 ? 'var(--success)' : s >= 60 ? 'var(--warning)' : 'var(--error)'

  return (
    <div className="interview-container" id="interview-section">
      {/* Progress */}
      <div className="glass-card p-20 mb-20">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.85rem', color: 'var(--text-2)' }}>
          <span>Interview Progress</span><span style={{ fontWeight: 700, color: 'var(--primary-light)' }}>Round {round}/5</span>
        </div>
        <div className="progress-bar"><div className="progress-fill" style={{ width: `${(round / 5) * 100}%` }} /></div>
        <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
          {['Intro', 'Project', 'Problem Solving', 'Technical', 'Future Goals'].map((r, i) => (
            <span key={i} className={`badge ${i + 1 < round ? 'badge-success' : i + 1 === round ? 'badge-primary' : ''}`} style={i + 1 > round ? { background: 'var(--glass)', border: '1px solid var(--glass-border)', color: 'var(--text-3)' } : {}}>
              {i + 1 < round ? '✓' : i + 1 === round ? '●' : '○'} {r}
            </span>
          ))}
        </div>
      </div>

      {done ? (
        <div className="glass-card p-32 text-center" style={{ borderColor: 'rgba(0,212,170,0.4)' }}>
          <div style={{ fontSize: '4rem', marginBottom: 12 }}>🎉</div>
          <h2 className="gradient-text" style={{ fontSize: '1.8rem', fontWeight: 900, marginBottom: 8 }}>Interview Complete!</h2>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>You've completed all 5 rounds. Great practice!</p>
          <button className="btn btn-accent btn-lg" onClick={() => { setRound(1); setQuestion("Tell me about yourself and why you're interested in this role."); setAnswer(''); setFeedback(null); setDone(false) }}>🔄 Start Over</button>
        </div>
      ) : (
        <>
          {/* Question */}
          <div className="glass-card question-box mb-20" style={{ borderColor: 'rgba(108,99,255,0.3)' }}>
            <div className="round-indicator">🎙️ Round {round} — Interviewer asks:</div>
            <div className="question-text gradient-text">"{question}"</div>
          </div>

          {/* Answer */}
          <div className="glass-card p-24 mb-16">
            <label className="input-label" htmlFor="answer-input">Your Answer</label>
            <button id="voice-btn" className={`voice-btn${listening ? ' listening' : ''}`} onClick={startListening} style={{ marginBottom: 12 }}>
              {listening ? 'Listening... Speak now!' : 'Click to Answer by Voice'}
            </button>
            <textarea id="answer-input" className="textarea" value={answer} onChange={e => setAnswer(e.target.value)} placeholder="Or type your answer here..." style={{ minHeight: 120, marginBottom: 12 }} />
            <button className="btn btn-primary w-full" id="submit-answer-btn" onClick={submitAnswer} disabled={loading || !answer.trim()}>
              {loading ? 'Getting Feedback...' : 'Submit Answer'}
            </button>
          </div>

          {/* Feedback */}
          {feedback && !loading && (
            <div className="glass-card feedback-box" id="interview-feedback" style={{ borderColor: 'rgba(108,99,255,0.3)', animation: 'fadeInUp 0.4s ease-out' }}>
              <div style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>📊 AI Feedback</span>
                <span style={{ fontSize: '1.8rem', fontWeight: 900, color: scoreColor(feedback.score) }}>{feedback.score}/100</span>
              </div>
              <div className="score-bar-row">
                <span className="score-bar-label">Score</span>
                <div className="progress-bar" style={{ flex: 1 }}><div className="progress-fill" style={{ width: `${feedback.score}%`, background: `linear-gradient(90deg, var(--primary), ${scoreColor(feedback.score)})` }} /></div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                <div style={{ padding: 12, background: 'rgba(34,197,94,0.08)', borderRadius: 10, border: '1px solid rgba(34,197,94,0.2)' }}>
                  <div style={{ fontWeight: 700, color: 'var(--success)', fontSize: '0.82rem', marginBottom: 6 }}>✅ Strengths</div>
                  {feedback.strengths?.map((s, i) => <div key={i} style={{ fontSize: '0.8rem', color: 'var(--text-2)', marginBottom: 3 }}>• {s}</div>)}
                </div>
                <div style={{ padding: 12, background: 'rgba(245,158,11,0.08)', borderRadius: 10, border: '1px solid rgba(245,158,11,0.2)' }}>
                  <div style={{ fontWeight: 700, color: 'var(--warning)', fontSize: '0.82rem', marginBottom: 6 }}>💡 Improve</div>
                  {feedback.improvements?.map((s, i) => <div key={i} style={{ fontSize: '0.8rem', color: 'var(--text-2)', marginBottom: 3 }}>• {s}</div>)}
                </div>
              </div>
              {feedback.model_answer && (
                <div style={{ padding: 14, background: 'rgba(108,99,255,0.08)', borderRadius: 10, border: '1px solid rgba(108,99,255,0.2)', marginBottom: 16 }}>
                  <div style={{ fontWeight: 700, color: 'var(--primary-light)', fontSize: '0.82rem', marginBottom: 6 }}>🌟 Model Answer Tip</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-2)', lineHeight: 1.6 }}>{feedback.model_answer}</div>
                </div>
              )}
              {round < 5 && <button className="btn btn-accent w-full" id="next-question-btn" onClick={nextQuestion}>Next Round</button>}
              {round >= 5 && <button className="btn btn-success w-full" id="finish-interview-btn" onClick={() => setDone(true)}>Finish Interview</button>}
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default function Coach({ lang }) {
  const [tab, setTab] = useState('resume')

  return (
    <div className="section" id="coach-page">
      <div className="container">
        <div className="page-header">
          <span className="badge badge-hot mb-12">Career Coach</span>
          <h1>{lang === 'hi' ? 'रिज्यूमे + इंटरव्यू कोच' : lang === 'mr' ? 'रेझ्युमे + मुलाखत प्रशिक्षक' : 'Resume + Interview Coach'}</h1>
          <p>AI reviews your resume &amp; runs mock interviews with real-time voice feedback.</p>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 12, maxWidth: 400, margin: '0 auto 40px', background: 'var(--glass)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-lg)', padding: 6 }}>
          {tabs.map(t => (
            <button key={t.key} id={`tab-${t.key}`} onClick={() => setTab(t.key)} style={{ flex: 1, padding: '10px 16px', borderRadius: 'var(--radius-md)', border: 'none', fontFamily: 'var(--font-main)', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', transition: 'var(--transition)', background: tab === t.key ? 'var(--primary)' : 'transparent', color: tab === t.key ? '#fff' : 'var(--text-2)' }}>
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'resume' ? <ResumeTab lang={lang} /> : <InterviewTab lang={lang} />}
      </div>
    </div>
  )
}
