import { useState } from 'react'
import { api } from '../services/lang'
import { detectSkillsFromText, recordActivity } from '../services/skillTracker'
import { checkUsage, recordUsage } from '../services/usageLimit'
import UpgradeModal from '../components/UpgradeModal'

// ─── Translations ────────────────────────────────────────
const t = {
  en: {
    title: 'AI Career Predictor', sub: 'Tell us about yourself — AI builds your personalized career path.',
    skills: 'Your Current Skills', skillsph: 'e.g. Java, writing, Excel, Photoshop, communication...',
    interests: 'Your Interests & Passions', interestsph: 'e.g. building apps, writing stories, finance, helping people...',
    stream: 'Education Stream', workStyle: 'Preferred Work Style', futureGoal: 'Future Goal',
    btn: 'Predict My Career Path', thinking: 'AI is analyzing your profile...',
    fallback: 'Showing sample recommendations because live AI response is unavailable.',
    gemini: ' Powered by Gemini AI', mock: '🔧 Sample Results',
    whyFits: 'Why this fits you', skills_needed: 'Skills to Master',
    top: 'Top Match', match: 'AI Match', required: 'Skills and interests are required.',
  },
  hi: {
    title: 'AI करियर प्रेडिक्टर', sub: 'अपने बारे में बताएं — AI आपका व्यक्तिगत करियर मार्ग बनाएगा।',
    skills: 'आपके मौजूदा कौशल', skillsph: 'उदा. Java, लेखन, Excel, संचार...',
    interests: 'आपकी रुचियां', interestsph: 'उदा. ऐप बनाना, लेखन, वित्त, लोगों की मदद...',
    stream: 'शिक्षा धारा', workStyle: 'कार्य शैली', futureGoal: 'भविष्य का लक्ष्य',
    btn: 'करियर पथ खोजें', thinking: 'AI आपकी प्रोफ़ाइल का विश्लेषण कर रहा है...',
    fallback: ' लाइव AI अनुपलब्ध है। नमूना सुझाव दिखाए जा रहे हैं।',
    gemini: 'Gemini AI द्वारा', mock: '🔧 नमूना परिणाम',
    whyFits: 'यह आपके लिए क्यों उपयुक्त है', skills_needed: 'सीखने के कौशल',
    top: 'सर्वश्रेष्ठ मैच', match: 'AI मिलान', required: 'कौशल और रुचियां आवश्यक हैं।',
  },
  mr: {
    title: 'AI करिअर प्रेडिक्टर', sub: 'स्वतःबद्दल सांगा — AI तुमचा वैयक्तिक करिअर मार्ग तयार करेल.',
    skills: 'तुमची सध्याची कौशल्ये', skillsph: 'उदा. Java, लेखन, Excel, संवाद...',
    interests: 'तुमच्या आवडी', interestsph: 'उदा. अॅप बनवणे, लेखन, वित्त...',
    stream: 'शिक्षण प्रवाह', workStyle: 'काम करण्याची पद्धत', futureGoal: 'भविष्यातील ध्येय',
    btn: 'करिअर मार्ग शोधा', thinking: 'AI तुमची प्रोफाइल तपासत आहे...',
    fallback: ' लाइव AI अनुपलब्ध. नमुना सुचवण्या दाखवल्या जात आहेत.',
    gemini: ' Gemini AI द्वारे', mock: '🔧 नमुना निकाल',
    whyFits: 'हे तुमच्यासाठी का योग्य आहे', skills_needed: 'शिकायची कौशल्ये',
    top: 'सर्वोत्तम जुळणी', match: 'AI जुळणी', required: 'कौशल्ये आणि आवडी आवश्यक आहेत.',
  },
}

const STREAMS = ['Arts / Humanities', 'Commerce / Business', 'Science (Biology)', 'Science (Physics/Math)', 'Computer Science', 'Information Technology', 'Engineering', 'Diploma', 'Other']
const WORK_STYLES = ['', 'Creative & Design', 'Analytical & Research', 'Technical & Coding', 'People-Oriented', 'Business & Strategy', 'Research & Academia']
const FUTURE_GOALS = ['', 'Get a Job', 'Start a Startup', 'Freelancing', 'Higher Studies / MBA', 'Government Exams', 'Research / PhD']

const demandColor = { 'Very High': { bg: 'rgba(34,197,94,0.12)', color: '#4ade80', border: 'rgba(34,197,94,0.25)' }, 'High': { bg: 'rgba(59,130,246,0.12)', color: '#60a5fa', border: 'rgba(59,130,246,0.25)' }, 'Medium': { bg: 'rgba(245,158,11,0.12)', color: '#fbbf24', border: 'rgba(245,158,11,0.25)' }, 'Low': { bg: 'rgba(239,68,68,0.12)', color: '#f87171', border: 'rgba(239,68,68,0.25)' } }

function ScoreRing({ score, size = 80 }) {
  const r = (size - 10) / 2
  const circ = 2 * Math.PI * r
  const dash = (score / 100) * circ
  const color = score >= 85 ? '#4ade80' : score >= 70 ? '#60a5fa' : '#fbbf24'
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={8} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={8}
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 1s ease-out' }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontWeight: 900, fontSize: size > 70 ? '1.1rem' : '0.9rem', color }}>{score}%</div>
      </div>
    </div>
  )
}

function CareerCard({ career, rank, txt }) {
  const [expanded, setExpanded] = useState(rank === 0)
  const dc = demandColor[career.growthOutlook || career.demand] || demandColor.High

  return (
    <div className="glass-card" id={`career-result-${rank}`}
      style={{ padding: 0, overflow: 'hidden', borderColor: rank === 0 ? 'rgba(108,99,255,0.4)' : 'var(--glass-border)', animationDelay: `${rank * 0.1}s` }}>

      {/* Header */}
      <div style={{ padding: '20px 24px', cursor: 'pointer' }} onClick={() => setExpanded(e => !e)}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
          <ScoreRing score={career.matchScore ?? career.match ?? 70} size={72} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
              {rank === 0 && <span className="badge badge-primary">🥇 {txt.top}</span>}
              <span style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>{txt.match}</span>
            </div>
            <div style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: 8 }}>{career.title}</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="badge badge-success">💰 {career.salaryRangeIndia || career.salary}</span>
              <span style={{ padding: '3px 10px', borderRadius: 999, fontSize: '0.72rem', fontWeight: 700, background: dc.bg, color: dc.color, border: `1px solid ${dc.border}` }}>
                📈 {career.growthOutlook || career.demand}
              </span>
              <span className="badge badge-accent">⏱️ {career.timeToPrepare || career.timeline}</span>
            </div>
          </div>
          <div style={{ color: 'var(--text-3)', fontSize: '0.9rem', transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', flexShrink: 0 }}>▾</div>
        </div>
      </div>

      {/* Expandable detail */}
      {expanded && (
        <div style={{ padding: '0 24px 24px', borderTop: '1px solid var(--glass-border)' }}>
          {career.description && (
            <p style={{ color: 'var(--text-2)', lineHeight: 1.7, fontSize: '0.9rem', margin: '16px 0 14px' }}>{career.description}</p>
          )}
          {career.whyThisFits && (
            <div style={{ padding: '12px 16px', background: 'rgba(108,99,255,0.08)', borderRadius: 10, border: '1px solid rgba(108,99,255,0.15)', marginBottom: 16 }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary-light)', marginBottom: 4 }}>💡 {txt.whyFits}</div>
              <div style={{ color: 'var(--text-2)', fontSize: '0.85rem', lineHeight: 1.6 }}>{career.whyThisFits}</div>
            </div>
          )}
          <div style={{ marginBottom: 8, fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-2)' }}>🧠 {txt.skills_needed}:</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
            {(career.skillsToMaster || career.skills || []).map((s, i) => (
              <span key={i} className="skill-tag">{s}</span>
            ))}
          </div>
          <div style={{ marginBottom: 6, display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-2)' }}>
            <span>Match Score</span><span className="gradient-text" style={{ fontWeight: 700 }}>{career.matchScore ?? career.match ?? 70}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${career.matchScore ?? career.match ?? 70}%` }} />
          </div>
        </div>
      )}
    </div>
  )
}

export default function Career({ lang }) {
  const txt = t[lang] || t.en
  const [form, setForm] = useState({
    currentSkills: '', interests: '',
    educationStream: '', preferredWorkStyle: '', futureGoal: '',
  })
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [showUpgrade, setShowUpgrade] = useState(false)
  const [usageInfo, setUsageInfo] = useState(null)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handlePredict = async () => {
    if (!form.currentSkills.trim() && !form.interests.trim()) {
      setError(txt.required); return
    }
    // Check usage limit
    const usage = checkUsage('career')
    if (!usage.allowed) { setUsageInfo(usage); setShowUpgrade(true); return }

    setError(''); setLoading(true); setResult(null)
    try {
      // Record skill activity from user's typed input
      const combinedInput = `${form.currentSkills} ${form.interests} ${form.educationStream} ${form.preferredWorkStyle}`;
      const detectedSkills = detectSkillsFromText(combinedInput, 20);
      recordActivity(combinedInput, 20, detectedSkills);

      const res = await fetch('/api/ai/career-predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentSkills: form.currentSkills,
          interests: form.interests,
          educationStream: form.educationStream,
          preferredWorkStyle: form.preferredWorkStyle,
          futureGoal: form.futureGoal,
          languagePreference: lang === 'hi' ? 'Hindi' : lang === 'mr' ? 'Marathi' : 'English',
        }),
      })
      const data = await res.json()
      if (data.success) {
        setResult(data)
        recordUsage('career')
        api.updateSkillsAndXP(20, 'Career Prediction', {}).catch(() => {})
      } else {
        setError(data.error || 'Something went wrong. Please try again.')
      }
    } catch {
      setError('Cannot connect to server. Make sure the backend is running on port 3001.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="section" id="career-page">
      {showUpgrade && <UpgradeModal feature="career" usage={usageInfo} onClose={() => setShowUpgrade(false)} />}
      <div className="container">
        {/* Header */}
        <div className="page-header">
          <span className="badge badge-primary mb-12">AI-Powered</span>
          <h1>{txt.title}</h1>
          <p>{txt.sub}</p>
        </div>

        <div style={{ maxWidth: 760, margin: '0 auto' }}>
          {/* Input Form */}
          <div className="glass-card" style={{ padding: 32, marginBottom: 28 }}>

            {/* Skills + Interests — required */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }} className="career-grid">
              <div className="input-group">
                <label className="input-label" htmlFor="skills-input">{txt.skills} <span style={{ color: 'var(--error)' }}>*</span></label>
                <input id="skills-input" className="input" placeholder={txt.skillsph}
                  value={form.currentSkills} onChange={e => set('currentSkills', e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handlePredict()} />
              </div>
              <div className="input-group">
                <label className="input-label" htmlFor="interests-input">{txt.interests} <span style={{ color: 'var(--error)' }}></span></label>
                <textarea id="interests-input" className="textarea" placeholder={txt.interestsph} rows={2}
                  value={form.interests} onChange={e => set('interests', e.target.value)} />
              </div>
            </div>

            {/* Education Stream */}
            <div className="input-group" style={{ marginBottom: 20 }}>
              <label className="input-label" htmlFor="stream-select">{txt.stream}</label>
              <select id="stream-select" className="input" value={form.educationStream} onChange={e => set('educationStream', e.target.value)}
                style={{ cursor: 'pointer' }}>
                <option value="">Select your stream (optional but recommended)</option>
                {STREAMS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            {/* Work Style + Future Goal */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }} className="career-grid">
              <div className="input-group">
                <label className="input-label" htmlFor="workstyle-select">{txt.workStyle}</label>
                <select id="workstyle-select" className="input" value={form.preferredWorkStyle} onChange={e => set('preferredWorkStyle', e.target.value)}
                  style={{ cursor: 'pointer' }}>
                  {WORK_STYLES.map(s => <option key={s} value={s}>{s || 'Select work style (optional)'}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label className="input-label" htmlFor="goal-select">{txt.futureGoal}</label>
                <select id="goal-select" className="input" value={form.futureGoal} onChange={e => set('futureGoal', e.target.value)}
                  style={{ cursor: 'pointer' }}>
                  {FUTURE_GOALS.map(g => <option key={g} value={g}>{g || 'Select your goal (optional)'}</option>)}
                </select>
              </div>
            </div>

            {error && (
              <div style={{ color: 'var(--error)', fontSize: '0.85rem', marginBottom: 16, padding: '10px 14px', background: 'rgba(239,68,68,0.08)', borderRadius: 8, border: '1px solid rgba(239,68,68,0.2)' }}>
                ⚠️ {error}
              </div>
            )}

            <button className="btn btn-primary w-full btn-lg" id="predict-btn"
              onClick={handlePredict} disabled={loading} style={{ justifyContent: 'center' }}>
              {loading ? 'Analyzing your profile...' : txt.btn}
            </button>
          </div>

          {/* Loading animation */}
          {loading && (
            <div className="ai-thinking" style={{ marginBottom: 24 }}>
              <div className="thinking-dots"><span /><span /><span /></div>
              <span>{txt.thinking}</span>
            </div>
          )}

          {/* Results */}
          {result && (
            <div style={{ animation: 'fadeInUp 0.4s ease-out' }}>

              {/* Source badge */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                  {result.isFallback ? (
                    <span style={{ color: 'var(--warning)' }}>{txt.mock}</span>
                  ) : (
                    <span className="gradient-text">{txt.gemini}</span>
                  )}
                </div>
                {result.isFallback && result.fallbackReason && (
                  <div style={{ fontSize: '0.78rem', color: 'var(--warning)', padding: '6px 12px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 8 }}>
                    {result.fallbackReason}
                  </div>
                )}
              </div>

              {/* Student Profile Summary (from Gemini) */}
              {result.studentProfile && !result.isFallback && (
                <div className="glass-card" style={{ padding: '18px 22px', marginBottom: 20, borderColor: 'rgba(0,212,170,0.25)', background: 'rgba(0,212,170,0.04)' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--secondary)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.06em' }}>🎓 Your AI Profile Analysis</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
                    {[
                      { label: 'Stream', value: result.studentProfile.educationStream },
                      { label: 'Skills', value: result.studentProfile.skillsSummary },
                      { label: 'Interests', value: result.studentProfile.interestSummary },
                      { label: 'Direction', value: result.studentProfile.recommendedDirection },
                    ].filter(i => i.value).map((item, i) => (
                      <div key={i} style={{ padding: '8px 12px', background: 'rgba(255,255,255,0.04)', borderRadius: 8 }}>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-3)', fontWeight: 700, textTransform: 'uppercase' }}>{item.label}</div>
                        <div style={{ fontSize: '0.84rem', color: 'var(--text-2)', marginTop: 2 }}>{item.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Career Cards */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {(result.careers || []).map((career, i) => (
                  <CareerCard key={i} career={career} rank={i} txt={txt} />
                ))}
              </div>

              {/* Re-predict */}
              <div style={{ marginTop: 24, textAlign: 'center' }}>
                <button className="btn btn-secondary btn-sm" onClick={() => setResult(null)} id="retry-btn">
                  Try Different Inputs
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 640px) {
          .career-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}
