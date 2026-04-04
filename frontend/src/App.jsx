import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from 'react-router-dom'
import { useState } from 'react'
import Landing from './pages/Landing'
import Career from './pages/Career'
import Roadmap from './pages/Roadmap'
import Learn from './pages/Learn'
import Coach from './pages/Coach'
import Dashboard from './pages/Dashboard'
import Earn from './pages/Earn'
import Login from './pages/Login'
import Pricing from './pages/Pricing'

import { LangProvider } from './services/lang'
import { AuthProvider, useAuth } from './context/AuthContext'

const navItems = [
  { path: '/',         label: { en: 'Home',      hi: 'होम',       mr: 'मुखपृष्ठ' } },
  { path: '/career',   label: { en: 'Career',    hi: 'करियर',     mr: 'करिअर'   } },
  { path: '/roadmap',  label: { en: 'Roadmap',   hi: 'रोडमैप',    mr: 'रोडमॅप'  } },
  { path: '/learn',    label: { en: 'Learn',     hi: 'सीखें',     mr: 'शिका'    } },
  { path: '/coach',    label: { en: 'Coach',     hi: 'कोच',       mr: 'प्रशिक्षक'} },
  { path: '/earn',     label: { en: 'Earn',      hi: 'कमाएं',     mr: 'कमवा'    } },
  { path: '/dashboard',label: { en: 'Dashboard', hi: 'डैशबोर्ड',  mr: 'डॅशबोर्ड' } },
  { path: '/pricing',  label: { en: 'Pricing',   hi: 'मूल्य',      mr: 'किंमत'    } },
]

// Protected route wrapper
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <div className="ai-thinking"><div className="thinking-dots"><span/><span/><span/></div><span>Loading...</span></div>
    </div>
  )
  return user ? children : <Navigate to="/login" replace />
}

function UserMenu({ user, logout }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ position: 'relative' }}>
      <button id="user-avatar-btn" onClick={() => setOpen(o => !o)}
        style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--glass)', border: '1px solid var(--glass-border)', borderRadius: 999, padding: '4px 12px 4px 4px', cursor: 'pointer', transition: 'var(--transition)' }}
        onMouseOver={e => e.currentTarget.style.borderColor = 'var(--primary)'}
        onMouseOut={e => e.currentTarget.style.borderColor = 'var(--glass-border)'}>
        <img src={user.picture} alt={user.name} style={{ width: 28, height: 28, borderRadius: '50%', border: '2px solid var(--primary)' }} onError={e => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=6c63ff&color=fff&size=64` }} />
        <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-1)', maxWidth: 80, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name.split(' ')[0]}</span>
        <span style={{ fontSize: '0.7rem', color: 'var(--text-2)', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>▾</span>
      </button>

      {open && (
        <>
          <div style={{ position: 'fixed', inset: 0, zIndex: 99 }} onClick={() => setOpen(false)} />
          <div id="user-dropdown" style={{ position: 'absolute', right: 0, top: '110%', background: 'var(--bg-2)', border: '1px solid var(--glass-border)', borderRadius: 14, padding: 8, minWidth: 220, zIndex: 100, boxShadow: '0 16px 40px rgba(0,0,0,0.4)', animation: 'fadeInUp 0.2s ease-out' }}>
            {/* User info */}
            <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--glass-border)', marginBottom: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <img src={user.picture} alt={user.name} style={{ width: 36, height: 36, borderRadius: '50%', border: '2px solid var(--primary)' }} onError={e => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=6c63ff&color=fff&size=64` }} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{user.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-2)' }}>{user.email}</div>
                </div>
              </div>
              {user.provider === 'google' && (
                <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.72rem', color: 'var(--text-3)' }}>
                  <svg width="10" height="10" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                  Signed in with Google
                </div>
              )}
            </div>
            {/* Menu items */}
            {[
              { label: 'Dashboard', path: '/dashboard' },
              { label: 'Career', path: '/career' },
              { label: 'Earn Tasks', path: '/earn' },
            ].map(item => (
              <NavLink key={item.path} to={item.path} onClick={() => setOpen(false)}
                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 14px', borderRadius: 8, textDecoration: 'none', color: 'var(--text-2)', fontSize: '0.85rem', transition: 'var(--transition)' }}
                onMouseOver={e => { e.currentTarget.style.background = 'var(--glass)'; e.currentTarget.style.color = 'var(--text-1)' }}
                onMouseOut={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-2)' }}>
                {item.label}
              </NavLink>
            ))}
            <div style={{ height: 1, background: 'var(--glass-border)', margin: '6px 0' }} />
            <button id="logout-btn" onClick={() => { logout(); setOpen(false) }}
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 14px', borderRadius: 8, width: '100%', border: 'none', background: 'transparent', color: 'var(--error)', fontSize: '0.85rem', cursor: 'pointer', fontFamily: 'var(--font-main)', transition: 'var(--transition)' }}
              onMouseOver={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
              onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
              🚪 Sign Out
            </button>
          </div>
        </>
      )}
    </div>
  )
}

function Navbar({ lang, setLang }) {
  const { user, logout } = useAuth()
  return (
    <nav className="navbar" role="navigation" aria-label="Main navigation">
      <div className="navbar-inner">
        <NavLink to="/" className="navbar-logo" id="nav-logo">
          <div className="logo-icon" style={{ color: '#fff', fontWeight: 900, fontSize: '0.85rem', letterSpacing: '-0.5px' }}>SB</div>
          <span>Skill<span className="gradient-text">Bridge</span> <span style={{color:'var(--secondary)'}}>AI</span></span>
        </NavLink>
        <ul className="navbar-links">
          {navItems.map(item => (
            <li key={item.path}>
              <NavLink to={item.path} end={item.path === '/'} className={({ isActive }) => isActive ? 'active' : ''} id={`nav-${item.path.replace('/','') || 'home'}`}>
                {item.label[lang]}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="navbar-right">
          <div className="lang-switcher" role="group" aria-label="Language switcher">
            {['en','hi','mr'].map(l => (
              <button key={l} className={`lang-btn${lang === l ? ' active' : ''}`} onClick={() => setLang(l)} id={`lang-${l}`} aria-pressed={lang === l}>
                {l === 'en' ? 'EN' : l === 'hi' ? 'हि' : 'म'}
              </button>
            ))}
          </div>
          {user ? (
            <UserMenu user={user} logout={logout} />
          ) : (
            <NavLink to="/login" className="btn btn-primary btn-sm" id="nav-signin" style={{ textDecoration: 'none' }}>
              Sign In
            </NavLink>
          )}
        </div>
      </div>
    </nav>
  )
}

function Footer({ lang }) {
  const labels = {
    tagline: { en: 'Learn Today. Earn Tomorrow.', hi: 'आज सीखें। कल कमाएं।', mr: 'आज शिका. उद्या कमवा.' },
    copy: { en: '2026 SkillBridge AI — Empowering every learner. SDG 4 · SDG 8 · SDG 10', hi: '2026 SkillBridge AI — हर शिक्षार्थी को सशक्त करना।', mr: '2026 SkillBridge AI — प्रत्येक शिक्षार्थ्याला सक्षम करणे.' }
  }
  return (
    <footer className="footer">
      <div className="footer-logo">SkillBridge AI</div>
      <div className="footer-tagline">{labels.tagline[lang]}</div>
      <div className="footer-bottom">© {labels.copy[lang]}</div>
    </footer>
  )
}

function AppRoutes({ lang }) {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<Login lang={lang} />} />
      {/* Public landing */}
      <Route path="/" element={<Landing lang={lang} />} />
      <Route path="/pricing" element={<Pricing lang={lang} />} />
      {/* Protected routes */}
      <Route path="/career"    element={<ProtectedRoute><Career lang={lang} /></ProtectedRoute>} />
      <Route path="/roadmap"   element={<ProtectedRoute><Roadmap lang={lang} /></ProtectedRoute>} />
      <Route path="/learn"     element={<ProtectedRoute><Learn lang={lang} /></ProtectedRoute>} />
      <Route path="/coach"     element={<ProtectedRoute><Coach lang={lang} /></ProtectedRoute>} />
      <Route path="/earn"      element={<ProtectedRoute><Earn lang={lang} /></ProtectedRoute>} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard lang={lang} /></ProtectedRoute>} />
    </Routes>
  )
}

export default function App() {
  const [lang, setLang] = useState('en')
  return (
    <AuthProvider>
      <LangProvider value={{ lang, setLang }}>
        <Router>
          <div className="app">
            <Navbar lang={lang} setLang={setLang} />
            <main className="page">
              <AppRoutes lang={lang} />
            </main>
            <Footer lang={lang} />
          </div>
        </Router>
      </LangProvider>
    </AuthProvider>
  )
}
