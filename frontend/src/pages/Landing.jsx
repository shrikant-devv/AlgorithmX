import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import UpgradeModal from '../components/UpgradeModal'

const t = {
  en: {
    
    headline1: 'Learn Today.',
    headline2: 'Earn Tomorrow.',
    sub: 'AI-powered platform that converts learning into earning. Personalized skill training, multilingual support & job readiness — for every student in India.',
    cta1: 'Start Your Journey',
    cta2: 'See Live Demo',
    stats: [['10K+','Learners'], ['95%','Job Ready'], ['50+','Skills'], ['3','Languages']],
    featuresLabel: 'Core Features',
    featuresTitle: 'Everything You Need to',
    featuresTitleAccent: ' Succeed',
    sdgLabel: 'Our Impact',
    sdgTitle: 'Aligned with United Nations SDGs',
  },
  hi: {
    
    headline1: 'आज सीखें।',
    headline2: 'कल कमाएं।',
    sub: 'AI-संचालित प्लेटफॉर्म जो सीखने को कमाई में बदलता है। हर भारतीय छात्र के लिए।',
    cta1: 'शुरू करें',
    cta2: 'डेमो देखें',
    stats: [['10K+','शिक्षार्थी'], ['95%','नौकरी तैयार'], ['50+','कौशल'], ['3','भाषाएँ']],
    featuresLabel: 'मुख्य विशेषताएं',
    featuresTitle: 'सफलता के लिए सब कुछ',
    featuresTitleAccent: '',
    sdgLabel: 'हमारा प्रभाव',
    sdgTitle: 'संयुक्त राष्ट्र SDGs के साथ जुड़े',
  },
  mr: {
    
    headline1: 'आज शिका.',
    headline2: 'उद्या कमवा.',
    sub: 'AI-चालित व्यासपीठ जे शिक्षणाचे उत्पन्नात रूपांतर करते. प्रत्येक भारतीय विद्यार्थ्यासाठी.',
    cta1: 'सुरुवात करा',
    cta2: 'डेमो पहा',
    stats: [['10K+','शिक्षार्थी'], ['95%','नोकरी तयार'], ['50+','कौशल्ये'], ['3','भाषा']],
    featuresLabel: 'मुख्य वैशिष्ट्ये',
    featuresTitle: 'यशासाठी सर्व काही',
    featuresTitleAccent: '',
    sdgLabel: 'आमचा प्रभाव',
    sdgTitle: 'UN SDGs शी संरेखित',
  },
}

const features = [
  { icon: '🎯', title: 'Career Predictor', desc: 'Enter your skills and interests — AI maps the best career paths with salary insights and demand analysis.', color: '#6c63ff', bg: 'rgba(108,99,255,0.12)', path: '/career' },
  { icon: '🗺️', title: 'AI Roadmap Generator', desc: 'Get a step-by-step learning plan from Beginner to Advanced with projects, resources & timelines.', color: '#00d4aa', bg: 'rgba(0,212,170,0.12)', path: '/roadmap' },
  { icon: '📚', title: 'AI Learning Assistant', desc: 'Upload your notes → get simple explanations, summaries, and auto-generated quizzes instantly.', color: '#ffd93d', bg: 'rgba(255,217,61,0.12)', path: '/learn' },
  { icon: '💼', title: 'Resume + Interview Coach', desc: 'AI reviews your resume, scores it, and runs mock interviews with real-time voice feedback.', color: '#ff6b6b', bg: 'rgba(255,107,107,0.12)', path: '/coach' },
  { icon: '💰', title: 'Micro-Earning Tasks', desc: 'AI suggests real freelance gigs based on your skills. Start earning from Day 1 with step-by-step task guides.', color: '#00d4aa', bg: 'rgba(0,212,170,0.12)', path: '/earn' },
  { icon: '📊', title: 'Progress Dashboard', desc: 'Track XP, levels, streaks, and skill progress. Gamified learning that keeps you motivated.', color: '#8b85ff', bg: 'rgba(139,133,255,0.12)', path: '/dashboard' },
]

const sdgs = [
  { num: 'SDG 4', emoji: '📚', title: 'Quality Education', desc: 'Personalized AI learning for every student regardless of background or location.' },
  { num: 'SDG 8', emoji: '💼', title: 'Decent Work', desc: 'Skill → Job → Earning pipeline connecting learners to real opportunities.' },
  { num: 'SDG 10', emoji: '🌍', title: 'Reduced Inequalities', desc: 'Multilingual support and accessibility tools bridge the rural-urban divide.' },
]

export default function Landing({ lang }) {
  const nav = useNavigate()
  const txt = t[lang] || t.en
  const [showUpgrade, setShowUpgrade] = useState(false)

  return (
    <>
      {/* HERO */}
      <section className="hero" id="hero">
        <div className="container">
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'60px', alignItems:'center' }}>
            <div className="hero-content">
              <div className="hero-badge">
                <span className="badge badge-primary"> AI-Powered Career Platform</span>
              </div>
              <h1 className="hero-title">
                {txt.headline1}<br />
                <span className="gradient-text">{txt.headline2}</span>
              </h1>
              <p className="hero-subtitle">{txt.sub}</p>
              <div className="hero-cta">
                <button className="btn btn-primary btn-lg" id="hero-cta-start" onClick={() => nav('/career')}>
                   {txt.cta1}
                </button>
                <button className="btn btn-secondary btn-lg" id="hero-cta-upgrade" onClick={() => nav('/pricing')}
                  style={{ background: 'linear-gradient(135deg, rgba(108,99,255,0.12), rgba(14,165,233,0.08))', border: '2px solid rgba(108,99,255,0.35)', color: 'var(--primary)' }}>
                   Upgrade Plans
                </button>
                <button className="btn btn-secondary btn-lg" id="hero-cta-demo" onClick={() => nav('/dashboard')}>
                  {txt.cta2}
                </button>
              </div>
              <div className="hero-stats-row">
                {txt.stats.map(([num, label], i) => (
                  <div className="hero-stat" key={i}>
                    <span className="hero-stat-num gradient-text">{num}</span>
                    <span className="hero-stat-label">{label}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="hero-visual">
              <div className="hero-grid">
                {[
                  { icon: '', title: 'Career Match', desc: '94% match found!', color: '#6c63ff' },
                  { icon: '', title: 'Roadmap Ready', desc: '4 phases · 6 months', color: '#00d4aa' },
                  { icon: '', title: 'Notes → Quiz', desc: '5 questions generated', color: '#ffd93d' },
                  { icon: '', title: 'Resume Score', desc: '72/100 · Improving...', color: '#ff6b6b' },
                ].map((card, i) => (
                  <div key={i} className="hero-card" style={{ borderColor: `${card.color}33` }}>
                    <div className="hero-card-icon">{card.icon}</div>
                    <div className="hero-card-title" style={{ color: card.color }}>{card.title}</div>
                    <div className="hero-card-desc">{card.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="section" id="features">
        <div className="container">
          <div className="text-center mb-40">
            <div className="section-label">{txt.featuresLabel}</div>
            <h2 className="section-title">{txt.featuresTitle}<span className="gradient-text">{txt.featuresTitleAccent}</span></h2>
          </div>
          <div className="features-grid">
            {features.map((f, i) => (
              <div key={i} className="glass-card feature-card" id={`feature-${i}`} style={{ cursor:'pointer' }} onClick={() => nav(f.path)}>
                <div className="feature-icon" style={{ background: f.bg, color: f.color }}>{f.icon}</div>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.desc}</p>
                <div style={{ marginTop:'16px' }}>
                  <span style={{ fontSize:'0.82rem', color:'var(--primary-light)', fontWeight:600 }}>Try it → </span>
                </div>
              </div>
            ))}
          </div>
        </div>     
      </section>

      {/* SDG IMPACT */}
      <section className="section" id="sdg" style={{ background:'rgba(108,99,255,0.04)', borderTop:'1px solid var(--glass-border)', borderBottom:'1px solid var(--glass-border)' }}>
        <div className="container">
          <div className="text-center mb-40">
            <div className="section-label">{txt.sdgLabel}</div>
            <h2 className="section-title">{txt.sdgTitle}</h2>
          </div>
          <div className="sdg-grid">
            {sdgs.map((s, i) => (
              <div key={i} className="glass-card sdg-card" id={`sdg-${i}`}>
                <div className="sdg-number gradient-text">{s.emoji}</div>
                <div className="sdg-label">{s.num}</div>
                <h3 className="sdg-title">{s.title}</h3>
                <p className="sdg-desc">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING TEASER */}
      <section className="section" id="pricing-preview" style={{ background: 'linear-gradient(135deg, rgba(108,99,255,0.04), rgba(14,165,233,0.03))', borderTop: '1px solid var(--glass-border)' }}>
        <div className="container">
          <div className="text-center mb-40">
            <div className="section-label"> Pricing</div>
            <h2 className="section-title">Start Free. Upgrade When Ready.</h2>
            <p style={{ color: 'var(--text-2)', maxWidth: 480, margin: '12px auto 0' }}>
              All features available on the free plan. Upgrade for unlimited AI power and priority access.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20, maxWidth: 800, margin: '0 auto 36px' }}>
            {[
              { name: 'Free', price: '₹0', period: 'Forever', icon: '', color: '#6b7280', highlight: false, note: '8 AI uses/day' },
              { name: 'Student+', price: '₹499', period: '/month', icon: '🎓', color: '#10b981', highlight: false, note: '30 AI uses/day' },
              { name: 'Pro', price: '₹999', period: '/3 months', icon: '', color: '#6c63ff', highlight: true, note: 'Unlimited · Best value' },
            ].map((plan, i) => (
              <div key={i} onClick={() => nav('/pricing')}
                style={{
                  padding: '24px 20px', borderRadius: 18, textAlign: 'center', cursor: 'pointer',
                  border: `2px solid ${plan.highlight ? plan.color : '#e5e7eb'}`,
                  background: plan.highlight ? `linear-gradient(135deg, ${plan.color}0a, ${plan.color}04)` : '#fff',
                  boxShadow: plan.highlight ? `0 8px 32px ${plan.color}20` : '0 2px 8px rgba(0,0,0,0.05)',
                  transform: plan.highlight ? 'scale(1.04)' : 'scale(1)',
                  transition: 'all 0.2s',
                }}
                onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-4px) scale(1.01)'; e.currentTarget.style.borderColor = plan.color }}
                onMouseOut={e => { e.currentTarget.style.transform = plan.highlight ? 'scale(1.04)' : 'scale(1)'; if (!plan.highlight) e.currentTarget.style.borderColor = '#e5e7eb' }}>
                <div style={{ fontSize: '2rem', marginBottom: 8 }}>{plan.icon}</div>
                <div style={{ fontWeight: 800, color: plan.color, marginBottom: 4 }}>{plan.name}</div>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 2, marginBottom: 6 }}>
                  <span style={{ fontWeight: 900, fontSize: '1.8rem', color: '#111' }}>{plan.price}</span>
                  <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>{plan.period}</span>
                </div>
                <div style={{ fontSize: '0.78rem', color: '#6b7280', background: `${plan.color}10`, padding: '4px 10px', borderRadius: 8, display: 'inline-block', fontWeight: 600 }}>{plan.note}</div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center' }}>
            <button className="btn btn-primary" id="see-all-plans-btn" onClick={() => nav('/pricing')}
              style={{ marginRight: 12 }}>
              💎 See All Plans & Features
            </button>
            <button className="btn btn-secondary" id="landing-upgrade-btn" onClick={() => setShowUpgrade(true)}>
               Quick Upgrade
            </button>
          </div>
        </div>
      </section>

      {/* CTA BOTTOM */}
      <section className="section" id="cta-bottom">
        <div className="container text-center">
          <div style={{ maxWidth:600, margin:'0 auto' }}>
            <h2 className="section-title">Ready to Bridge the Gap?</h2>
            <p className="section-sub" style={{ margin:'0 auto 32px' }}>
              Join thousands of students turning skills into careers with SkillBridge AI.
            </p>
            <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="btn btn-primary btn-lg" id="bottom-cta" onClick={() => nav('/career')}>
                 Get Started Free
              </button>
              <button className="btn btn-secondary btn-lg" id="bottom-upgrade-btn" onClick={() => nav('/pricing')}
                style={{ border: '2px solid rgba(108,99,255,0.4)', color: 'var(--primary)' }}>
                 View Upgrade Plans
              </button>
            </div>
          </div>
        </div>
      </section>

      {showUpgrade && <UpgradeModal feature={null} usage={null} onClose={() => setShowUpgrade(false)} />}
    </>
  )
}
