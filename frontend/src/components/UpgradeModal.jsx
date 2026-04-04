import { useState, useEffect } from 'react'
import { getAllTodayUsage, FREE_LIMIT } from '../services/usageLimit'

export const PLANS = [
  {
    name: 'Free',
    price: '₹0',
    priceNum: 0,
    period: '/forever',
    highlight: false,
    current: true,
    icon: '🎁',
    features: [
      `${FREE_LIMIT} AI uses per day`,
      'All core features',
      'Gig applications',
      'Skill progress tracking',
      'Resets every 24 hours',
    ],
    notIncluded: ['Unlimited AI uses', 'Priority responses', 'PDF exports'],
    cta: 'Current Plan',
    ctaDisabled: true,
    color: '#6b7280',
  },
  {
    name: 'Student+',
    price: '₹499',
    priceNum: 499,
    period: '/month',
    highlight: false,
    current: false,
    icon: '🎓',
    badge: '🎓 For Students',
    features: [
      '30 AI uses per day',
      'All core features',
      'Career PDF export',
      'Email resume review',
      'Priority gig matching',
      'Email support',
    ],
    notIncluded: ['Unlimited AI uses', 'Recruiter direct contact'],
    cta: '🎓 Get Student+',
    ctaDisabled: false,
    color: '#10b981',
  },
  {
    name: 'Pro',
    price: '₹999',
    priceNum: 999,
    period: '/3 months',
    highlight: true,
    current: false,
    icon: '🚀',
    badge: '⚡ Best Value',
    savings: 'Save ₹498 vs monthly',
    features: [
      'Unlimited AI uses',
      'Priority AI responses',
      'Advanced career reports',
      'Recruiter direct contact',
      'Resume builder (PDF)',
      'Career PDF export',
      'Priority support',
      '3 months access',
    ],
    notIncluded: [],
    cta: '🚀 Upgrade to Pro',
    ctaDisabled: false,
    color: '#6c63ff',
  },
]

export default function UpgradeModal({ feature, usage, onClose }) {
  const [allUsage, setAllUsage] = useState([])
  const [countdown, setCountdown] = useState('')

  useEffect(() => {
    setAllUsage(getAllTodayUsage())
    const tick = () => {
      const now = new Date()
      const tmrw = new Date(now)
      tmrw.setDate(tmrw.getDate() + 1)
      tmrw.setHours(0, 0, 0, 0)
      const diff = tmrw - now
      const h = String(Math.floor(diff / 3600000)).padStart(2, '0')
      const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0')
      const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0')
      setCountdown(`${h}:${m}:${s}`)
    }
    tick()
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [])

  const handlePlanClick = (plan) => {
    if (!plan.ctaDisabled) {
      alert(`🚧 Payment integration coming soon!\n\nPlan: ${plan.name}\nPrice: ${plan.price}${plan.period}\n\nWe'll notify you when payments are live!`)
    }
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 99999,
      background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(12px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 16, overflowY: 'auto',
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        width: '100%', maxWidth: 780, background: '#fff',
        borderRadius: 24, overflow: 'hidden',
        boxShadow: '0 32px 80px rgba(0,0,0,0.3)',
        animation: 'fadeInUp 0.3s ease-out',
        border: '1px solid rgba(108,99,255,0.2)',
        margin: 'auto',
      }}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, #6c63ff 0%, #4f46e5 40%, #0ea5e9 100%)',
          padding: '28px 32px', position: 'relative', color: '#fff',
        }}>
          <button onClick={onClose} style={{
            position: 'absolute', top: 16, right: 16,
            background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: 8,
            color: '#fff', cursor: 'pointer', padding: '6px 12px', fontSize: '0.85rem', fontWeight: 600,
          }}>✕ Close</button>
          <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>⚡</div>
          <h2 style={{ fontWeight: 900, fontSize: '1.5rem', marginBottom: 6 }}>
            {usage ? 'Daily Limit Reached' : 'Upgrade Your Plan'}
          </h2>
          <p style={{ opacity: 0.9, fontSize: '0.9rem', lineHeight: 1.6, maxWidth: 460 }}>
            {usage
              ? <>You've used all <strong>{FREE_LIMIT} free {usage?.featureName || 'feature'} uses</strong> for today. Upgrade for unlimited access — or wait for the free reset.</>
              : 'Unlock unlimited AI power, PDF exports, recruiter access & more. No hidden fees.'}
          </p>
          {usage && (
            <div style={{
              marginTop: 18, display: 'inline-flex', alignItems: 'center', gap: 10,
              background: 'rgba(255,255,255,0.15)', borderRadius: 12, padding: '10px 18px',
              border: '1px solid rgba(255,255,255,0.25)',
            }}>
              <span style={{ fontSize: '1.4rem' }}>🕐</span>
              <div>
                <div style={{ fontSize: '0.68rem', opacity: 0.8, fontWeight: 700, letterSpacing: '0.06em' }}>FREE RESET IN</div>
                <div style={{ fontWeight: 900, fontSize: '1.3rem', letterSpacing: '0.06em', fontFamily: 'monospace' }}>{countdown}</div>
              </div>
            </div>
          )}
        </div>

        {/* Usage Overview (only show if limit-triggered) */}
        {usage && (
          <div style={{ padding: '16px 32px 0', background: '#fafafa', borderBottom: '1px solid #eee' }}>
            <div style={{ fontWeight: 700, marginBottom: 10, fontSize: '0.8rem', color: '#374151', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Today's Usage</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 8, paddingBottom: 16 }}>
              {allUsage.map(item => (
                <div key={item.key} style={{ padding: '8px 10px', background: '#fff', borderRadius: 8, border: `1px solid ${item.count >= item.limit ? 'rgba(239,68,68,0.3)' : '#e5e7eb'}` }}>
                  <div style={{ fontSize: '0.72rem', color: '#6b7280', marginBottom: 4 }}>{item.name}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                    <span style={{ fontWeight: 700, fontSize: '0.82rem', color: item.count >= item.limit ? '#ef4444' : '#111' }}>{item.count}/{item.limit}</span>
                    {item.count >= item.limit && <span style={{ fontSize: '0.65rem', color: '#ef4444', fontWeight: 800 }}>FULL</span>}
                  </div>
                  <div style={{ height: 3, background: '#e5e7eb', borderRadius: 999, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${item.pct}%`, borderRadius: 999, background: item.count >= item.limit ? 'linear-gradient(90deg,#f87171,#ef4444)' : 'linear-gradient(90deg,#6c63ff,#0ea5e9)', transition: 'width 0.5s' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Plans */}
        <div style={{ padding: '24px 28px 28px', background: '#fff' }}>
          <div style={{ fontWeight: 700, marginBottom: 16, fontSize: '0.82rem', color: '#374151', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Choose a Plan</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
            {PLANS.map(plan => (
              <div key={plan.name} style={{
                padding: '20px 18px', borderRadius: 16, position: 'relative',
                border: `2px solid ${plan.highlight ? plan.color : '#e5e7eb'}`,
                background: plan.highlight ? `linear-gradient(160deg, ${plan.color}0a, ${plan.color}04)` : '#fff',
                transition: 'all 0.2s',
              }}
                onMouseOver={e => { if (!plan.ctaDisabled) e.currentTarget.style.boxShadow = `0 8px 24px ${plan.color}22` }}
                onMouseOut={e => { e.currentTarget.style.boxShadow = 'none' }}>
                {plan.badge && (
                  <div style={{
                    position: 'absolute', top: -10, left: '50%', transform: 'translateX(-50%)',
                    background: plan.color, color: '#fff', padding: '3px 12px', borderRadius: 999,
                    fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.04em', whiteSpace: 'nowrap',
                  }}>{plan.badge}</div>
                )}
                <div style={{ textAlign: 'center', marginBottom: 14 }}>
                  <div style={{ fontSize: '1.8rem', marginBottom: 4 }}>{plan.icon}</div>
                  <div style={{ fontWeight: 800, fontSize: '1rem', color: plan.color, marginBottom: 4 }}>{plan.name}</div>
                  <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 2 }}>
                    <span style={{ fontWeight: 900, fontSize: '1.7rem', color: '#111' }}>{plan.price}</span>
                    <span style={{ fontSize: '0.72rem', color: '#9ca3af' }}>{plan.period}</span>
                  </div>
                  {plan.savings && (
                    <div style={{ marginTop: 4, fontSize: '0.7rem', fontWeight: 700, color: plan.color, background: `${plan.color}14`, padding: '2px 8px', borderRadius: 6, display: 'inline-block' }}>
                      {plan.savings}
                    </div>
                  )}
                </div>
                <ul style={{ listStyle: 'none', marginBottom: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {plan.features.map((f, i) => (
                    <li key={i} style={{ fontSize: '0.76rem', color: '#374151', display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                      <span style={{ color: plan.color, flexShrink: 0, marginTop: 1, fontWeight: 700 }}>✓</span>{f}
                    </li>
                  ))}
                </ul>
                <button disabled={plan.ctaDisabled} onClick={() => handlePlanClick(plan)} style={{
                  width: '100%', padding: '10px', borderRadius: 10, fontWeight: 700,
                  fontSize: '0.82rem', cursor: plan.ctaDisabled ? 'default' : 'pointer',
                  border: 'none', background: plan.ctaDisabled ? '#f3f4f6' : plan.color,
                  color: plan.ctaDisabled ? '#9ca3af' : '#fff', fontFamily: 'var(--font-main)',
                }}
                  onMouseOver={e => { if (!plan.ctaDisabled) e.currentTarget.style.opacity = '0.85' }}
                  onMouseOut={e => { e.currentTarget.style.opacity = '1' }}>
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>

          {/* Free reminder */}
          <div style={{ marginTop: 18, padding: '12px 16px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: '1.4rem' }}>🎁</span>
            <div>
              <div style={{ fontWeight: 700, color: '#15803d', fontSize: '0.85rem' }}>Free Plan Always Available!</div>
              <div style={{ color: '#166534', fontSize: '0.78rem' }}>
                {usage
                  ? <>Continue free after <strong>{countdown}</strong> when your daily limit resets at midnight. No card required!</>
                  : <>Stay on the free plan — get {FREE_LIMIT} AI uses per day, all features, resets every 24 hours. No card needed!</>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
