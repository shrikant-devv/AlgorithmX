import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || 'YOUR_CLIENT_ID_HERE'
const USE_REAL_GOOGLE = GOOGLE_CLIENT_ID !== 'YOUR_CLIENT_ID_HERE'

const features = [
  { 
    id: 'ai', 
    text: 'AI Career Path Prediction',
    color: '#6c63ff',
    lightColor: '#8b85ff'
  },
  { 
    id: 'roadmap', 
    text: 'Personalized Learning Roadmap',
    color: '#00d4aa',
    lightColor: '#33e8c0'
  },
  { 
    id: 'notes', 
    text: 'Smart Notes & Auto Quizzes',
    color: '#ff6b6b',
    lightColor: '#ff8787'
  },
  { 
    id: 'resume', 
    text: 'Resume Coach + Mock Interview',
    color: '#ffd93d',
    lightColor: '#ffe066'
  },
  { 
    id: 'earning', 
    text: 'Micro-Earning Task Matching',
    color: '#a78bfa',
    lightColor: '#c4b5fd'
  },
  { 
    id: 'language', 
    text: 'Hindi / Marathi / English Support',
    color: '#22c55e',
    lightColor: '#4ade80'
  },
]

// Animated Icon Components
const AnimatedIcon = ({ id, color }) => {
  const icons = {
    ai: () => (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: 'pulse 2s ease-in-out infinite' }}>
        <circle cx="12" cy="12" r="1" fill={color}/>
        <path d="M12 7v10M7 12h10M9.5 9.5l5 5M9.5 14.5l5-5"/>
      </svg>
    ),
    roadmap: () => (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: 'slideRight 2s ease-in-out infinite' }}>
        <path d="M4 12v8M4 12l4-4M4 12l-4-4M12 4v8M12 4l4 4M12 4l-4 4M20 8v8M20 8l-4-4"/>
      </svg>
    ),
    notes: () => (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: 'rotate 3s linear infinite' }}>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="12" y1="13" x2="12" y2="17"/>
        <line x1="9" y1="15" x2="15" y2="15"/>
      </svg>
    ),
    resume: () => (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: 'flipY 2.5s ease-in-out infinite' }}>
        <path d="M20 21H4a2 2 0 0 1-2-2V5c0-1.1.9-2 2-2h16a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2z"/>
        <path d="M8 7h8M8 11h8M8 15h4"/>
      </svg>
    ),
    earning: () => (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: 'bounce 1.5s ease-in-out infinite' }}>
        <circle cx="12" cy="12" r="1" fill={color} style={{ animation: 'sparkle 1.5s ease-in-out infinite' }}/>
        <path d="M12 1v6M12 17v6M4.22 4.22l4.24 4.24M15.54 15.54l4.24 4.24M1 12h6M17 12h6M4.22 19.78l4.24-4.24M15.54 8.46l4.24-4.24"/>
      </svg>
    ),
    language: () => (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: 'swing 2.5s ease-in-out infinite' }}>
        <circle cx="12" cy="12" r="10"/>
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
        <path d="M2 12h20"/>
      </svg>
    )
  }
  return icons[id] ? icons[id]() : null
}

export default function Login({ lang }) {
  const { loginWithGoogle, loginDemo, user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [showMockPicker, setShowMockPicker] = useState(false)
  const [error, setError] = useState('')
  const googleBtnRef = useRef(null)

  // Redirect if already logged in
  useEffect(() => {
    if (user) navigate('/')
  }, [user, navigate])

  // Decode Google JWT and log in
  const handleGoogleResponse = (response) => {
    setLoading(true)
    setError('')
    try {
      const base64 = response.credential.split('.')[1]
      // Fix base64 padding
      const padded = base64.replace(/-/g, '+').replace(/_/g, '/').padEnd(base64.length + (4 - base64.length % 4) % 4, '=')
      const payload = JSON.parse(atob(padded))
      loginWithGoogle({ id: payload.sub, name: payload.name, email: payload.email, picture: payload.picture })
      navigate('/')
    } catch (e) {
      setError('Google sign-in failed. Please try again.')
      setLoading(false)
    }
  }

  // Load GSI and RENDER button (reliable method)
  useEffect(() => {
    if (!USE_REAL_GOOGLE || !googleBtnRef.current) return

    // Make callback globally accessible (required by GSI)
    window.__skillbridge_google_cb = handleGoogleResponse

    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = () => {
      if (!window.google || !googleBtnRef.current) return
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: window.__skillbridge_google_cb,
        auto_select: false,
        ux_mode: 'popup',
      })
      // Render the official Google button inside our div
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: googleBtnRef.current.offsetWidth || 360,
        text: 'continue_with',
        shape: 'rectangular',
        logo_alignment: 'left',
      })
    }
    script.onerror = () => setError('Failed to load Google sign-in. Check your internet connection.')
    document.head.appendChild(script)

    return () => {
      try { document.head.removeChild(script) } catch {}
      delete window.__skillbridge_google_cb
    }
  }, [])

  const handleMockSelect = (account) => {
    setLoading(true)
    setShowMockPicker(false)
    setTimeout(() => { loginWithGoogle(account); navigate('/') }, 1000)
  }

  const handleDemoLogin = () => {
    setLoading(true)
    setTimeout(() => { loginDemo(); navigate('/') }, 700)
  }

  const t = {
    en: { welcome: 'Welcome to', tagline: 'Learn Today. Earn Tomorrow.', sub: 'Sign in to access AI-powered career tools, personalized learning, and micro-earning opportunities.', demo: ' Try Demo — No Sign-in Needed', or: 'OR', note: 'Free forever · No credit card needed · Multilingual' },
    hi: { welcome: 'स्वागत है', tagline: 'आज सीखें। कल कमाएं।', sub: 'AI करियर टूल्स और माइक्रो-अर्निंग के लिए साइन इन करें।', demo: ' डेमो आजमाएं (बिना साइन इन)', or: 'या', note: 'हमेशा मुफ़्त · कोई क्रेडिट कार्ड नहीं' },
    mr: { welcome: 'स्वागत आहे', tagline: 'आज शिका. उद्या कमवा.', sub: 'AI करिअर टूल्स आणि मायक्रो-अर्निंगसाठी साइन इन करा.', demo: ' डेमो वापरा (साइन इन शिवाय)', or: 'किंवा', note: 'कायम मोफत · क्रेडिट कार्ड नाही' },
  }
  const txt = t[lang] || t.en

  const mockAccounts = [
    { id: 'g1', name: 'Rahul Sharma', email: 'rahul.sharma@gmail.com', picture: 'https://ui-avatars.com/api/?name=Rahul+Sharma&background=4285F4&color=fff&size=128' },
    { id: 'g2', name: 'Priya Patil', email: 'priya.patil@gmail.com', picture: 'https://ui-avatars.com/api/?name=Priya+Patil&background=34A853&color=fff&size=128' },
    { id: 'g3', name: 'Amit Kumar', email: 'amit.kumar@gmail.com', picture: 'https://ui-avatars.com/api/?name=Amit+Kumar&background=EA4335&color=fff&size=128' },
  ]

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'stretch', background: 'var(--bg-1)', position: 'relative', overflow: 'hidden' }}>

      {/* Animated background elements */}
      <div style={{ position: 'absolute', top: '-20%', left: '-10%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(108,99,255,0.25), transparent)', borderRadius: '50%', filter: 'blur(60px)', animation: 'float1 20s ease-in-out infinite', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-30%', right: '-15%', width: '700px', height: '700px', background: 'radial-gradient(circle, rgba(0,212,170,0.2), transparent)', borderRadius: '50%', filter: 'blur(80px)', animation: 'float2 25s ease-in-out infinite', pointerEvents: 'none' }} />

      {/* ===== LEFT PANEL ===== */}
      <div className="auth-left" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '60px 48px', background: 'linear-gradient(135deg, rgba(108,99,255,0.08) 0%, rgba(0,212,170,0.04) 100%)', borderRight: '1px solid var(--glass-border)', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -100, left: -100, width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(108,99,255,0.3), transparent)', pointerEvents: 'none', animation: 'pulse-bg 8s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', bottom: -80, right: -80, width: 350, height: 350, borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,212,170,0.25), transparent)', pointerEvents: 'none', animation: 'pulse-bg-2 10s ease-in-out infinite' }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          {/* Logo with animation */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 40, animation: 'slideInLeft 0.8s ease-out' }}>
            <div style={{ width: 56, height: 56, background: 'linear-gradient(135deg, var(--primary), var(--secondary))', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', boxShadow: '0 0 30px rgba(108,99,255,0.4)', position: 'relative' }}>
              <span style={{ animation: 'spin 3s linear infinite' }}>⚡</span>
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 900, letterSpacing: '-0.5px' }}>Skill<span className="gradient-text">Bridge</span> <span style={{ color: 'var(--secondary)' }}>AI</span></div>
              <div style={{ fontSize: '0.7rem', color: 'var(--secondary)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.8 }}>Learn · Skill · Earn</div>
            </div>
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--secondary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16, animation: 'slideInLeft 0.8s ease-out 0.1s both' }}>{txt.welcome}</div>
          <h1 style={{ fontSize: 'clamp(2.2rem, 4vw, 3rem)', fontWeight: 900, lineHeight: 1.1, marginBottom: 20, animation: 'slideInLeft 0.8s ease-out 0.2s both' }}>
            <span className="gradient-text">{txt.tagline.split('.')[0]}.</span><br/>
            <span style={{ background: 'linear-gradient(100deg, var(--text-1) 0%, var(--primary-light) 50%, var(--text-1) 100%)', backgroundSize: '200% auto', animation: 'shimmer 3s linear infinite', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{txt.tagline.split('.')[1]}.</span>
          </h1>
          <p style={{ fontSize: '1rem', color: 'var(--text-2)', marginBottom: 48, lineHeight: 1.8, maxWidth: 420, animation: 'slideInLeft 0.8s ease-out 0.3s both' }}>{txt.sub}</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {features.map((f, i) => (
              <div key={f.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 18px', background: `linear-gradient(135deg, ${f.color}08, ${f.color}04)`, borderRadius: 14, border: `1px solid ${f.color}25`, animation: `slideInLeft 0.8s ease-out ${0.3 + i * 0.08}s both`, transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)', cursor: 'pointer', position: 'relative', overflow: 'hidden' }} onMouseEnter={e => { e.currentTarget.style.background = `linear-gradient(135deg, ${f.color}15, ${f.color}08)`; e.currentTarget.style.borderColor = f.color; e.currentTarget.style.boxShadow = `0 0 20px ${f.color}30`; e.currentTarget.style.transform = 'translateX(4px)' }} onMouseLeave={e => { e.currentTarget.style.background = `linear-gradient(135deg, ${f.color}08, ${f.color}04)`; e.currentTarget.style.borderColor = `${f.color}25`; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateX(0)' }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: `linear-gradient(135deg, ${f.color}20, ${f.color}10)`, border: `2px solid ${f.color}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, position: 'relative', zIndex: 1 }}>
                  <AnimatedIcon id={f.id} color={f.lightColor} />
                </div>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-2)', fontWeight: 500, position: 'relative', zIndex: 1 }}>{f.text}</span>
                <span style={{ marginLeft: 'auto', color: f.color, fontSize: '0.9rem', fontWeight: 700, animation: 'scaleIn 0.5s ease-out backwards', position: 'relative', zIndex: 1, transition: 'all 0.3s ease' }}>→</span>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 32 }}>
            {['SDG 4', 'SDG 8', 'SDG 10'].map((s, i) => (
              <span key={s} style={{ padding: '6px 12px', background: 'linear-gradient(135deg, rgba(108,99,255,0.2), rgba(0,212,170,0.1))', border: '1px solid rgba(108,99,255,0.3)', borderRadius: 8, fontSize: '0.75rem', fontWeight: 700, color: 'var(--secondary)', animation: `slideInLeft 0.8s ease-out ${0.9 + i * 0.1}s both`, transition: 'all 0.3s ease' }}>🌍 {s}</span>
            ))}
          </div>
        </div>
      </div>

      {/* ===== RIGHT PANEL ===== */}
      <div className="auth-right" style={{ width: '480px', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '60px 48px', flexShrink: 0, position: 'relative', zIndex: 2 }}>
        <h2 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: 8, animation: 'slideInUp 0.8s ease-out 0.2s both' }}>Sign In</h2>
        <p style={{ color: 'var(--text-2)', fontSize: '0.95rem', marginBottom: 40, animation: 'slideInUp 0.8s ease-out 0.3s both' }}>Start your learning journey today </p>

        {/* === GOOGLE SIGN IN AREA === */}
        {USE_REAL_GOOGLE ? (
          <div style={{ marginBottom: 20, animation: 'slideInUp 0.8s ease-out 0.4s both' }}>
            {/* GSI renders its button here */}
            <div ref={googleBtnRef} id="google-btn-container" style={{ width: '100%', minHeight: 48, display: 'flex', justifyContent: 'center', borderRadius: 12, overflow: 'hidden' }} />
            {loading && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 12, color: 'var(--text-2)', fontSize: '0.85rem', animation: 'fadeIn 0.4s ease-out' }}>
                <span style={{ width: 16, height: 16, border: '2.5px solid var(--glass-border)', borderTopColor: 'var(--primary)', borderRadius: '50%', display: 'inline-block', animation: 'gspin 0.7s linear infinite' }} />
                Signing in...
              </div>
            )}
          </div>
        ) : (
          /* Demo mock Google button */
          <button id="google-signin-btn" onClick={() => setShowMockPicker(true)} disabled={loading}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, width: '100%', padding: '14px 20px', background: '#fff', border: '1.5px solid #dadce0', borderRadius: 12, cursor: 'pointer', fontSize: '0.95rem', fontWeight: 600, color: '#3c4043', fontFamily: 'var(--font-main)', marginBottom: 20, transition: 'all 0.3s ease', animation: 'slideInUp 0.8s ease-out 0.4s both' }}
            onMouseOver={e => { e.currentTarget.style.boxShadow = '0 4px 16px rgba(60,64,67,0.25)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
            onMouseOut={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateY(0)' }}>
            <svg width="18" height="18" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            Continue with Google
          </button>
        )}

        {error && <div style={{ padding: '12px 14px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 12, color: '#f87171', fontSize: '0.85rem', marginBottom: 16, animation: 'slideInUp 0.4s ease-out', display: 'flex', alignItems: 'center', gap: 8 }}>⚠️ <span>{error}</span></div>}

        {/* OR */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '12px 0 16px', animation: 'slideInUp 0.8s ease-out 0.5s both' }}>
          <div style={{ flex: 1, height: '1px', background: 'linear-gradient(90deg, var(--glass-border), transparent)' }} />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase' }}>{txt.or}</span>
          <div style={{ flex: 1, height: '1px', background: 'linear-gradient(90deg, transparent, var(--glass-border))' }} />
        </div>

        {/* Demo button */}
        <button id="demo-login-btn" onClick={handleDemoLogin} disabled={loading}
          style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '14px 20px', fontSize: '0.95rem', marginBottom: 28, background: 'linear-gradient(135deg, var(--primary), var(--primary-light))', color: '#fff', border: 'none', borderRadius: 12, fontWeight: 600, cursor: 'pointer', transition: 'all 0.3s ease', position: 'relative', overflow: 'hidden', animation: 'slideInUp 0.8s ease-out 0.55s both' }} onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 12px 24px rgba(108,99,255,0.3)' }} onMouseOut={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}>
          {loading ? <><span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'gspin 0.7s linear infinite', marginRight: 8 }} />Loading...</> : txt.demo}
        </button>

        <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', textAlign: 'center', lineHeight: 1.8, animation: 'slideInUp 0.8s ease-out 0.6s both' }}>{txt.note}</p>

        {/* Google OAuth setup warning */}
        {USE_REAL_GOOGLE && (
          <div style={{ marginTop: 24, padding: '12px 14px', background: 'linear-gradient(135deg, rgba(66,133,244,0.1), rgba(66,133,244,0.05))', border: '1px solid rgba(66,133,244,0.25)', borderRadius: 12, fontSize: '0.75rem', color: 'var(--text-2)', lineHeight: 1.6, animation: 'slideInUp 0.8s ease-out 0.65s both' }}>
            <strong style={{ color: '#4285F4' }}>ℹ️ Google Sign-In Active</strong><br/>
            If the button above doesn't appear, make sure <code style={{ background: 'rgba(255,255,255,0.08)', padding: '2px 6px', borderRadius: 4, fontFamily: 'monospace' }}>http://localhost:5173</code> is added to Authorized JavaScript Origins in <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noreferrer" style={{ color: '#4285F4', textDecoration: 'underline' }}>Google Cloud Console</a>.
          </div>
        )}

        <div style={{ marginTop: 32, fontSize: '0.7rem', color: 'var(--text-3)', textAlign: 'center', animation: 'slideInUp 0.8s ease-out 0.7s both' }}>
          By continuing you agree to our Terms · SkillBridge AI © 2026<br/>
          <span style={{ color: 'var(--primary-light)' }}>SDG 4 · SDG 8 · SDG 10</span>
        </div>
      </div>

      {/* ===== MOCK GOOGLE PICKER ===== */}
      {showMockPicker && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, backdropFilter: 'blur(8px)', animation: 'fadeIn 0.3s ease-out' }}>
          <div style={{ background: 'var(--bg-2)', borderRadius: 20, overflow: 'hidden', width: 420, boxShadow: 'var(--shadow-card)', border: '1px solid var(--glass-border)', animation: 'slideInUp 0.4s ease-out' }}>
            <div style={{ padding: '24px 28px 16px', borderBottom: '1px solid var(--glass-border)', background: 'linear-gradient(135deg, rgba(108,99,255,0.05), rgba(0,212,170,0.03))' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <svg width="20" height="20" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                <span style={{ fontWeight: 700, color: 'var(--text-1)', fontSize: '1rem' }}>Sign in with Google</span>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-2)' }}>Choose an account to continue to <strong style={{ color: 'var(--primary-light)' }}>SkillBridge AI</strong></p>
            </div>
            {mockAccounts.map((acc, idx) => (
              <div key={acc.id} onClick={() => handleMockSelect(acc)}
                style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 24px', cursor: 'pointer', transition: 'all 0.3s ease', animation: `slideInUp 0.4s ease-out ${200 + idx * 50}ms both` }}
                onMouseOver={e => { e.currentTarget.style.background = 'rgba(108,99,255,0.1)'; e.currentTarget.style.transform = 'translateX(4px)' }}
                onMouseOut={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.transform = 'translateX(0)' }}>
                <img src={acc.picture} alt={acc.name} style={{ width: 48, height: 48, borderRadius: 12, objectFit: 'cover', border: '2px solid rgba(108,99,255,0.2)' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-1)', marginBottom: 4 }}>{acc.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-3)' }}>{acc.email}</div>
                </div>
                <span style={{ color: 'var(--primary)', fontSize: '1.2rem', opacity: 0.6 }}>→</span>
              </div>
            ))}
            <div style={{ padding: '14px 24px 16px', borderTop: '1px solid var(--glass-border)', display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button onClick={() => setShowMockPicker(false)} style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: 10, cursor: 'pointer', fontSize: '0.9rem', color: 'var(--text-2)', fontWeight: 600, fontFamily: 'var(--font-main)', transition: 'all 0.3s ease' }} onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.transform = 'translateY(-2px)' }} onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.transform = 'translateY(0)' }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes gspin { to { transform: rotate(360deg); } }
        @keyframes slideInLeft { from { opacity: 0; transform: translateX(-30px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes slideInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
        @keyframes scaleIn { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }
        @keyframes float1 { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(40px, -40px); } }
        @keyframes float2 { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(-50px, 50px); } }
        @keyframes pulse-bg { 0%, 100% { opacity: 0.5; } 50% { opacity: 1; } }
        @keyframes pulse-bg-2 { 0%, 100% { opacity: 0.4; } 50% { opacity: 0.8; } }
        @keyframes shimmer { 0% { background-position: 200% center; } 100% { background-position: -200% center; } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        @keyframes slideRight { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(4px); } }
        @keyframes rotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes flipY { 0%, 100% { transform: rotateY(0); } 50% { transform: rotateY(180deg); } }
        @keyframes sparkle { 0%, 100% { opacity: 0.4; } 50% { opacity: 1; } }
        @keyframes swing { 0%, 100% { transform: rotate(-2deg); } 50% { transform: rotate(2deg); } }
        
        .gradient-text {
          background: linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        
        div[style*="feature-bg"] {
          transition: opacity 0.35s cubic-bezier(0.4, 0, 0.2, 1) !important;
        }
        
        div > div:has(> div[class*="feature-bg"]):hover .feature-bg-ai,
        div > div:has(> div[class*="feature-bg"]):hover .feature-bg-roadmap,
        div > div:has(> div[class*="feature-bg"]):hover .feature-bg-notes,
        div > div:has(> div[class*="feature-bg"]):hover .feature-bg-resume,
        div > div:has(> div[class*="feature-bg"]):hover .feature-bg-earning,
        div > div:has(> div[class*="feature-bg"]):hover .feature-bg-language {
          opacity: 1 !important;
        }
        
        @media (max-width: 768px) {
          .auth-left { display: none !important; }
          .auth-right { width: 100% !important; padding: 40px 24px !important; }
        }
      `}</style>
    </div>
  )
}
