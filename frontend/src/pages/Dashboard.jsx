import { useState, useEffect, useRef } from 'react'
import { api } from '../services/lang'
import { getTopSkills, recordActivity } from '../services/skillTracker'
import { getAllTodayUsage, FREE_LIMIT } from '../services/usageLimit'
import UpgradeModal from '../components/UpgradeModal'
import CertificateModal, { CERT_THRESHOLD } from '../components/CertificateModal'

// ─── Application Storage (shared with Earn.jsx via localStorage) ───────────────
const APPS_KEY = 'sb_applications_v1'
const MSGS_KEY = 'sb_messages_v1'

function loadApplications() {
  try { return JSON.parse(localStorage.getItem(APPS_KEY) || '[]') } catch { return [] }
}
function saveApplications(apps) {
  try { localStorage.setItem(APPS_KEY, JSON.stringify(apps)) } catch {}
}
function loadMessages(appId) {
  try {
    const all = JSON.parse(localStorage.getItem(MSGS_KEY) || '{}')
    return all[appId] || []
  } catch { return [] }
}
function saveMessage(appId, msg) {
  try {
    const all = JSON.parse(localStorage.getItem(MSGS_KEY) || '{}')
    if (!all[appId]) all[appId] = []
    all[appId].push(msg)
    localStorage.setItem(MSGS_KEY, JSON.stringify(all))
  } catch {}
}
function markMessagesRead(appId) {
  const apps = loadApplications()
  const app = apps.find(a => a.id === appId)
  if (app) { app.unreadCount = 0; app.hasNewMessage = false; saveApplications(apps) }
}
function addMessageToApp(appId, msg) {
  saveMessage(appId, msg)
  // Update unread count
  const apps = loadApplications()
  const app = apps.find(a => a.id === appId)
  if (app) { app.unreadCount = (app.unreadCount || 0) + 1; app.hasNewMessage = true; saveApplications(apps) }
}

// ─── Recruiter simulation (runs in frontend since backend resets) ──────────────
const STATUS_MANAGED = new Set() // prevent double-firing
function simulateRecruiterForApp(app) {
  if (STATUS_MANAGED.has(app.id)) return
  STATUS_MANAGED.add(app.id)

  if (app.status === 'Pending') {
    // After 10s → Under Review
    setTimeout(() => {
      const apps = loadApplications()
      const a = apps.find(x => x.id === app.id)
      if (a && a.status === 'Pending') {
        a.status = 'Under Review'
        a.statusUpdated = new Date().toISOString()
        saveApplications(apps)
        const msg = {
          from: 'recruiter',
          senderName: a.recruiter?.name || 'Recruiter',
          text: `Hi! We received your application for "${a.title}". We'll review your profile and get back to you shortly. 👋`,
          time: new Date().toISOString(),
        }
        addMessageToApp(app.id, msg)
      }
    }, 10000)
    // After 50s → Accepted
    setTimeout(() => {
      const apps = loadApplications()
      const a = apps.find(x => x.id === app.id)
      if (a && a.status === 'Under Review') {
        a.status = 'Accepted'
        a.statusUpdated = new Date().toISOString()
        saveApplications(apps)
        const msg = {
          from: 'recruiter',
          senderName: a.recruiter?.name || 'Recruiter',
          text: `🎉 Great news! We'd love to work with you on this task. Please reply with your availability so we can get started!`,
          time: new Date().toISOString(),
        }
        addMessageToApp(app.id, msg)
      }
    }, 50000)
  }
}

// ─── Activity icons ───────────────────────────────────────────────────────────
const activityIcons = {
  'Completed Quiz': '🧠', 'Generated Roadmap': '🗺️', 'Resume Review': '📄',
  'Career Prediction': '🎯', 'Notes Explained': '📖', 'Summary Created': '📝',
  'Interview Round 1': '🎙️', 'Interview Round 2': '🎙️',
}

const statusStyle = {
  Pending:        { bg: 'rgba(245,158,11,0.15)', color: '#d97706', border: 'rgba(245,158,11,0.3)',   icon: '⏳' },
  'Under Review': { bg: 'rgba(108,99,255,0.15)', color: '#7c3aed', border: 'rgba(108,99,255,0.3)',   icon: '👀' },
  Accepted:       { bg: 'rgba(34,197,94,0.15)',  color: '#16a34a', border: 'rgba(34,197,94,0.3)',    icon: '✅' },
  Rejected:       { bg: 'rgba(239,68,68,0.15)',  color: '#dc2626', border: 'rgba(239,68,68,0.3)',    icon: '❌' },
}

// ─── Chat Modal ───────────────────────────────────────────────────────────────
function ChatModal({ app, onClose, onMessagesRead }) {
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef(null)
  const pollRef = useRef(null)

  const loadMsgs = () => {
    const msgs = loadMessages(app.id)
    setMessages([...msgs])
  }

  useEffect(() => {
    markMessagesRead(app.id)
    onMessagesRead?.()
    loadMsgs()
    pollRef.current = setInterval(loadMsgs, 3000)
    return () => clearInterval(pollRef.current)
  }, [app.id])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const RECRUITER_REPLIES = [
    'Thanks for reaching out! We\'ll get back to you shortly. 😊',
    'Got your message! Could you share your portfolio or any past work?',
    'Perfect! We\'d love to discuss further. Are you available for a 15-minute call?',
    'Great to hear from you! We\'ll review and get back within 24 hours.',
    'Thanks! Please share any relevant experience you have with this kind of work.',
  ]

  const sendMessage = () => {
    if (!text.trim() || sending) return
    setSending(true)
    const msg = { from: 'student', senderName: 'You', text: text.trim(), time: new Date().toISOString() }
    saveMessage(app.id, msg)
    setText('')
    setMessages(m => [...m, msg])
    // Simulate recruiter reply after 4s
    if (app.recruiter) {
      setTimeout(() => {
        const reply = {
          from: 'recruiter',
          senderName: app.recruiter.name,
          text: RECRUITER_REPLIES[Math.floor(Math.random() * RECRUITER_REPLIES.length)],
          time: new Date().toISOString(),
        }
        saveMessage(app.id, reply)
        setMessages(m => [...m, reply])
      }, 4000 + Math.random() * 2000)
    }
    setSending(false)
  }

  const formatTime = iso => {
    try { return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) } catch { return '' }
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        width: '100%', maxWidth: 520, maxHeight: '82vh',
        background: '#fff', border: '1px solid rgba(108,99,255,0.25)',
        borderRadius: 20, display: 'flex', flexDirection: 'column', overflow: 'hidden',
        boxShadow: '0 24px 80px rgba(0,0,0,0.2)',
      }}>
        {/* Header */}
        <div style={{ padding: '14px 20px', borderBottom: '1px solid #eee', background: 'linear-gradient(135deg, rgba(108,99,255,0.08),rgba(108,99,255,0.03))', display: 'flex', alignItems: 'center', gap: 12 }}>
          {app.recruiter && <span style={{ fontSize: '2rem' }}>{app.recruiter.avatar}</span>}
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{app.recruiter?.name || 'Recruiter'}</div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{app.recruiter?.role || 'Client'} · Re: {app.title}</div>
          </div>
          <button onClick={onClose} style={{ background: '#f3f4f6', border: 'none', borderRadius: 8, color: '#374151', cursor: 'pointer', padding: '6px 12px', fontSize: '0.82rem', fontWeight: 600 }}>✕ Close</button>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {messages.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
              <div style={{ fontSize: '3rem', marginBottom: 10 }}>💬</div>
              <div style={{ fontWeight: 600, marginBottom: 6, color: '#111827' }}>No messages yet</div>
              <div style={{ fontSize: '0.82rem', color: '#6b7280' }}>
                Send a message to start the conversation with {app.recruiter?.name || 'the recruiter'}!
              </div>
              <div style={{ marginTop: 14, fontSize: '0.78rem', color: '#9ca3af', background: '#f9fafb', padding: '10px 14px', borderRadius: 10, border: '1px solid #e5e7eb' }}>
                💡 Demo: Recruiter auto-replies within ~5 seconds
              </div>
            </div>
          ) : (
            messages.map((msg, i) => {
              const isMe = msg.from === 'student'
              return (
                <div key={i} style={{ display: 'flex', flexDirection: isMe ? 'row-reverse' : 'row', gap: 8, alignItems: 'flex-end' }}>
                  <div style={{ width: 30, height: 30, borderRadius: '50%', background: isMe ? 'linear-gradient(135deg, #6c63ff, #0ea5e9)' : '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', flexShrink: 0 }}>
                    {isMe ? '🎓' : (app.recruiter?.avatar || '👤')}
                  </div>
                  <div style={{ maxWidth: '72%' }}>
                    <div style={{
                      padding: '10px 14px', fontSize: '0.88rem', lineHeight: 1.5,
                      borderRadius: isMe ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                      background: isMe ? 'linear-gradient(135deg, #6c63ff, #4f46e5)' : '#f3f4f6',
                      color: isMe ? '#fff' : '#111827',
                    }}>{msg.text}</div>
                    <div style={{ fontSize: '0.68rem', color: '#9ca3af', marginTop: 3, textAlign: isMe ? 'right' : 'left', padding: '0 4px' }}>
                      {formatTime(msg.time)}
                    </div>
                  </div>
                </div>
              )
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={{ padding: '12px 16px', borderTop: '1px solid #eee', display: 'flex', gap: 10 }}>
          <input value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendMessage()}
            placeholder="Type your message..." className="input"
            style={{ flex: 1, padding: '10px 14px', fontSize: '0.88rem' }} />
          <button onClick={sendMessage} disabled={!text.trim()} id="send-msg-btn"
            style={{ padding: '10px 18px', background: '#6c63ff', color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 700, fontSize: '0.88rem', fontFamily: 'var(--font-main)', flexShrink: 0, opacity: text.trim() ? 1 : 0.5 }}>
            Send →
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Applications Section ─────────────────────────────────────────────────────
function ApplicationsSection({ applications, onRefresh }) {
  const [chatApp, setChatApp] = useState(null)

  // Kick off recruiter simulation for pending apps
  useEffect(() => {
    applications.filter(a => a.status === 'Pending').forEach(simulateRecruiterForApp)
  }, [applications])

  if (applications.length === 0) return (
    <div style={{ textAlign: 'center', padding: '32px 16px' }}>
      <div style={{ fontSize: '3rem', marginBottom: 10 }}>📋</div>
      <div style={{ fontWeight: 600, marginBottom: 6 }}>No applications yet</div>
      <div style={{ color: 'var(--text-2)', fontSize: '0.85rem', marginBottom: 16 }}>
        Apply to gigs on the Earn page to see them here with live status updates!
      </div>
      <a href="/earn" id="go-earn-btn" className="btn btn-accent btn-sm">💰 Browse Gigs →</a>
    </div>
  )

  return (
    <>
      {chatApp && (
        <ChatModal
          app={chatApp}
          onClose={() => { setChatApp(null); onRefresh() }}
          onMessagesRead={onRefresh}
        />
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {applications.map((app, i) => {
          const st = statusStyle[app.status] || statusStyle.Pending
          const steps = ['Pending', 'Under Review', 'Accepted']
          const currentIdx = steps.indexOf(app.status)
          return (
            <div key={app.id} id={`app-row-${i}`} style={{
              padding: '14px 16px', background: '#fafafa',
              borderRadius: 12, border: `1px solid ${app.unreadCount > 0 ? 'rgba(108,99,255,0.4)' : '#e5e7eb'}`,
              transition: 'all 0.2s',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
                {/* Left */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{app.title}</div>
                  <div style={{ fontSize: '0.75rem', color: '#6b7280', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span>📅 {app.date}</span>
                    {app.recruiter && <span>{app.recruiter.avatar} {app.recruiter.name}</span>}
                  </div>
                </div>
                {/* Right */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 999, background: st.bg, color: st.color, border: `1px solid ${st.border}`, fontSize: '0.72rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
                    {st.icon} {app.status}
                  </span>
                  {app.recruiter && (
                    <button id={`chat-btn-${i}`} onClick={() => setChatApp(app)}
                      style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 12px', borderRadius: 8, background: 'rgba(108,99,255,0.1)', border: '1px solid rgba(108,99,255,0.25)', color: '#4f46e5', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 700, fontFamily: 'var(--font-main)', whiteSpace: 'nowrap' }}
                      onMouseOver={e => e.currentTarget.style.background = 'rgba(108,99,255,0.2)'}
                      onMouseOut={e => e.currentTarget.style.background = 'rgba(108,99,255,0.1)'}>
                      💬 Chat
                      {app.unreadCount > 0 && (
                        <span style={{ position: 'absolute', top: -5, right: -5, width: 16, height: 16, borderRadius: '50%', background: '#ef4444', color: '#fff', fontSize: '0.62rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {app.unreadCount}
                        </span>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Status progress bar */}
              <div style={{ marginTop: 12, display: 'flex', gap: 0 }}>
                {steps.map((step, idx) => {
                  const isActive = idx <= currentIdx && app.status !== 'Rejected'
                  return (
                    <div key={step} style={{ flex: 1 }}>
                      <div style={{ height: 3, background: isActive ? st.color : '#e5e7eb', borderRadius: idx === 0 ? '4px 0 0 4px' : idx === 2 ? '0 4px 4px 0' : 0, transition: 'background 0.5s' }} />
                      <div style={{ fontSize: '0.62rem', color: isActive ? st.color : '#9ca3af', marginTop: 4, fontWeight: isActive ? 700 : 400, textAlign: idx === 0 ? 'left' : idx === 2 ? 'right' : 'center' }}>{step}</div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}

// ─── Usage Overview Widget ────────────────────────────────────────────────────
function UsageWidget({ onUpgradeClick }) {
  const usages = getAllTodayUsage()
  const totalUsed = usages.reduce((s, u) => s + u.count, 0)
  const totalLimit = usages.length * FREE_LIMIT
  const pct = Math.min((totalUsed / totalLimit) * 100, 100)
  const isHigh = pct >= 75

  return (
    <div className="glass-card p-24" id="usage-card" style={{ borderColor: isHigh ? 'rgba(239,68,68,0.25)' : undefined }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
          {isHigh ? '🚨' : '⚡'} Today's AI Usage
        </div>
        <button onClick={onUpgradeClick} style={{ padding: '4px 12px', borderRadius: 8, background: 'linear-gradient(135deg, #6c63ff, #4f46e5)', color: '#fff', border: 'none', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700, fontFamily: 'var(--font-main)' }}>
          🚀 Upgrade
        </button>
      </div>
      {usages.map(u => u.count > 0 && (
        <div key={u.key} style={{ marginBottom: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-2)', marginBottom: 4 }}>
            <span>{u.name}</span>
            <span style={{ fontWeight: 600, color: u.count >= u.limit ? '#ef4444' : 'var(--text-1)' }}>{u.count}/{u.limit}</span>
          </div>
          <div style={{ height: 5, background: '#e5e7eb', borderRadius: 999, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${u.pct}%`, borderRadius: 999, background: u.count >= u.limit ? 'linear-gradient(90deg,#f87171,#ef4444)' : 'linear-gradient(90deg,#6c63ff,#0ea5e9)', transition: 'width 0.5s' }} />
          </div>
        </div>
      ))}
      {usages.every(u => u.count === 0) && (
        <div style={{ fontSize: '0.82rem', color: 'var(--text-3)', textAlign: 'center', padding: '8px 0' }}>No features used today yet</div>
      )}
      <div style={{ marginTop: 10, fontSize: '0.75rem', color: 'var(--text-3)', textAlign: 'center' }}>
        Free plan: {FREE_LIMIT} uses/feature/day · Resets at midnight
      </div>
    </div>
  )
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
export default function Dashboard({ lang }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [applications, setApplications] = useState([])
  const [dynamicSkills, setDynamicSkills] = useState([])
  const [showUpgrade, setShowUpgrade] = useState(false)
  const [certSkill, setCertSkill] = useState(null)

  const refreshApplications = () => setApplications([...loadApplications()])

  const fetchProgress = async () => {
    try {
      const data = await api.getProgress()
      if (data.success) setUser(data.user)
    } catch { }
    finally { setLoading(false) }
    refreshApplications()
    setDynamicSkills(getTopSkills(5))
  }

  useEffect(() => {
    fetchProgress()
    recordActivity('Viewing dashboard and progress', 2)
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshApplications()
        setDynamicSkills(getTopSkills(5))
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)
    const poll = setInterval(() => {
      refreshApplications()
      setDynamicSkills(getTopSkills(5))
    }, 5000)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility)
      clearInterval(poll)
    }
  }, [])

  const t = {
    en: { title: 'Progress Dashboard', sub: 'Track your learning journey, XP, streaks & achievements.', level: 'Level', xpTo: 'XP to next level', streak: 'day streak', skills: 'Your Skill Progress', badges: 'Achievement Badges', activity: 'Recent Activity', tasks: 'Tasks Completed', refresh: 'Refresh' },
    hi: { title: 'प्रगति डैशबोर्ड', sub: 'अपनी सीखने की यात्रा, XP और उपलब्धियां ट्रैक करें।', level: 'स्तर', xpTo: 'अगले स्तर तक XP', streak: 'दिन की स्ट्रीक', skills: 'आपका कौशल प्रगति', badges: 'उपलब्धि बैज', activity: 'हाल की गतिविधि', tasks: 'कार्य पूर्ण', refresh: 'रिफ्रेश' },
    mr: { title: 'प्रगती डॅशबोर्ड', sub: 'तुमची शिक्षण यात्रा, XP आणि यश ट्रॅक करा.', level: 'पातळी', xpTo: 'पुढील पातळीसाठी XP', streak: 'दिवस स्ट्रीक', skills: 'तुमची कौशल्य प्रगती', badges: 'यश बॅजेस', activity: 'अलीकडील क्रिया', tasks: 'कार्ये पूर्ण', refresh: 'रिफ्रेश' },
  }
  const txt = t[lang] || t.en

  if (loading) return (
    <div className="section"><div className="container text-center">
      <div className="ai-thinking" style={{ maxWidth: 400, margin: '80px auto' }}>
        <div className="thinking-dots"><span/><span/><span/></div>
        <span>Loading your dashboard...</span>
      </div>
    </div></div>
  )

  if (!user) return (
    <div className="section"><div className="container text-center" style={{ padding: '80px 0' }}>
      <div style={{ fontSize: '3rem', marginBottom: 12 }}>⚠️</div>
      <div style={{ fontWeight: 700, marginBottom: 8 }}>Cannot connect to backend</div>
      <div style={{ color: 'var(--text-2)', marginBottom: 20 }}>Make sure the backend server is running on port 3001</div>
      <button className="btn btn-primary" onClick={fetchProgress}>🔄 Retry</button>
    </div></div>
  )

  const xpPercent = Math.round((user.xp / user.xpToNextLevel) * 100)
  const tasksPercent = Math.round((user.completedTasks / user.totalTasks) * 100)
  const unreadTotal = applications.reduce((s, a) => s + (a.unreadCount || 0), 0)

  return (
    <div className="section" id="dashboard-page">
      {showUpgrade && <UpgradeModal feature="career" usage={null} onClose={() => setShowUpgrade(false)} />}
      {certSkill && <CertificateModal skill={certSkill} userName={user.name} onClose={() => setCertSkill(null)} />}
      <div className="container">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <span className="badge badge-primary mb-12">📊 {txt.title}</span>
            <h1 style={{ fontSize: '2rem', fontWeight: 900, marginTop: 8 }}>Welcome back, <span className="gradient-text">{user.name}!</span></h1>
            <p style={{ color: 'var(--text-2)' }}>{txt.sub}</p>
          </div>
          <button className="btn btn-secondary" id="refresh-btn" onClick={fetchProgress}>🔄 {txt.refresh}</button>
        </div>

        <div className="dashboard-grid">
          {/* Left Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* XP Card */}
            <div className="glass-card xp-card" id="xp-card">
              {/* Level Ring */}
              <div className="xp-level-ring">
                <div className="xp-level">{user.level}</div>
                <div className="xp-title">{txt.level}</div>
              </div>
              <div className="level-badge">⭐ Level {user.level} Learner</div>

              {/* XP Progress */}
              <div style={{ marginBottom: 18, textAlign: 'left' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: 8 }}>
                  <span style={{ color: 'var(--primary)' }}>{user.xp} XP earned</span>
                  <span>{user.xpToNextLevel} XP max</span>
                </div>
                <div className="progress-bar" style={{ height: 10 }}>
                  <div className="progress-fill" style={{ width: `${xpPercent}%` }} />
                </div>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-3)', marginTop: 6, textAlign: 'center' }}>
                  🎯 <strong style={{ color: 'var(--text-2)' }}>{user.xpToNextLevel - user.xp} XP</strong> {txt.xpTo}
                </div>
              </div>

              <div className="streak-row">🔥 {user.streak} {txt.streak}</div>
            </div>

            {/* Task Progress */}
            <div className="glass-card p-24" id="task-card">
              <div style={{ fontWeight: 700, marginBottom: 16, fontSize: '1rem' }}>✅ {txt.tasks}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.85rem', color: 'var(--text-2)' }}>
                <span>{user.completedTasks} done</span><span>{user.totalTasks} total</span>
              </div>
              <div className="progress-bar mb-12"><div className="progress-fill" style={{ width: `${tasksPercent}%` }} /></div>
              <div style={{ textAlign: 'center', fontSize: '2rem', fontWeight: 900, color: 'var(--secondary)' }}>{tasksPercent}%</div>
              <div style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-2)' }}>Completion Rate</div>
            </div>

            {/* Badges */}
            <div className="glass-card p-24" id="badges-card">
              <div style={{ fontWeight: 700, marginBottom: 16 }}>🏅 {txt.badges}</div>
              <div className="badges-grid">
                {user.badges.map((b, i) => (
                  <div key={i} className="badge-item" id={`badge-${i}`}>{b}</div>
                ))}
              </div>
            </div>

            {/* Usage Widget */}
            <UsageWidget onUpgradeClick={() => setShowUpgrade(true)} />
          </div>

          {/* Right Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Dynamic Skill Progress */}
            <div className="glass-card p-24" id="skills-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                <div style={{ fontWeight: 700, fontSize: '1rem' }}>🧠 {txt.skills}</div>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-3)', background: '#f3f4f6', padding: '3px 8px', borderRadius: 6, border: '1px solid #e5e7eb' }}>Based on your activity</span>
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-3)', marginBottom: 16 }}>
                Updates as you use features, apply to gigs, and explore the platform.
              </div>
              {dynamicSkills.length > 0 ? (
                <div className="skills-list">
                  {dynamicSkills.map((skill, i) => {
                    const earned = skill.pct >= CERT_THRESHOLD
                    return (
                      <div key={i} className="skill-row" id={`skill-${i}`}>
                        <div className="skill-row-header">
                          <span className="skill-name">{skill.icon} {skill.name}</span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span className="skill-pct" style={{ color: skill.color }}>{skill.pct}%</span>
                            {earned && (
                              <button
                                id={`cert-btn-${i}`}
                                onClick={() => setCertSkill(skill)}
                                title="Download your certificate!"
                                style={{
                                  padding: '2px 8px', borderRadius: 6, border: 'none',
                                  background: `linear-gradient(135deg, ${skill.color}cc, ${skill.color})`,
                                  color: '#fff', cursor: 'pointer', fontSize: '0.67rem',
                                  fontWeight: 800, fontFamily: 'var(--font-main)',
                                  display: 'flex', alignItems: 'center', gap: 3,
                                  boxShadow: `0 2px 8px ${skill.color}44`,
                                  animation: 'fadeInUp 0.3s ease',
                                }}
                                onMouseOver={e => e.currentTarget.style.opacity = '0.85'}
                                onMouseOut={e => e.currentTarget.style.opacity = '1'}>
                                🎓 Certificate
                              </button>
                            )}
                          </div>
                        </div>
                        <div style={{ position: 'relative' }}>
                          <div className="progress-bar">
                            <div className="progress-fill" style={{ width: `${skill.pct}%`, background: `linear-gradient(90deg, ${skill.color}cc, ${skill.color})`, animationDelay: `${i * 0.1}s` }} />
                          </div>
                          {/* Cert threshold marker */}
                          <div style={{
                            position: 'absolute', top: -3, left: `${CERT_THRESHOLD}%`,
                            transform: 'translateX(-50%)',
                            width: 2, height: 14, background: '#ffd93d',
                            borderRadius: 2, opacity: 0.7,
                          }} title={`${CERT_THRESHOLD}% = Certificate unlocked`} />
                        </div>
                        {!earned && (
                          <div style={{ fontSize: '0.67rem', color: 'var(--text-3)', marginTop: 3 }}>
                            🎓 {CERT_THRESHOLD - skill.pct}% more to earn certificate
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-3)', fontSize: '0.85rem' }}>
                  <div style={{ fontSize: '2rem', marginBottom: 8 }}>🚀</div>
                  Use AI features, apply to gigs, and explore the platform to build your skill profile!
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="glass-card p-24" id="quick-actions-card">
              <div style={{ fontWeight: 700, marginBottom: 16 }}>⚡ Quick Actions</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {[
                  { icon: '🎯', label: 'Career Path', path: '/career', color: 'var(--primary)' },
                  { icon: '🗺️', label: 'New Roadmap', path: '/roadmap', color: 'var(--secondary)' },
                  { icon: '📚', label: 'Study Notes', path: '/learn', color: 'var(--accent2)' },
                  { icon: '🎙️', label: 'Mock Interview', path: '/coach', color: 'var(--accent)' },
                  { icon: '💰', label: 'Earn Tasks', path: '/earn', color: '#16a34a' },
                ].map((action, i) => (
                  <a key={i} href={action.path} id={`quick-${action.label.replace(/\s/g,'-').toLowerCase()}`}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '16px 12px', background: 'var(--glass)', border: `1px solid ${action.color}33`, borderRadius: 'var(--radius-md)', textDecoration: 'none', transition: 'var(--transition)', cursor: 'pointer' }}
                    onMouseOver={e => { e.currentTarget.style.borderColor = action.color; e.currentTarget.style.transform = 'translateY(-2px)' }}
                    onMouseOut={e => { e.currentTarget.style.borderColor = `${action.color}33`; e.currentTarget.style.transform = 'none' }}>
                    <span style={{ fontSize: '1.4rem' }}>{action.icon}</span>
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: action.color }}>{action.label}</span>
                  </a>
                ))}
              </div>
            </div>

            {/* My Applications */}
            <div className="glass-card p-24" id="applications-card" style={{ borderColor: unreadTotal > 0 ? 'rgba(108,99,255,0.35)' : undefined }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontWeight: 700 }}>📋 My Applications</span>
                  {applications.length > 0 && (
                    <span style={{ padding: '2px 8px', borderRadius: 999, background: 'rgba(108,99,255,0.12)', color: '#4f46e5', border: '1px solid rgba(108,99,255,0.2)', fontSize: '0.72rem', fontWeight: 700 }}>
                      {applications.length}
                    </span>
                  )}
                  {unreadTotal > 0 && (
                    <span style={{ padding: '2px 8px', borderRadius: 999, background: 'rgba(239,68,68,0.12)', color: '#dc2626', border: '1px solid rgba(239,68,68,0.25)', fontSize: '0.72rem', fontWeight: 700 }}>
                      {unreadTotal} new 💬
                    </span>
                  )}
                </div>
                <a href="/earn" style={{ fontSize: '0.78rem', color: 'var(--primary-light)', textDecoration: 'none', fontWeight: 600 }}>+ Apply More</a>
              </div>
              <ApplicationsSection applications={applications} onRefresh={refreshApplications} />
            </div>

            {/* Recruiter flow info */}
            {applications.length > 0 && (
              <div style={{ padding: '16px 20px', background: '#f0fdf4', borderRadius: 14, border: '1px solid #bbf7d0' }}>
                <div style={{ fontWeight: 700, marginBottom: 6, fontSize: '0.88rem', color: '#15803d' }}>💬 How Recruiter Connection Works</div>
                <div style={{ fontSize: '0.8rem', color: '#166534', lineHeight: 1.7 }}>
                  1. You apply → recruiter gets notified automatically.<br/>
                  2. Status moves to <strong>Under Review</strong> — recruiter sends intro message.<br/>
                  3. Once <strong>Accepted</strong>, use <strong>💬 Chat</strong> to communicate directly.<br/>
                  4. Agree on deliverables, timeline & payment via chat.
                </div>
              </div>
            )}

            {/* Recent Activity */}
            <div className="glass-card p-24" id="activity-card">
              <div style={{ fontWeight: 700, marginBottom: 16 }}>📅 {txt.activity}</div>
              <div className="activity-feed">
                {user.recentActivity.slice(0, 5).map((a, i) => (
                  <div key={i} className="activity-item" id={`activity-${i}`}>
                    <div className="activity-icon">{activityIcons[a.action] || '⚡'}</div>
                    <div className="activity-text">
                      <div className="activity-action">{a.action}</div>
                      <div className="activity-topic">{a.topic}</div>
                    </div>
                    <div className="activity-meta">
                      <div className="activity-xp">+{a.xp} XP</div>
                      <div className="activity-time">{a.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
