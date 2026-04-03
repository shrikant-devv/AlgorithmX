import { useState } from 'react'
import { api } from '../services/lang'

const levelColors = [
  { dot: '#6c63ff', line: 'rgba(108,99,255,0.3)', bg: 'rgba(108,99,255,0.1)' },
  { dot: '#00d4aa', line: 'rgba(0,212,170,0.3)', bg: 'rgba(0,212,170,0.1)' },
  { dot: '#ffd93d', line: 'rgba(255,217,61,0.3)', bg: 'rgba(255,217,61,0.1)' },
  { dot: '#ff6b6b', line: 'rgba(255,107,107,0.3)', bg: 'rgba(255,107,107,0.1)' },
]

export default function Roadmap({ lang }) {
  const [goal, setGoal] = useState('')
  const [loading, setLoading] = useState(false)
  const [roadmap, setRoadmap] = useState(null)
  const [error, setError] = useState('')
  const [open, setOpen] = useState({})

  const suggestions = ['Web Developer', 'Data Analyst', 'UI/UX Designer', 'Python Developer', 'Digital Marketer', 'Machine Learning Engineer']

  const handleGenerate = async () => {
    if (!goal.trim()) { setError('Please enter your goal!'); return }
    setError(''); setLoading(true); setRoadmap(null); setOpen({})
    try {
      const data = await api.roadmap(goal, lang)
      if (data.success) { setRoadmap(data.roadmap); setOpen({ 0: true }); await api.updateXP(30, 'Roadmap Generated') }
      else setError('Something went wrong. Try again.')
    } catch { setError('Cannot connect to server. Make sure backend is running.') }
    finally { setLoading(false) }
  }

  const togglePhase = (i) => setOpen(p => ({ ...p, [i]: !p[i] }))

  return (
    <div className="section" id="roadmap-page">
      <div className="container">
        <div className="page-header">
          <span className="badge badge-accent mb-12">AI Roadmap</span>
          <h1>{lang === 'hi' ? 'AI रोडमैप जेनरेटर' : lang === 'mr' ? 'AI रोडमॅप जनरेटर' : 'AI Roadmap Generator'}</h1>
          <p>{lang === 'hi' ? 'अपना लक्ष्य बताएं — AI चरण-दर-चरण सीखने की योजना बनाएगा।' : lang === 'mr' ? 'तुमचे ध्येय सांगा — AI पायरी-पायरीने योजना तयार करेल.' : 'Tell us your goal — AI builds your step-by-step learning plan from Beginner to Pro.'}</p>
        </div>

        <div style={{ maxWidth: 750, margin: '0 auto' }}>
          {/* Input */}
          <div className="glass-card p-32 mb-24">
            <label className="input-label" htmlFor="goal-input">{lang === 'hi' ? 'आपका लक्ष्य क्या है?' : lang === 'mr' ? 'तुमचे ध्येय काय आहे?' : 'What do you want to become?'}</label>
            <div style={{ display:'flex', gap:12, marginBottom:16 }}>
              <input id="goal-input" className="input" placeholder={lang === 'hi' ? 'उदा. Web Developer बनना चाहता हूँ...' : 'e.g. I want to become a Web Developer...'} value={goal} onChange={e => setGoal(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleGenerate()} />
              <button className="btn btn-accent" id="generate-roadmap-btn" onClick={handleGenerate} disabled={loading} style={{ whiteSpace:'nowrap' }}>
                {loading ? 'Generating...' : 'Generate'}
              </button>
            </div>
            {/* Suggestions */}
            <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
              <span style={{ fontSize:'0.8rem', color:'var(--text-2)', alignSelf:'center' }}>Try:</span>
              {suggestions.map(s => (
                <button key={s} onClick={() => setGoal(s)} className="btn btn-secondary btn-sm" id={`suggestion-${s.replace(/\s/g,'-').toLowerCase()}`}>{s}</button>
              ))}
            </div>
            {error && <div style={{ color:'var(--error)', fontSize:'0.85rem', marginTop:12, padding:'10px 14px', background:'rgba(239,68,68,0.1)', borderRadius:'8px' }}>⚠️ {error}</div>}
          </div>

          {loading && (
            <div className="ai-thinking">
              <div className="thinking-dots"><span/><span/><span/></div>
              <span>AI is building your personalized roadmap...</span>
            </div>
          )}

          {roadmap && (
            <div className="ai-result" id="roadmap-result">
              {/* Header */}
              <div className="ai-result-header">
                <span style={{ fontSize:'1.5rem' }}>🗺️</span>
                <div>
                  <div style={{ fontWeight:800, fontSize:'1.2rem' }}>{roadmap.title}</div>
                  <div style={{ color:'var(--text-2)', fontSize:'0.85rem' }}>⏱️ Total Duration: <strong style={{ color:'var(--secondary)' }}>{roadmap.totalDuration}</strong> · {roadmap.phases?.length} Phases</div>
                </div>
              </div>

              {/* Phases timeline */}
              <div className="roadmap-timeline">
                {roadmap.phases?.map((phase, i) => {
                  const c = levelColors[i % levelColors.length]
                  const isOpen = open[i]
                  return (
                    <div key={i} className="timeline-phase">
                      <div className="timeline-left">
                        <div className="timeline-dot" style={{ background:c.bg, borderColor:c.dot, color:c.dot }}>{i+1}</div>
                        {i < roadmap.phases.length - 1 && <div className="timeline-line" style={{ background:c.line }} />}
                      </div>
                      <div className="timeline-content">
                        <div className="glass-card phase-card" id={`phase-${i}`}>
                          <div className="phase-header" onClick={() => togglePhase(i)} style={{ cursor:'pointer' }}>
                            <div>
                              <div className="phase-name">{phase.phase}</div>
                              <div style={{ display:'flex', gap:8, marginTop:6, flexWrap:'wrap' }}>
                                <span className="badge badge-primary">⏱️ {phase.duration}</span>
                                <span className="badge" style={{ background:c.bg, color:c.dot, border:`1px solid ${c.dot}44` }}>{phase.level}</span>
                              </div>
                            </div>
                            <span style={{ color:'var(--text-2)', fontSize:'1.2rem', transition:'transform 0.2s', transform: isOpen ? 'rotate(180deg)' : 'none' }}>▾</span>
                          </div>

                          {isOpen && (
                            <div style={{ marginTop:16, paddingTop:16, borderTop:'1px solid var(--glass-border)', animation:'fadeInUp 0.3s ease-out' }}>
                              {/* Topics */}
                              <div style={{ marginBottom:14 }}>
                                <div style={{ fontSize:'0.8rem', fontWeight:700, color:'var(--text-2)', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:10 }}>📖 Topics to Learn</div>
                                <div className="phase-topics">
                                  {phase.topics?.map((topic, j) => (
                                    <div key={j} className="phase-topic">{topic}</div>
                                  ))}
                                </div>
                              </div>
                              {/* Projects */}
                              <div style={{ marginBottom:14 }}>
                                <div style={{ fontSize:'0.8rem', fontWeight:700, color:'var(--text-2)', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:8 }}>🛠️ Build These Projects</div>
                                <div className="phase-projects">
                                  {phase.projects?.map((p, j) => <span key={j} className="project-tag">🔨 {p}</span>)}
                                </div>
                              </div>
                              {/* Resources */}
                              <div>
                                <div style={{ fontSize:'0.8rem', fontWeight:700, color:'var(--text-2)', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:8 }}>📚 Resources</div>
                                <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                                  {phase.resources?.map((r, j) => (
                                    <span key={j} style={{ padding:'4px 10px', background:'rgba(255,255,255,0.05)', border:'1px solid var(--glass-border)', borderRadius:6, fontSize:'0.78rem', color:'var(--text-2)' }}>🔗 {r}</span>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
