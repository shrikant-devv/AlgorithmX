import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PLANS } from '../components/UpgradeModal'
import { FREE_LIMIT } from '../services/usageLimit'

const FAQ = [
  { q: 'Can I use SkillBridge AI for free?', a: `Yes! The Free plan gives you ${FREE_LIMIT} AI uses per feature per day — all features included, no credit card needed. Your usage resets automatically every midnight.` },
  { q: "What's the difference between Student+ and Pro?", a: "Student+ gives you 30 uses/day and email support for \u20b9499/month. Pro gives unlimited uses, recruiter direct contact, and priority AI for \u20b9999 per 3 months \u2014 that's just \u20b9333/month, saving you \u20b9498 over buying monthly." },
  { q: 'When will payments go live?', a: 'We\'re integrating UPI, Razorpay, and card payments. Click any upgrade button and we\'ll notify you as soon as it\'s live with a special early-bird discount!' },
  { q: 'Do you offer refunds?', a: 'Yes — if you upgrade and aren\'t satisfied within 7 days, we\'ll refund you fully. No questions asked.' },
  { q: 'Does the platform work for non-tech students?', a: 'Absolutely! SkillBridge AI supports Healthcare/Nursing, Teaching, Business, Marketing, Design, Language, Finance, and many more fields — not just tech.' },
  { q: 'Is this available in Hindi and Marathi?', a: 'Yes! All AI features, career predictions, roadmaps, and the entire interface support English, Hindi, and Marathi.' },
]

const COMPARISON = [
  { feature: 'AI uses per day', free: `${FREE_LIMIT}`, student: '30', pro: 'Unlimited' },
  { feature: 'Career Prediction', free: '✓', student: '✓', pro: '✓' },
  { feature: 'AI Roadmap Generator', free: '✓', student: '✓', pro: '✓' },
  { feature: 'AI Learning Assistant', free: '✓', student: '✓', pro: '✓' },
  { feature: 'Mock Interview Coach', free: '✓', student: '✓', pro: '✓' },
  { feature: 'Gig Applications', free: '✓', student: '✓', pro: '✓' },
  { feature: 'Skill Progress Tracking', free: '✓', student: '✓', pro: '✓' },
  { feature: 'Career PDF Export', free: '—', student: '✓', pro: '✓' },
  { feature: 'Resume Builder (PDF)', free: '—', student: '—', pro: '✓' },
  { feature: 'Recruiter Direct Contact', free: '—', student: '—', pro: '✓' },
  { feature: 'Priority AI Responses', free: '—', student: '—', pro: '✓' },
  { feature: 'Email Support', free: '—', student: '✓', pro: '✓' },
  { feature: 'Priority Support', free: '—', student: '—', pro: '✓' },
]

function PlanCard({ plan, featured }) {
  const nav = useNavigate()

  return (
    <div style={{
      position: 'relative', padding: '32px 28px',
      background: plan.highlight ? 'linear-gradient(160deg, rgba(108,99,255,0.06), rgba(14,165,233,0.04))' : '#fff',
      border: `2px solid ${plan.highlight ? plan.color : '#e5e7eb'}`,
      borderRadius: 20, display: 'flex', flexDirection: 'column',
      boxShadow: plan.highlight ? `0 8px 40px ${plan.color}20` : '0 2px 8px rgba(0,0,0,0.06)',
      transition: 'all 0.25s',
      transform: plan.highlight ? 'scale(1.03)' : 'scale(1)',
    }}
      onMouseOver={e => { if (!plan.highlight) e.currentTarget.style.boxShadow = `0 12px 32px ${plan.color}18`; e.currentTarget.style.borderColor = plan.color }}
      onMouseOut={e => { if (!plan.highlight) e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'; e.currentTarget.style.borderColor = plan.highlight ? plan.color : '#e5e7eb' }}>

      {plan.badge && (
        <div style={{
          position: 'absolute', top: -14, left: '50%', transform: 'translateX(-50%)',
          background: `linear-gradient(135deg, ${plan.color}, ${plan.color}cc)`,
          color: '#fff', padding: '5px 18px', borderRadius: 999,
          fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.04em',
          whiteSpace: 'nowrap', boxShadow: `0 4px 12px ${plan.color}40`,
        }}>{plan.badge}</div>
      )}

      {/* Icon + Name */}
      <div style={{ textAlign: 'center', marginBottom: 20 }}>
        <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>{plan.icon}</div>
        <div style={{ fontWeight: 800, fontSize: '1.2rem', color: plan.color, marginBottom: 2 }}>{plan.name}</div>
        <div style={{ color: '#6b7280', fontSize: '0.82rem' }}>
          {plan.name === 'Free' ? 'Always free, forever' : plan.name === 'Student+' ? 'Best for active learners' : 'Best value for serious students'}
        </div>
      </div>

      {/* Price */}
      <div style={{ textAlign: 'center', marginBottom: 24, padding: '16px', background: `${plan.color}08`, borderRadius: 14 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center', gap: 2 }}>
          <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#374151', marginTop: 8 }}>₹</span>
          <span style={{ fontWeight: 900, fontSize: '3rem', color: '#111', lineHeight: 1 }}>{plan.priceNum === 0 ? '0' : plan.priceNum}</span>
        </div>
        <div style={{ color: '#9ca3af', fontSize: '0.8rem', marginTop: 4 }}>{plan.period}</div>
        {plan.savings && (
          <div style={{ marginTop: 8, fontSize: '0.72rem', fontWeight: 700, color: plan.color, background: `${plan.color}16`, padding: '4px 12px', borderRadius: 8, display: 'inline-block' }}>
            🎉 {plan.savings}
          </div>
        )}
      </div>

      {/* Features */}
      <ul style={{ listStyle: 'none', marginBottom: 24, flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {plan.features.map((f, i) => (
          <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: '0.88rem', color: '#374151' }}>
            <span style={{ width: 20, height: 20, borderRadius: '50%', background: `${plan.color}20`, color: plan.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 800, flexShrink: 0, marginTop: 1 }}>✓</span>
            {f}
          </li>
        ))}
        {plan.notIncluded?.map((f, i) => (
          <li key={`no-${i}`} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: '0.88rem', color: '#d1d5db' }}>
            <span style={{ width: 20, height: 20, borderRadius: '50%', background: '#f3f4f6', color: '#d1d5db', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 800, flexShrink: 0, marginTop: 1 }}>—</span>
            {f}
          </li>
        ))}
      </ul>

      {/* CTA Button */}
      <button
        id={`plan-cta-${plan.name.toLowerCase().replace('+','plus')}`}
        disabled={plan.ctaDisabled}
        onClick={() => {
          if (plan.name === 'Free') { nav('/career') }
          else { alert(`🚧 Payment integration coming soon!\n\nPlan: ${plan.name}\nPrice: ${plan.price}${plan.period}\n\nWe'll notify you when live!`) }
        }}
        style={{
          width: '100%', padding: '14px', borderRadius: 12, fontWeight: 800,
          fontSize: '0.95rem', cursor: plan.ctaDisabled ? 'default' : 'pointer',
          border: plan.ctaDisabled ? 'none' : `2px solid ${plan.color}`,
          background: plan.ctaDisabled ? '#f3f4f6' : plan.highlight ? plan.color : 'transparent',
          color: plan.ctaDisabled ? '#9ca3af' : plan.highlight ? '#fff' : plan.color,
          fontFamily: 'var(--font-main)', transition: 'all 0.2s',
        }}
        onMouseOver={e => { if (!plan.ctaDisabled && !plan.highlight) { e.currentTarget.style.background = plan.color; e.currentTarget.style.color = '#fff' } }}
        onMouseOut={e => { if (!plan.ctaDisabled && !plan.highlight) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = plan.color } }}>
        {plan.cta}
      </button>
    </div>
  )
}

export default function Pricing({ lang }) {
  const nav = useNavigate()
  const [openFaq, setOpenFaq] = useState(null)

  return (
    <div className="section" id="pricing-page">
      <div className="container">

        {/* Header */}
        <div className="page-header" style={{ paddingBottom: 20 }}>
          <span className="badge badge-primary mb-12">💎 Transparent Pricing</span>
          <h1>Simple, Honest Pricing</h1>
          <p style={{ maxWidth: 520, margin: '0 auto' }}>
            Start free — no credit card needed. Upgrade only when you need more power.
            Every plan includes all core features.
          </p>
        </div>

        {/* Trust badges */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 24, flexWrap: 'wrap', marginBottom: 56 }}>
          {[
            { icon: '', text: 'No Credit Card Required' },
            { icon: '', text: '7-Day Money Back' },
            { icon: '', text: 'Cancel Anytime' },
            { icon: '🇮🇳', text: 'UPI / Card Payments' },
          ].map((b, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.82rem', color: '#374151', fontWeight: 600 }}>
              <span>{b.icon}</span>{b.text}
            </div>
          ))}
        </div>

        {/* Plan Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20, alignItems: 'center', marginBottom: 72 }}>
          {PLANS.map(plan => <PlanCard key={plan.name} plan={plan} />)}
        </div>

        {/* Comparison Table */}
        <div style={{ marginBottom: 72 }}>
          <h2 style={{ textAlign: 'center', fontWeight: 900, fontSize: '1.6rem', marginBottom: 8 }}>Full Feature Comparison</h2>
          <p style={{ textAlign: 'center', color: '#6b7280', marginBottom: 32, fontSize: '0.9rem' }}>See everything included in each plan</p>
          <div style={{ overflowX: 'auto', borderRadius: 16, border: '1px solid #e5e7eb', boxShadow: '0 2px 10px rgba(0,0,0,0.06)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
              <thead>
                <tr style={{ background: '#f9fafb', borderBottom: '2px solid #e5e7eb' }}>
                  <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: 700, color: '#374151' }}>Feature</th>
                  {PLANS.map(p => (
                    <th key={p.name} style={{ padding: '16px 20px', textAlign: 'center', fontWeight: 800, color: p.color, background: p.highlight ? `${p.color}06` : undefined }}>
                      {p.icon} {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((row, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #f3f4f6', background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                    <td style={{ padding: '13px 20px', color: '#374151', fontWeight: 500 }}>{row.feature}</td>
                    {[row.free, row.student, row.pro].map((val, j) => (
                      <td key={j} style={{
                        padding: '13px 20px', textAlign: 'center', fontWeight: 600,
                        color: val === '✓' ? '#16a34a' : val === '—' ? '#d1d5db' : '#111',
                        background: PLANS[j].highlight ? `${PLANS[j].color}04` : undefined,
                      }}>
                        {val === '✓' ? <span style={{ fontSize: '1.1rem' }}>✓</span>
                          : val === '—' ? <span style={{ fontSize: '0.85rem', color: '#d1d5db' }}>—</span>
                          : val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQ */}
        <div style={{ maxWidth: 680, margin: '0 auto 72px' }}>
          <h2 style={{ textAlign: 'center', fontWeight: 900, fontSize: '1.6rem', marginBottom: 8 }}>Frequently Asked Questions</h2>
          <p style={{ textAlign: 'center', color: '#6b7280', marginBottom: 32, fontSize: '0.9rem' }}>Everything you need to know</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {FAQ.map((item, i) => (
              <div key={i} id={`faq-${i}`} style={{
                borderRadius: 14, border: '1px solid #e5e7eb', overflow: 'hidden',
                background: '#fff', boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
              }}>
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} style={{
                  width: '100%', padding: '16px 20px', background: 'none', border: 'none',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  cursor: 'pointer', fontFamily: 'var(--font-main)', textAlign: 'left',
                }}>
                  <span style={{ fontWeight: 700, color: '#111', fontSize: '0.92rem', flex: 1 }}>{item.q}</span>
                  <span style={{ color: '#6b7280', fontSize: '1rem', marginLeft: 12, transition: 'transform 0.2s', transform: openFaq === i ? 'rotate(180deg)' : 'none' }}>▾</span>
                </button>
                {openFaq === i && (
                  <div style={{ padding: '0 20px 16px', color: '#6b7280', fontSize: '0.88rem', lineHeight: 1.75, borderTop: '1px solid #f3f4f6' }}>
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div style={{
          textAlign: 'center', padding: '48px 32px',
          background: 'linear-gradient(135deg, rgba(108,99,255,0.08), rgba(14,165,233,0.06))',
          borderRadius: 24, border: '1px solid rgba(108,99,255,0.15)',
          marginBottom: 40,
        }}>
          <div style={{ fontSize: '2.5rem', marginBottom: 12 }}></div>
          <h2 style={{ fontWeight: 900, fontSize: '1.6rem', marginBottom: 10 }}>Start Learning for Free Today</h2>
          <p style={{ color: '#6b7280', maxWidth: 440, margin: '0 auto 28px', lineHeight: 1.6 }}>
            Join thousands of students who've mapped their careers, built skills, and started earning — for free.
          </p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-primary btn-lg" id="pricing-cta-free" onClick={() => nav('/career')}>
               Get Started Free
            </button>
            <button className="btn btn-secondary btn-lg" id="pricing-cta-pro"
              onClick={() => alert('🚧 Payment integration coming soon! We\'ll notify you when live.')}>
               Upgrade to Pro — ₹999/3 months
            </button>
          </div>
          <div style={{ marginTop: 16, fontSize: '0.8rem', color: '#9ca3af' }}>
            No credit card • Cancel anytime • 7-day refund guarantee
          </div>
        </div>

      </div>
    </div>
  )
}
