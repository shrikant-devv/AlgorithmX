import { useState, useEffect } from 'react'
import { api } from '../services/lang'

const icons = { 'Web Development': '🌐', 'Python': '🐍', 'Data Analysis': '📊', 'UI/UX Design': '🎨' }
const activityIcons = { 'Completed Quiz': '🧠', 'Generated Roadmap': '🗺️', 'Resume Review': '📄', 'Career Prediction': '🎯', 'Notes Explained': '📖', 'Summary Created': '📝', 'Interview Round 1': '🎙️', 'Interview Round 2': '🎙️' }

export default function Dashboard({ lang }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchProgress = async () => {
    try {
      const data = await api.getProgress()
      if (data.success) setUser(data.user)
    } catch { }
    finally { setLoading(false) }
  }

  useEffect(() => { 
    fetchProgress()
    
    // Auto-refresh when user returns to the page
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchProgress()
      }
    }
    
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [])

  const t = {
    en: { title: 'Progress Dashboard', sub: 'Track your learning journey, XP, streaks & achievements.', level: 'Level', xpTo: 'XP to next level', streak: 'day streak', skills: 'Skill Progress', badges: 'Achievement Badges', activity: 'Recent Activity', tasks: 'Tasks Completed', refresh: 'Refresh' },
    hi: { title: 'प्रगति डैशबोर्ड', sub: 'अपनी सीखने की यात्रा, XP और उपलब्धियां ट्रैक करें।', level: 'स्तर', xpTo: 'अगले स्तर तक XP', streak: 'दिन की स्ट्रीक', skills: 'कौशल प्रगति', badges: 'उपलब्धि बैज', activity: 'हाल की गतिविधि', tasks: 'कार्य पूर्ण', refresh: 'रिफ्रेश' },
    mr: { title: 'प्रगती डॅशबोर्ड', sub: 'तुमची शिक्षण यात्रा, XP आणि यश ट्रॅक करा.', level: 'पातळी', xpTo: 'पुढील पातळीसाठी XP', streak: 'दिवस स्ट्रीक', skills: 'कौशल्य प्रगती', badges: 'यश बॅजेस', activity: 'अलीकडील क्रिया', tasks: 'कार्ये पूर्ण', refresh: 'रिफ्रेश' },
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

  return (
    <div className="section" id="dashboard-page">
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
            <div className="glass-card xp-card" id="xp-card" style={{ borderColor: 'rgba(108,99,255,0.3)' }}>
              <div className="xp-level gradient-text">{user.level}</div>
              <div className="xp-title">{txt.level}</div>
              <div className="level-badge">⭐ Level {user.level} Learner</div>
              <div style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 6 }}>
                  <span>{user.xp} XP</span><span>{user.xpToNextLevel} XP</span>
                </div>
                <div className="progress-bar"><div className="progress-fill" style={{ width: `${xpPercent}%` }} /></div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginTop: 4, textAlign: 'center' }}>{user.xpToNextLevel - user.xp} XP {txt.xpTo}</div>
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
          </div>

          {/* Right Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Skills */}
            <div className="glass-card p-24" id="skills-card">
              <div style={{ fontWeight: 700, marginBottom: 20, fontSize: '1rem' }}>🧠 {txt.skills}</div>
              <div className="skills-list">
                {Object.entries(user.skills).map(([name, pct], i) => (
                  <div key={i} className="skill-row" id={`skill-${i}`}>
                    <div className="skill-row-header">
                      <span className="skill-name">{icons[name] || '💡'} {name}</span>
                      <span className="skill-pct">{pct}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${pct}%`, animationDelay: `${i * 0.1}s` }} />
                    </div>
                  </div>
                ))}
              </div>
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
                ].map((action, i) => (
                  <a key={i} href={action.path} id={`quick-${action.label.replace(/\s/g,'-').toLowerCase()}`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '16px 12px', background: 'var(--glass)', border: `1px solid ${action.color}33`, borderRadius: 'var(--radius-md)', textDecoration: 'none', transition: 'var(--transition)', cursor: 'pointer' }}
                    onMouseOver={e => { e.currentTarget.style.borderColor = action.color; e.currentTarget.style.transform = 'translateY(-2px)' }}
                    onMouseOut={e => { e.currentTarget.style.borderColor = `${action.color}33`; e.currentTarget.style.transform = 'none' }}
                  >
                    <span style={{ fontSize: '1.4rem' }}>{action.icon}</span>
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: action.color }}>{action.label}</span>
                  </a>
                ))}
              </div>
            </div>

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
