import { useState, useEffect } from 'react'

const difficultyColor = {
  Beginner: { bg: 'rgba(34,197,94,0.12)', color: '#4ade80', border: 'rgba(34,197,94,0.3)' },
  Intermediate: { bg: 'rgba(245,158,11,0.12)', color: '#fbbf24', border: 'rgba(245,158,11,0.3)' },
  Advanced: { bg: 'rgba(239,68,68,0.12)', color: '#f87171', border: 'rgba(239,68,68,0.3)' },
}
const categoryIcon = { 'Web Dev': '🌐', 'Data': '📊', 'Design': '🎨', 'Programming': '💻', 'Marketing': '📣', 'Language': '🌍' }

function GigCard({ gig, onSelect }) {
  const dc = difficultyColor[gig.difficulty] || difficultyColor.Beginner
  return (
    <div className="glass-card" id={`gig-${gig.id}`} onClick={() => onSelect(gig)}
      style={{ padding: 24, cursor: 'pointer', position: 'relative', overflow: 'hidden', animationDelay: `${gig.id * 0.05}s` }}>
      {gig.hot && (
        <div style={{ position: 'absolute', top: 12, right: 12 }}>
          <span className="badge badge-hot">🔥 HOT</span>
        </div>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
        <div style={{ fontSize: '2rem', width: 52, height: 52, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(108,99,255,0.1)', borderRadius: 12 }}>{gig.icon}</div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 3 }}>{gig.title}</div>
          <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: 6, background: dc.bg, color: dc.color, border: `1px solid ${dc.border}`, fontWeight: 600 }}>{gig.difficulty}</span>
        </div>
      </div>
      <p style={{ fontSize: '0.84rem', color: 'var(--text-2)', marginBottom: 14, lineHeight: 1.6 }}>{gig.description}</p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
        {gig.tags.map((t, i) => <span key={i} className="skill-tag">{t}</span>)}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid var(--glass-border)' }}>
        <div>
          <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--secondary)' }}>{gig.pay}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>⏱️ {gig.duration}</div>
        </div>
        <button className="btn btn-primary btn-sm" id={`apply-gig-${gig.id}`} onClick={e => { e.stopPropagation(); onSelect(gig) }}>View Task →</button>
      </div>
    </div>
  )
}

function GigDetail({ gig, onBack, onApply, applied }) {
  const dc = difficultyColor[gig.difficulty] || difficultyColor.Beginner
  return (
    <div style={{ maxWidth: 760, margin: '0 auto', animation: 'fadeInUp 0.4s ease-out' }} id="gig-detail">
      <button className="btn btn-secondary btn-sm mb-24" id="back-btn" onClick={onBack}>← Back to Tasks</button>
      <div className="glass-card" style={{ padding: 32, borderColor: 'rgba(108,99,255,0.3)' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 24 }}>
          <div style={{ fontSize: '2.5rem', width: 64, height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(108,99,255,0.12)', borderRadius: 16, flexShrink: 0 }}>{gig.icon}</div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 900 }}>{gig.title}</h2>
              {gig.hot && <span className="badge badge-hot">🔥 HOT</span>}
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.78rem', padding: '3px 10px', borderRadius: 6, background: dc.bg, color: dc.color, border: `1px solid ${dc.border}`, fontWeight: 600 }}>{gig.difficulty}</span>
              <span className="badge badge-accent">📂 {gig.category}</span>
              <span className="badge badge-primary">🎯 {gig.skill}</span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 24 }}>
          {[
            { label: 'Earning', value: gig.pay, icon: '💰', color: 'var(--secondary)' },
            { label: 'Duration', value: gig.duration, icon: '⏱️', color: 'var(--primary-light)' },
            { label: 'Level', value: gig.difficulty, icon: '📈', color: dc.color },
          ].map((s, i) => (
            <div key={i} style={{ padding: 16, background: 'rgba(255,255,255,0.04)', borderRadius: 12, border: '1px solid var(--glass-border)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.4rem', marginBottom: 4 }}>{s.icon}</div>
              <div style={{ fontWeight: 800, fontSize: '1.05rem', color: s.color }}>{s.value}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-2)' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Description */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontWeight: 700, color: 'var(--text-2)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 }}>📋 Task Description</div>
          <p style={{ color: 'var(--text-2)', lineHeight: 1.8 }}>{gig.description}</p>
        </div>

        {/* Steps */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ fontWeight: 700, color: 'var(--text-2)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }}>🪜 Step-by-Step Guide</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {gig.steps.map((step, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px', background: 'rgba(255,255,255,0.03)', borderRadius: 10, border: '1px solid var(--glass-border)' }}>
                <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem', flexShrink: 0 }}>{i + 1}</div>
                <span style={{ color: 'var(--text-2)', fontSize: '0.9rem' }}>{step}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Skills needed */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ fontWeight: 700, color: 'var(--text-2)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 }}>🛠️ Skills Used</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {gig.tags.map((t, i) => <span key={i} className="skill-tag">{t}</span>)}
          </div>
        </div>

        {/* Apply */}
        {applied ? (
          <div style={{ padding: '20px 24px', background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 14, textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', marginBottom: 8 }}>🎉</div>
            <div style={{ fontWeight: 700, color: 'var(--success)', fontSize: '1.1rem', marginBottom: 4 }}>Application Sent!</div>
            <div style={{ color: 'var(--text-2)', fontSize: '0.85rem' }}>The client will review your profile and get in touch. Good luck!</div>
          </div>
        ) : (
          <button className="btn btn-accent btn-lg w-full" id="apply-btn-detail" onClick={onApply}>
            💰 Apply for This Task
          </button>
        )}
      </div>
    </div>
  )
}

export default function Earn({ lang }) {
  const [gigs, setGigs] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState(null)
  const [applied, setApplied] = useState(false)
  const [skills, setSkills] = useState('')
  const [recommended, setRecommended] = useState([])
  const [view, setView] = useState('all') // 'all' | 'recommended'

  const categories = ['All', 'Web Dev', 'Data', 'Design', 'Programming', 'Marketing', 'Language']
  const difficulties = ['All Levels', 'Beginner', 'Intermediate', 'Advanced']
  const [diffFilter, setDiffFilter] = useState('All Levels')

  useEffect(() => {
    fetch('/api/gigs')
      .then(r => r.json())
      .then(d => { if (d.success) setGigs(d.gigs) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const getRecommended = async () => {
    if (!skills.trim()) return
    const res = await fetch(`/api/gigs/recommended?skills=${encodeURIComponent(skills)}`)
    const d = await res.json()
    if (d.success) { setRecommended(d.gigs); setView('recommended') }
  }

  const filtered = gigs.filter(g => {
    const catOk = filter === 'All' || g.category === filter
    const diffOk = diffFilter === 'All Levels' || g.difficulty === diffFilter
    return catOk && diffOk
  })

  const displayGigs = view === 'recommended' ? recommended : filtered

  const handleApply = async () => {
    setApplied(true)
    // Award XP
    await fetch('/api/user/update-xp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: 'demo-user', xp: 60, activity: 'Applied for Gig' }) }).catch(() => {})
  }

  const t = {
    en: { title: 'Micro-Earning Tasks', sub: 'Real freelance gigs based on your skill level. Start small, earn real money.', recommend: 'Get Personalized Gigs', skills_ph: 'Enter your skills (e.g. HTML, Python, Design...)' },
    hi: { title: 'माइक्रो-अर्निंग टास्क', sub: 'आपके कौशल के आधार पर असली फ्रीलांस काम। छोटे से शुरू करें, असली पैसे कमाएं।', recommend: 'मेरे लिए काम खोजें', skills_ph: 'अपने कौशल दर्ज करें...' },
    mr: { title: 'मायक्रो-अर्निंग कार्ये', sub: 'तुमच्या कौशल्यावर आधारित खरे फ्रीलान्स काम. लहानातून सुरू करा.', recommend: 'माझ्यासाठी काम शोधा', skills_ph: 'तुमची कौशल्ये टाका...' },
  }
  const txt = t[lang] || t.en

  if (selected) return (
    <div className="section" id="earn-page">
      <div className="container">
        <GigDetail gig={selected} onBack={() => { setSelected(null); setApplied(false) }} onApply={handleApply} applied={applied} />
      </div>
    </div>
  )

  return (
    <div className="section" id="earn-page">
      <div className="container">
        {/* Header */}
        <div className="page-header">
          <span className="badge badge-success mb-12">💰 Earn Real Money</span>
          <h1>{txt.title}</h1>
          <p>{txt.sub}</p>
        </div>

        {/* Stats bar */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 40 }}>
          {[
            { label: 'Available Gigs', value: gigs.length, icon: '📋', color: 'var(--primary-light)' },
            { label: 'Avg Earning', value: '₹800', icon: '💰', color: 'var(--secondary)' },
            { label: 'Beginner Friendly', value: `${gigs.filter(g=>g.difficulty==='Beginner').length}`, icon: '🟢', color: 'var(--success)' },
            { label: 'Hot Tasks', value: `${gigs.filter(g=>g.hot).length}`, icon: '🔥', color: 'var(--accent)' },
          ].map((s, i) => (
            <div key={i} className="glass-card" style={{ padding: '18px 20px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', marginBottom: 4 }}>{s.icon}</div>
              <div style={{ fontWeight: 900, fontSize: '1.4rem', color: s.color }}>{s.value}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-2)' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Skill-based recommendation */}
        <div className="glass-card" style={{ padding: 24, marginBottom: 32, borderColor: 'rgba(0,212,170,0.3)' }}>
          <div style={{ fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}><span>🤖</span> AI-Matched Gigs for Your Skills</div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <input className="input" id="skills-earn-input" placeholder={txt.skills_ph} value={skills} onChange={e => setSkills(e.target.value)} style={{ flex: 1, minWidth: 220 }} onKeyDown={e => e.key === 'Enter' && getRecommended()} />
            <button className="btn btn-accent" id="recommend-btn" onClick={getRecommended}>🎯 {txt.recommend}</button>
            {view === 'recommended' && <button className="btn btn-secondary" id="show-all-btn" onClick={() => setView('all')}>Show All</button>}
          </div>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
          {categories.map(c => (
            <button key={c} id={`filter-${c.replace(' ','-').toLowerCase()}`} onClick={() => { setFilter(c); setView('all') }}
              className="btn btn-sm" style={{ background: filter === c && view !== 'recommended' ? 'var(--primary)' : 'var(--glass)', color: filter === c && view !== 'recommended' ? '#fff' : 'var(--text-2)', border: `1px solid ${filter === c && view !== 'recommended' ? 'var(--primary)' : 'var(--glass-border)'}` }}>
              {categoryIcon[c] || '🔘'} {c}
            </button>
          ))}
          <div style={{ width: 1, background: 'var(--glass-border)', margin: '0 4px' }} />
          {difficulties.map(d => (
            <button key={d} id={`diff-${d.toLowerCase().replace(' ','-')}`} onClick={() => setDiffFilter(d)}
              className="btn btn-sm" style={{ background: diffFilter === d ? 'rgba(0,212,170,0.2)' : 'var(--glass)', color: diffFilter === d ? 'var(--secondary)' : 'var(--text-2)', border: `1px solid ${diffFilter === d ? 'var(--secondary)' : 'var(--glass-border)'}` }}>
              {d}
            </button>
          ))}
        </div>

        {/* Count */}
        <div style={{ fontSize: '0.85rem', color: 'var(--text-2)', marginBottom: 20 }}>
          {view === 'recommended' ? `🎯 ${displayGigs.length} gigs matched to your skills` : `📋 Showing ${displayGigs.length} tasks`}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="ai-thinking"><div className="thinking-dots"><span/><span/><span/></div><span>Loading opportunities...</span></div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
            {displayGigs.map(gig => <GigCard key={gig.id} gig={gig} onSelect={setSelected} />)}
          </div>
        )}

        {/* Bottom CTA */}
        <div className="glass-card" style={{ padding: 32, marginTop: 40, textAlign: 'center', background: 'linear-gradient(135deg, rgba(108,99,255,0.08), rgba(0,212,170,0.08))', borderColor: 'rgba(108,99,255,0.2)' }}>
          <div style={{ fontSize: '2rem', marginBottom: 8 }}>🚀</div>
          <h3 style={{ fontWeight: 800, marginBottom: 8 }}>Ready to Start Earning?</h3>
          <p style={{ color: 'var(--text-2)', marginBottom: 20, maxWidth: 480, margin: '0 auto 20px' }}>Build your skills first using our AI Learning tools, then come back here to take on freelance gigs and earn your first income!</p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="/learn" className="btn btn-primary">📚 Learn First</a>
            <a href="/roadmap" className="btn btn-secondary">🗺️ Get a Roadmap</a>
          </div>
        </div>
      </div>
    </div>
  )
}
