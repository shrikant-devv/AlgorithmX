import { useState, useEffect } from 'react'
import { recordActivity, detectSkillsFromText } from '../services/skillTracker'
import { checkUsage, recordUsage } from '../services/usageLimit'
import UpgradeModal from '../components/UpgradeModal'

// ─── Application Storage (localStorage fallback) ──────────────────────────────
const APPS_KEY = 'sb_applications_v1'

function loadApplications() {
  try { return JSON.parse(localStorage.getItem(APPS_KEY) || '[]') } catch { return [] }
}

function saveApplications(apps) {
  try { localStorage.setItem(APPS_KEY, JSON.stringify(apps)) } catch {}
}

function hasApplied(gigId) {
  return loadApplications().some(a => String(a.gigId) === String(gigId))
}

// ─── Constants ────────────────────────────────────────────────────────────────
const difficultyColor = {
  Beginner:     { bg: 'rgba(34,197,94,0.12)',  color: '#4ade80', border: 'rgba(34,197,94,0.3)' },
  Intermediate: { bg: 'rgba(245,158,11,0.12)', color: '#fbbf24', border: 'rgba(245,158,11,0.3)' },
  Advanced:     { bg: 'rgba(239,68,68,0.12)',   color: '#f87171', border: 'rgba(239,68,68,0.3)' },
}

const categoryIcon = {
  'Web Dev': '🌐', 'Data': '📊', 'Design': '🎨', 'Programming': '💻',
  'Marketing': '📣', 'Language': '🌍', 'Healthcare': '🏥', 'Teaching': '📐',
}

// ─── Gig Card ─────────────────────────────────────────────────────────────────
function GigCard({ gig, onSelect }) {
  const dc = difficultyColor[gig.difficulty] || difficultyColor.Beginner
  const alreadyApplied = hasApplied(gig.id)
  return (
    <div className="glass-card" id={`gig-${gig.id}`} onClick={() => onSelect(gig)}
      style={{ padding: 24, cursor: 'pointer', position: 'relative', overflow: 'hidden', transition: 'var(--transition)' }}
      onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.borderColor = 'rgba(108,99,255,0.4)' }}
      onMouseOut={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.borderColor = '' }}>
      {gig.hot && !alreadyApplied && (
        <div style={{ position: 'absolute', top: 12, right: 12 }}>
          <span className="badge badge-hot">🔥 HOT</span>
        </div>
      )}
      {alreadyApplied && (
        <div style={{ position: 'absolute', top: 12, right: 12 }}>
          <span style={{ padding: '3px 10px', borderRadius: 999, background: 'rgba(34,197,94,0.15)', color: '#16a34a', border: '1px solid rgba(34,197,94,0.3)', fontSize: '0.72rem', fontWeight: 700 }}>✅ Applied</span>
        </div>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
        <div style={{ fontSize: '2rem', width: 52, height: 52, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(108,99,255,0.1)', borderRadius: 12, flexShrink: 0 }}>{gig.icon}</div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 3 }}>{gig.title}</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.72rem', padding: '2px 8px', borderRadius: 6, background: dc.bg, color: dc.color, border: `1px solid ${dc.border}`, fontWeight: 600 }}>{gig.difficulty}</span>
            <span style={{ fontSize: '0.72rem', padding: '2px 8px', borderRadius: 6, background: 'rgba(108,99,255,0.1)', color: 'var(--primary-light)', border: '1px solid rgba(108,99,255,0.2)', fontWeight: 600 }}>{categoryIcon[gig.category] || '📁'} {gig.category}</span>
          </div>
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
        {gig.recruiter && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', color: 'var(--text-2)' }}>
            <span style={{ fontSize: '1.2rem' }}>{gig.recruiter.avatar}</span>
            <span>{gig.recruiter.name}</span>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── No Results ────────────────────────────────────────────────────────────────
function NoResults({ query }) {
  return (
    <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px 20px' }}>
      <div style={{ fontSize: '4rem', marginBottom: 16 }}>🔍</div>
      <h3 style={{ fontWeight: 800, marginBottom: 8, fontSize: '1.3rem' }}>No earning tasks found</h3>
      <p style={{ color: 'var(--text-2)', marginBottom: 8, maxWidth: 420, margin: '0 auto 16px' }}>
        We don't currently have any micro-earning gigs for <strong>"{query}"</strong>.
      </p>
      <p style={{ color: 'var(--text-3)', fontSize: '0.85rem', maxWidth: 400, margin: '0 auto 24px' }}>
        Try broader terms like <em>data, design, writing, programming</em> — or check back later as new gigs are added regularly!
      </p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
        {['💡 Data Entry', '🎨 Design', '✍️ Writing', '🌐 Web Dev', '📐 Tutoring', '🏥 Healthcare'].map(s => (
          <span key={s} className="skill-tag">{s}</span>
        ))}
      </div>
    </div>
  )
}

// ─── Gig Detail ───────────────────────────────────────────────────────────────
function GigDetail({ gig, onBack, onApply, applied, applyLoading }) {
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
            { label: 'Earning', value: gig.pay, icon: '', color: 'var(--secondary)' },
            { label: 'Duration', value: gig.duration, icon: '⏱', color: 'var(--primary-light)' },
            { label: 'Level', value: gig.difficulty, icon: '', color: dc.color },
          ].map((s, i) => (
            <div key={i} style={{ padding: 16, background: 'rgba(255,255,255,0.04)', borderRadius: 12, border: '1px solid var(--glass-border)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.4rem', marginBottom: 4 }}>{s.icon}</div>
              <div style={{ fontWeight: 800, fontSize: '1.05rem', color: s.color }}>{s.value}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-2)' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Recruiter Info */}
        {gig.recruiter && (
          <div style={{ marginBottom: 24, padding: '16px 20px', background: 'rgba(108,99,255,0.06)', borderRadius: 12, border: '1px solid rgba(108,99,255,0.2)', display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ fontSize: '2.2rem' }}>{gig.recruiter.avatar}</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{gig.recruiter.name}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-2)' }}>{gig.recruiter.role}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--primary-light)', marginTop: 2 }}>✉️ {gig.recruiter.contact}</div>
            </div>
            <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-3)', marginBottom: 2 }}>Posted by</div>
              <span className="badge badge-primary">Verified Recruiter ✓</span>
            </div>
          </div>
        )}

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

        {/* Skills */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ fontWeight: 700, color: 'var(--text-2)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 }}>🛠️ Skills Involved</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {gig.tags.map((t, i) => <span key={i} className="skill-tag">{t}</span>)}
          </div>
        </div>

        {/* Apply / Applied */}
        {applied ? (
          <div style={{ padding: '24px', background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 14 }}>
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>🎉</div>
              <div style={{ fontWeight: 700, color: 'var(--success)', fontSize: '1.1rem', marginBottom: 4 }}>Application Sent!</div>
              <div style={{ color: 'var(--text-2)', fontSize: '0.85rem' }}>
                {gig.recruiter ? `${gig.recruiter.name} will review your profile and reach out soon.` : 'The client will review your profile and get in touch.'}
              </div>
            </div>
            {gig.recruiter && (
              <div style={{ padding: '12px 16px', background: 'rgba(108,99,255,0.08)', borderRadius: 10, border: '1px solid rgba(108,99,255,0.2)', display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: '1.5rem' }}>{gig.recruiter.avatar}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>{gig.recruiter.name} · {gig.recruiter.role}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>💬 They'll contact you via your registered email</div>
                </div>
                <span className="badge badge-success">Notified ✓</span>
              </div>
            )}
            <div style={{ marginTop: 14, textAlign: 'center' }}>
              <a href="/dashboard" className="btn btn-secondary btn-sm">📋 View My Applications →</a>
            </div>
          </div>
        ) : (
          <button className="btn btn-accent btn-lg w-full" id="apply-btn-detail" onClick={onApply} disabled={applyLoading}>
            {applyLoading ? ' Submitting...' : ' Apply for This Task'}
          </button>
        )}
      </div>
    </div>
  )
}

// ─── Main Earn Page ────────────────────────────────────────────────────────────
export default function Earn({ lang }) {
  const [gigs, setGigs] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState(null)
  const [applied, setApplied] = useState(false)
  const [applyLoading, setApplyLoading] = useState(false)
  const [skills, setSkills] = useState('')
  const [recommended, setRecommended] = useState([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [view, setView] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [noResults, setNoResults] = useState(false)
  const [diffFilter, setDiffFilter] = useState('All Levels')
  const [showUpgrade, setShowUpgrade] = useState(false)
  const [usageInfo, setUsageInfo] = useState(null)

  const categories = ['All', 'Web Dev', 'Data', 'Design', 'Programming', 'Marketing', 'Language', 'Healthcare', 'Teaching']
  const difficulties = ['All Levels', 'Beginner', 'Intermediate', 'Advanced']

  useEffect(() => {
    // Track gig browsing as skill activity
    recordActivity('Browsing earning opportunities and gig tasks', 5)
    fetch('/api/gigs')
      .then(r => r.json())
      .then(d => { if (d.success) setGigs(d.gigs) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  // When selected gig changes, check if already applied (from localStorage)
  useEffect(() => {
    if (selected) {
      setApplied(hasApplied(selected.id))
    }
  }, [selected])

  const getRecommended = async () => {
    if (!skills.trim()) return
    setSearchLoading(true)
    setNoResults(false)
    setSearchQuery(skills.trim())
    // Track search as skill activity
    recordActivity(`Searching for gigs: ${skills}`, 5)
    try {
      const res = await fetch(`/api/gigs/recommended?skills=${encodeURIComponent(skills)}`)
      const d = await res.json()
      if (d.success) {
        setRecommended(d.gigs)
        setView('recommended')
        setNoResults(!d.matched || d.gigs.length === 0)
      }
    } catch {
      setNoResults(true)
    } finally {
      setSearchLoading(false)
    }
  }

  const filtered = gigs.filter(g => {
    const catOk = filter === 'All' || g.category === filter
    const diffOk = diffFilter === 'All Levels' || g.difficulty === diffFilter
    return catOk && diffOk
  })

  const displayGigs = view === 'recommended' ? recommended : filtered

  const handleApply = async () => {
    // Check usage limit
    const usage = checkUsage('earn')
    if (!usage.allowed) {
      setUsageInfo(usage)
      setShowUpgrade(true)
      return
    }

    if (hasApplied(selected.id)) {
      setApplied(true)
      return
    }

    setApplyLoading(true)
    try {
      // Record skill activity from gig title + tags
      const activityText = `${selected.title} ${selected.tags.join(' ')} ${selected.category} ${selected.description}`
      recordActivity(activityText, 60)

      // Save to localStorage FIRST (reliable, instant)
      const apps = loadApplications()
      const appId = `${selected.id}-${Date.now()}`
      const newApp = {
        id: appId,
        gigId: String(selected.id),
        title: selected.title,
        date: new Date().toISOString().split('T')[0],
        status: 'Pending',
        statusUpdated: new Date().toISOString(),
        recruiter: selected.recruiter || null,
        hasNewMessage: false,
        unreadCount: 0,
      }
      apps.push(newApp)
      saveApplications(apps)

      // Also try to save to backend (best-effort)
      try {
        await fetch('/api/user/update-xp', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: 'demo-user', xp: 60, activity: `Applied for Gig: ${selected.title}` })
        })
        await fetch('/api/user/apply', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: 'demo-user', gigId: String(selected.id), title: selected.title, recruiter: selected.recruiter || null })
        })
      } catch { /* backend save failed, localStorage is the source of truth */ }

      // Record usage
      recordUsage('earn')
      setApplied(true)
    } finally {
      setApplyLoading(false)
    }
  }

  const t = {
    en: { title: 'Micro-Earning Tasks', sub: 'Real freelance gigs based on your skill level. Start small, earn real money.', recommend: 'Find My Gigs', skills_ph: 'Search by skill or field (e.g. nursing, design, python, teaching...)' },
    hi: { title: 'माइक्रो-अर्निंग टास्क', sub: 'आपके कौशल के आधार पर असली फ्रीलांस काम।', recommend: 'मेरे लिए काम खोजें', skills_ph: 'कौशल या क्षेत्र खोजें (जैसे नर्सिंग, डिज़ाइन...)' },
    mr: { title: 'मायक्रो-अर्निंग कार्ये', sub: 'तुमच्या कौशल्यावर आधारित खरे फ्रीलान्स काम.', recommend: 'माझ्यासाठी काम शोधा', skills_ph: 'कौशल्य किंवा क्षेत्र शोधा...' },
  }
  const txt = t[lang] || t.en

  // Usage indicator for this page
  const usage = checkUsage('earn')

  if (selected) return (
    <div className="section" id="earn-page">
      <div className="container">
        {showUpgrade && <UpgradeModal feature="earn" usage={usageInfo} onClose={() => setShowUpgrade(false)} />}
        <GigDetail gig={selected} onBack={() => { setSelected(null); setApplied(false) }} onApply={handleApply} applied={applied} applyLoading={applyLoading} />
      </div>
    </div>
  )

  return (
    <div className="section" id="earn-page">
      {showUpgrade && <UpgradeModal feature="earn" usage={usageInfo} onClose={() => setShowUpgrade(false)} />}
      <div className="container">
        {/* Header */}
        <div className="page-header">
          <span className="badge badge-success mb-12"> Earn Real Money</span>
          <h1>{txt.title}</h1>
          <p>{txt.sub}</p>
        </div>

        {/* Usage indicator */}
        {usage.remaining <= 3 && (
          <div style={{ marginBottom: 24, padding: '12px 18px', background: usage.remaining === 0 ? 'rgba(239,68,68,0.08)' : 'rgba(245,158,11,0.08)', borderRadius: 12, border: `1px solid ${usage.remaining === 0 ? 'rgba(239,68,68,0.25)' : 'rgba(245,158,11,0.25)'}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ fontSize: '0.85rem', color: usage.remaining === 0 ? '#dc2626' : '#b45309' }}>
              {usage.remaining === 0 ? '🚫 Daily application limit reached' : `⚠️ ${usage.remaining} application${usage.remaining === 1 ? '' : 's'} remaining today`}
            </div>
            <button onClick={() => { setUsageInfo(usage); setShowUpgrade(true) }} style={{ padding: '6px 14px', borderRadius: 8, background: '#6c63ff', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '0.78rem', fontFamily: 'var(--font-main)' }}>
              ⚡ Upgrade
            </button>
          </div>
        )}

        {/* Stats bar */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 40 }}>
          {[
            { label: 'Available Gigs', value: gigs.length, icon: '', color: 'var(--primary-light)' },
            { label: 'Avg Earning', value: '₹800', icon: '', color: 'var(--secondary)' },
            { label: 'Beginner Friendly', value: `${gigs.filter(g=>g.difficulty==='Beginner').length}`, icon: '', color: 'var(--success)' },
            { label: 'Hot Tasks', value: `${gigs.filter(g=>g.hot).length}`, icon: '', color: 'var(--accent)' },
          ].map((s, i) => (
            <div key={i} className="glass-card" style={{ padding: '18px 20px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', marginBottom: 4 }}>{s.icon}</div>
              <div style={{ fontWeight: 900, fontSize: '1.4rem', color: s.color }}>{s.value}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-2)' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Smart Search */}
        <div className="glass-card" style={{ padding: 24, marginBottom: 32, borderColor: 'rgba(0,212,170,0.3)' }}>
          <div style={{ fontWeight: 700, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>🔍</span> Smart Gig Search
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 14 }}>
            Search any skill or field — nursing, teaching, design, coding, etc. Only shows real matching gigs.
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <input className="input" id="skills-earn-input" placeholder={txt.skills_ph}
              value={skills} onChange={e => setSkills(e.target.value)} style={{ flex: 1, minWidth: 220 }}
              onKeyDown={e => e.key === 'Enter' && getRecommended()} />
            <button className="btn btn-accent" id="recommend-btn" onClick={getRecommended} disabled={searchLoading}>
              {searchLoading ? '⏳ Searching...' : ` ${txt.recommend}`}
            </button>
            {view === 'recommended' && (
              <button className="btn btn-secondary" id="show-all-btn" onClick={() => { setView('all'); setNoResults(false); setSkills('') }}>✕ Show All</button>
            )}
          </div>
        </div>

        {/* Filters */}
        {view === 'all' && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
            {categories.map(c => (
              <button key={c} id={`filter-${c.replace(/\s/g,'-').toLowerCase()}`} onClick={() => setFilter(c)}
                className="btn btn-sm" style={{ background: filter === c ? 'var(--primary)' : 'var(--glass)', color: filter === c ? '#fff' : 'var(--text-2)', border: `1px solid ${filter === c ? 'var(--primary)' : 'var(--glass-border)'}` }}>
                {categoryIcon[c] || '🔘'} {c}
              </button>
            ))}
            <div style={{ width: 1, background: 'var(--glass-border)', margin: '0 4px' }} />
            {difficulties.map(d => (
              <button key={d} id={`diff-${d.toLowerCase().replace(/\s/g,'-')}`} onClick={() => setDiffFilter(d)}
                className="btn btn-sm" style={{ background: diffFilter === d ? 'rgba(0,212,170,0.2)' : 'var(--glass)', color: diffFilter === d ? 'var(--secondary)' : 'var(--text-2)', border: `1px solid ${diffFilter === d ? 'var(--secondary)' : 'var(--glass-border)'}` }}>
                {d}
              </button>
            ))}
          </div>
        )}

        {/* Count */}
        <div style={{ fontSize: '0.85rem', color: 'var(--text-2)', marginBottom: 20 }}>
          {view === 'recommended'
            ? (noResults ? `🔍 Searched for "${searchQuery}"` : `🎯 ${displayGigs.length} gigs matched for "${searchQuery}"`)
            : `📋 Showing ${displayGigs.length} tasks`}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="ai-thinking"><div className="thinking-dots"><span/><span/><span/></div><span>Loading opportunities...</span></div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
            {noResults
              ? <NoResults query={searchQuery} />
              : displayGigs.map(gig => <GigCard key={gig.id} gig={gig} onSelect={setSelected} />)
            }
          </div>
        )}

        {/* Bottom CTA */}
        <div className="glass-card" style={{ padding: 32, marginTop: 40, textAlign: 'center', background: 'linear-gradient(135deg, rgba(108,99,255,0.08), rgba(0,212,170,0.08))', borderColor: 'rgba(108,99,255,0.2)' }}>
          <div style={{ fontSize: '2rem', marginBottom: 8 }}></div>
          <h3 style={{ fontWeight: 800, marginBottom: 8 }}>Ready to Start Earning?</h3>
          <p style={{ color: 'var(--text-2)', marginBottom: 20, maxWidth: 480, margin: '0 auto 20px' }}>Build your skills using our AI tools, then apply to gigs and earn your first income!</p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="/learn" className="btn btn-primary"> Learn First</a>
            <a href="/roadmap" className="btn btn-secondary"> Get a Roadmap</a>
            <a href="/dashboard" className="btn btn-secondary"> My Applications</a>
          </div>
        </div>
      </div>
    </div>
  )
}
