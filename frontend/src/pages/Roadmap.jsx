import { useState } from 'react'
import { api } from '../services/lang'
import { recordActivity } from '../services/skillTracker'
import { checkUsage, recordUsage } from '../services/usageLimit'
import UpgradeModal from '../components/UpgradeModal'

const levelColors = [
  { dot: '#6c63ff', line: 'rgba(108,99,255,0.3)', bg: 'rgba(108,99,255,0.1)' },
  { dot: '#00d4aa', line: 'rgba(0,212,170,0.3)', bg: 'rgba(0,212,170,0.1)' },
  { dot: '#ffd93d', line: 'rgba(255,217,61,0.3)', bg: 'rgba(255,217,61,0.1)' },
  { dot: '#ff6b6b', line: 'rgba(255,107,107,0.3)', bg: 'rgba(255,107,107,0.1)' },
]

// ── Resource URL resolver ─────────────────────────────────────────────────────
const RESOURCE_URLS = {
  'W3Schools':              'https://www.w3schools.com',
  'MDN Web Docs':           'https://developer.mozilla.org',
  'Codecademy':             'https://www.codecademy.com',
  'freeCodeCamp':           'https://www.freecodecamp.org',
  'Khan Academy':           'https://www.khanacademy.org',
  'Coursera':               'https://www.coursera.org',
  'edX':                    'https://www.edx.org',
  'Udemy':                  'https://www.udemy.com',
  'LeetCode':               'https://www.leetcode.com',
  'HackerRank':             'https://www.hackerrank.com',
  'GeeksforGeeks':          'https://www.geeksforgeeks.org',
  'CSS-Tricks':             'https://css-tricks.com',
  'JavaScript.info':        'https://javascript.info',
  'React Docs':             'https://react.dev',
  'Python.org':             'https://www.python.org',
  'Kaggle':                 'https://www.kaggle.com',
  'TensorFlow':             'https://www.tensorflow.org',
  'Figma':                  'https://www.figma.com',
  'Behance':                'https://www.behance.net',
  'Dribbble':               'https://dribbble.com',
  'GitHub':                 'https://github.com',
  'Stack Overflow':         'https://stackoverflow.com',
  'npm':                    'https://www.npmjs.com',
  'Node.js':                'https://nodejs.org',
  'MongoDB':                'https://www.mongodb.com',
  'PostgreSQL':             'https://www.postgresql.org',
  'Docker':                 'https://www.docker.com',
  'AWS':                    'https://aws.amazon.com',
  'Google Cloud':           'https://cloud.google.com',
  'Firebase':               'https://firebase.google.com',
}

function resolveUrl(resource) {
  // Direct match
  if (RESOURCE_URLS[resource]) return RESOURCE_URLS[resource]
  // Partial match
  const key = Object.keys(RESOURCE_URLS).find(k => resource.toLowerCase().includes(k.toLowerCase()))
  return key ? RESOURCE_URLS[key] : `https://www.google.com/search?q=${encodeURIComponent(resource)}`
}

// ── YouTube channel recommender ───────────────────────────────────────────────
const YOUTUBE_CHANNELS = [
  { keywords: ['web', 'html', 'css', 'javascript', 'frontend', 'react', 'node', 'full stack'],
    channels: [
      { name: 'Traversy Media', url: 'https://www.youtube.com/@TraversyMedia', icon: '🎥' },
      { name: 'Web Dev Simplified', url: 'https://www.youtube.com/@WebDevSimplified', icon: '🎥' },
      { name: 'Fireship', url: 'https://www.youtube.com/@Fireship', icon: '⚡' },
    ]
  },
  { keywords: ['python', 'django', 'flask'],
    channels: [
      { name: 'Corey Schafer', url: 'https://www.youtube.com/@coreyms', icon: '🐍' },
      { name: 'Tech With Tim', url: 'https://www.youtube.com/@TechWithTim', icon: '🎥' },
      { name: 'sentdex', url: 'https://www.youtube.com/@sentdex', icon: '🐍' },
    ]
  },
  { keywords: ['data', 'analysis', 'excel', 'sql', 'tableau', 'power bi'],
    channels: [
      { name: 'Alex The Analyst', url: 'https://www.youtube.com/@AlexTheAnalyst', icon: '📊' },
      { name: 'Luke Barousse', url: 'https://www.youtube.com/@LukeBarousse', icon: '📊' },
      { name: 'StatQuest', url: 'https://www.youtube.com/@statquest', icon: '📈' },
    ]
  },
  { keywords: ['machine learning', 'ai', 'deep learning', 'neural', 'tensorflow', 'pytorch'],
    channels: [
      { name: '3Blue1Brown', url: 'https://www.youtube.com/@3blue1brown', icon: '🧠' },
      { name: 'Andrej Karpathy', url: 'https://www.youtube.com/@AndrejKarpathy', icon: '🤖' },
      { name: 'Two Minute Papers', url: 'https://www.youtube.com/@TwoMinutePapers', icon: '📄' },
    ]
  },
  { keywords: ['ui', 'ux', 'design', 'figma', 'graphic'],
    channels: [
      { name: 'DesignCourse', url: 'https://www.youtube.com/@DesignCourse', icon: '🎨' },
      { name: 'AJ & Smart', url: 'https://www.youtube.com/@AJSmart', icon: '💡' },
      { name: 'Flux Academy', url: 'https://www.youtube.com/@FluxAcademy', icon: '🎨' },
    ]
  },
  { keywords: ['marketing', 'seo', 'social media', 'digital', 'business'],
    channels: [
      { name: 'Neil Patel', url: 'https://www.youtube.com/@neilpatel', icon: '📣' },
      { name: 'GaryVee', url: 'https://www.youtube.com/@garyvee', icon: '🚀' },
      { name: 'HubSpot', url: 'https://www.youtube.com/@HubSpot', icon: '📈' },
    ]
  },
  { keywords: ['nursing', 'health', 'medical', 'anatomy', 'biology'],
    channels: [
      { name: 'Ninja Nerd', url: 'https://www.youtube.com/@NinjaNerd', icon: '🏥' },
      { name: 'RegisteredNurseRN', url: 'https://www.youtube.com/@RegisteredNurseRN', icon: '💊' },
      { name: 'Osmosis', url: 'https://www.youtube.com/@osmosis', icon: '🔬' },
    ]
  },
  { keywords: ['finance', 'accounting', 'investment', 'stock', 'trading'],
    channels: [
      { name: 'Andrei Jikh', url: 'https://www.youtube.com/@AndreiJikh', icon: '💰' },
      { name: 'Graham Stephan', url: 'https://www.youtube.com/@GrahamStephan', icon: '📈' },
      { name: 'CA Rachana Ranade', url: 'https://www.youtube.com/@CARachanaRanade', icon: '🇮🇳' },
    ]
  },
]

function getYouTubeChannels(phaseText) {
  const lower = phaseText.toLowerCase()
  for (const group of YOUTUBE_CHANNELS) {
    if (group.keywords.some(kw => lower.includes(kw))) return group.channels
  }
  // Generic fallback
  return [
    { name: 'freeCodeCamp', url: 'https://www.youtube.com/@freecodecamp', icon: '🎓' },
    { name: 'Simplilearn', url: 'https://www.youtube.com/@SimplilearnOfficial', icon: '📚' },
  ]
}

export default function Roadmap({ lang }) {
  const [goal, setGoal] = useState('')
  const [loading, setLoading] = useState(false)
  const [roadmap, setRoadmap] = useState(null)
  const [error, setError] = useState('')
  const [open, setOpen] = useState({})
  const [showUpgrade, setShowUpgrade] = useState(false)
  const [usageInfo, setUsageInfo] = useState(null)

  const suggestions = ['Web Developer', 'Data Analyst', 'UI/UX Designer', 'Python Developer', 'Digital Marketer', 'Machine Learning Engineer']

  const handleGenerate = async () => {
    if (!goal.trim()) { setError('Please enter your goal!'); return }
    const usage = checkUsage('roadmap')
    if (!usage.allowed) { setUsageInfo(usage); setShowUpgrade(true); return }
    setError(''); setLoading(true); setRoadmap(null); setOpen({})
    try {
      recordActivity(`Roadmap for: ${goal}`, 30)
      const data = await api.roadmap(goal, lang)
      if (data.success) {
        setRoadmap(data.roadmap); setOpen({ 0: true })
        recordUsage('roadmap')
        await api.updateXP(30, 'Roadmap Generated')
      } else setError('Something went wrong. Try again.')
    } catch { setError('Cannot connect to server. Make sure backend is running.') }
    finally { setLoading(false) }
  }

  const togglePhase = (i) => setOpen(p => ({ ...p, [i]: !p[i] }))

  return (
    <div className="section" id="roadmap-page">
      {showUpgrade && <UpgradeModal feature="roadmap" usage={usageInfo} onClose={() => setShowUpgrade(false)} />}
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
                              <div style={{ marginBottom: 14 }}>
                                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>📚 Resources</div>
                                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                  {phase.resources?.map((r, j) => (
                                    <a
                                      key={j}
                                      href={resolveUrl(r)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      style={{
                                        padding: '5px 12px', background: 'rgba(108,99,255,0.1)',
                                        border: '1px solid rgba(108,99,255,0.25)', borderRadius: 8,
                                        fontSize: '0.78rem', color: 'var(--primary-light)',
                                        textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 5,
                                        transition: 'all 0.15s', fontWeight: 600,
                                      }}
                                      onMouseOver={e => { e.currentTarget.style.background = 'rgba(108,99,255,0.2)'; e.currentTarget.style.transform = 'translateY(-1px)' }}
                                      onMouseOut={e => { e.currentTarget.style.background = 'rgba(108,99,255,0.1)'; e.currentTarget.style.transform = 'none' }}>
                                      🔗 {r}
                                    </a>
                                  ))}
                                </div>
                              </div>

                              {/* YouTube Channels */}
                              <div>
                                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>▶️ Recommended YouTube Channels</div>
                                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                  {getYouTubeChannels(
                                    `${phase.phase} ${phase.topics?.join(' ')} ${roadmap.title}`
                                  ).map((ch, j) => (
                                    <a
                                      key={j}
                                      href={ch.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      style={{
                                        padding: '6px 12px', background: 'rgba(255,0,0,0.08)',
                                        border: '1px solid rgba(255,0,0,0.2)', borderRadius: 8,
                                        fontSize: '0.78rem', color: '#dc2626',
                                        textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 5,
                                        transition: 'all 0.15s', fontWeight: 600,
                                      }}
                                      onMouseOver={e => { e.currentTarget.style.background = 'rgba(255,0,0,0.14)'; e.currentTarget.style.transform = 'translateY(-1px)' }}
                                      onMouseOut={e => { e.currentTarget.style.background = 'rgba(255,0,0,0.08)'; e.currentTarget.style.transform = 'none' }}>
                                      {ch.icon} {ch.name}
                                    </a>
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
