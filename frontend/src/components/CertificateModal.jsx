import { useEffect, useRef } from 'react'

const CERT_THRESHOLD = 50 // pct needed to earn a certificate

export { CERT_THRESHOLD }

export default function CertificateModal({ skill, userName, onClose }) {
  const canvasRef = useRef(null)

  const drawCertificate = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const W = canvas.width
    const H = canvas.height

    // ── Background gradient ──────────────────────────────────────────────
    const bg = ctx.createLinearGradient(0, 0, W, H)
    bg.addColorStop(0, '#0f0c29')
    bg.addColorStop(0.5, '#302b63')
    bg.addColorStop(1, '#24243e')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)

    // ── Decorative corner ornaments ──────────────────────────────────────
    const drawOrnament = (x, y, rotate) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rotate)
      ctx.strokeStyle = 'rgba(108,99,255,0.5)'
      ctx.lineWidth = 1.5
      for (let i = 0; i < 3; i++) {
        ctx.strokeRect(-30 - i * 12, -30 - i * 12, 60 + i * 24, 60 + i * 24)
      }
      ctx.restore()
    }
    drawOrnament(60, 60, Math.PI / 4)
    drawOrnament(W - 60, 60, Math.PI / 4)
    drawOrnament(60, H - 60, Math.PI / 4)
    drawOrnament(W - 60, H - 60, Math.PI / 4)

    // ── Outer border ─────────────────────────────────────────────────────
    const grad = ctx.createLinearGradient(0, 0, W, H)
    grad.addColorStop(0, '#6c63ff')
    grad.addColorStop(0.5, '#00d4aa')
    grad.addColorStop(1, '#6c63ff')
    ctx.strokeStyle = grad
    ctx.lineWidth = 4
    ctx.strokeRect(24, 24, W - 48, H - 48)

    // ── Title ─────────────────────────────────────────────────────────────
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 18px Georgia, serif'
    ctx.textAlign = 'center'
    ctx.letterSpacing = '4px'
    ctx.fillText('SKILLBRIDGE  AI', W / 2, 90)

    // ── Subtitle label ───────────────────────────────────────────────────
    ctx.font = '13px Georgia, serif'
    ctx.fillStyle = '#00d4aa'
    ctx.fillText('✦  CERTIFICATE OF COMPLETION  ✦', W / 2, 118)

    // ── Divider ───────────────────────────────────────────────────────────
    ctx.strokeStyle = 'rgba(255,255,255,0.15)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(80, 132)
    ctx.lineTo(W - 80, 132)
    ctx.stroke()

    // ── "This certifies that" ─────────────────────────────────────────────
    ctx.font = 'italic 14px Georgia, serif'
    ctx.fillStyle = 'rgba(255,255,255,0.65)'
    ctx.fillText('This is to certify that', W / 2, 168)

    // ── Student name ──────────────────────────────────────────────────────
    const nameGrad = ctx.createLinearGradient(0, 170, W, 210)
    nameGrad.addColorStop(0, '#a78bfa')
    nameGrad.addColorStop(1, '#60a5fa')
    ctx.fillStyle = nameGrad
    ctx.font = 'bold 38px Georgia, serif'
    ctx.fillText(userName || 'Student', W / 2, 215)

    // ── "has successfully completed" ──────────────────────────────────────
    ctx.font = 'italic 14px Georgia, serif'
    ctx.fillStyle = 'rgba(255,255,255,0.65)'
    ctx.fillText('has successfully completed the learning path in', W / 2, 248)

    // ── Skill name ────────────────────────────────────────────────────────
    const skillGrad = ctx.createLinearGradient(0, 256, W, 300)
    skillGrad.addColorStop(0, '#ffd93d')
    skillGrad.addColorStop(1, '#ff6b6b')
    ctx.fillStyle = skillGrad
    ctx.font = 'bold 30px Georgia, serif'
    ctx.fillText(`${skill.icon}  ${skill.name}`, W / 2, 296)

    // ── Progress bar ──────────────────────────────────────────────────────
    const barX = W / 2 - 140
    const barY = 318
    ctx.fillStyle = 'rgba(255,255,255,0.1)'
    ctx.beginPath()
    ctx.roundRect(barX, barY, 280, 10, 5)
    ctx.fill()

    const fillGrad = ctx.createLinearGradient(barX, 0, barX + 280, 0)
    fillGrad.addColorStop(0, skill.color || '#6c63ff')
    fillGrad.addColorStop(1, '#00d4aa')
    ctx.fillStyle = fillGrad
    ctx.beginPath()
    ctx.roundRect(barX, barY, Math.min(280, (skill.pct / 100) * 280), 10, 5)
    ctx.fill()

    ctx.fillStyle = 'rgba(255,255,255,0.55)'
    ctx.font = '11px Arial, sans-serif'
    ctx.fillText(`Proficiency: ${skill.pct}%`, W / 2, barY + 24)

    // ── Achievement badges row ─────────────────────────────────────────────
    const badges = ['🎓 Completed', '🏆 Certified', '⭐ Skilled']
    badges.forEach((b, i) => {
      const bx = W / 2 - 140 + i * 100
      ctx.fillStyle = 'rgba(108,99,255,0.25)'
      ctx.beginPath()
      ctx.roundRect(bx, 358, 88, 26, 8)
      ctx.fill()
      ctx.fillStyle = '#e2e8f0'
      ctx.font = '11px Arial, sans-serif'
      ctx.fillText(b, bx + 44, 376)
    })

    // ── Date ──────────────────────────────────────────────────────────────
    const now = new Date()
    const dateStr = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })
    ctx.fillStyle = 'rgba(255,255,255,0.45)'
    ctx.font = '12px Georgia, serif'
    ctx.fillText(`Issued on: ${dateStr}`, W / 2, 415)

    // ── Divider ───────────────────────────────────────────────────────────
    ctx.strokeStyle = 'rgba(255,255,255,0.1)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(80, 428)
    ctx.lineTo(W - 80, 428)
    ctx.stroke()

    // ── Signature lines ───────────────────────────────────────────────────
    ctx.fillStyle = 'rgba(255,255,255,0.6)'
    ctx.font = 'italic bold 14px Georgia'
    ctx.fillText('SkillBridge AI', W / 2 - 120, 460)
    ctx.font = '10px Arial'
    ctx.fillStyle = 'rgba(255,255,255,0.35)'
    ctx.fillText('Platform Director', W / 2 - 120, 474)

    ctx.strokeStyle = 'rgba(255,255,255,0.3)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(W / 2 - 175, 448)
    ctx.lineTo(W / 2 - 65, 448)
    ctx.stroke()

    // ── Cert ID ───────────────────────────────────────────────────────────
    const certId = `SB-${Date.now().toString(36).toUpperCase().slice(-6)}`
    ctx.fillStyle = 'rgba(255,255,255,0.25)'
    ctx.font = '10px monospace'
    ctx.textAlign = 'right'
    ctx.fillText(`Cert ID: ${certId}`, W - 36, H - 30)
    ctx.textAlign = 'center'
    ctx.fillStyle = 'rgba(255,255,255,0.2)'
    ctx.fillText('This certificate is issued by SkillBridge AI — Learn Today, Earn Tomorrow', W / 2, H - 30)
  }

  useEffect(() => {
    setTimeout(drawCertificate, 50)
  }, [skill, userName])

  const handleDownload = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `SkillBridge_Certificate_${skill.name.replace(/\s+/g, '_')}.png`
    link.href = canvas.toDataURL('image/png', 1.0)
    link.click()
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 99999,
      background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(12px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 16, overflowY: 'auto',
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        width: '100%', maxWidth: 680,
        background: 'linear-gradient(135deg, #1a1a2e, #16213e)',
        borderRadius: 24, overflow: 'hidden',
        boxShadow: '0 32px 80px rgba(0,0,0,0.5)',
        border: '1px solid rgba(108,99,255,0.3)',
        animation: 'fadeInUp 0.35s ease-out',
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 24px', display: 'flex', alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}>
          <div>
            <div style={{ fontWeight: 800, color: '#fff', fontSize: '1.1rem' }}>🎓 Your Certificate</div>
            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.78rem', marginTop: 2 }}>
              {skill.icon} {skill.name} — {skill.pct}% proficiency
            </div>
          </div>
          <button onClick={onClose} style={{
            background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: 8,
            color: '#fff', cursor: 'pointer', padding: '6px 12px', fontSize: '0.82rem', fontWeight: 600,
          }}>✕ Close</button>
        </div>

        {/* Canvas */}
        <div style={{ padding: '20px 24px 0' }}>
          <canvas
            ref={canvasRef}
            width={620}
            height={500}
            id="cert-canvas"
            style={{
              width: '100%', height: 'auto', display: 'block',
              borderRadius: 12, border: '1px solid rgba(108,99,255,0.3)',
              boxShadow: '0 8px 32px rgba(108,99,255,0.2)',
            }}
          />
        </div>

        {/* Actions */}
        <div style={{ padding: 24, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button id="download-cert-btn" onClick={handleDownload} style={{
            flex: 1, padding: '14px 20px', borderRadius: 12, fontWeight: 800,
            fontSize: '0.95rem', cursor: 'pointer', border: 'none',
            background: 'linear-gradient(135deg, #6c63ff, #4f46e5)',
            color: '#fff', fontFamily: 'var(--font-main)',
            boxShadow: '0 4px 16px rgba(108,99,255,0.4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          }}
            onMouseOver={e => e.currentTarget.style.opacity = '0.9'}
            onMouseOut={e => e.currentTarget.style.opacity = '1'}>
            ⬇️ Download Certificate (PNG)
          </button>
          <button onClick={onClose} style={{
            padding: '14px 20px', borderRadius: 12, fontWeight: 700,
            fontSize: '0.88rem', cursor: 'pointer',
            border: '1px solid rgba(255,255,255,0.15)',
            background: 'rgba(255,255,255,0.05)',
            color: 'rgba(255,255,255,0.7)', fontFamily: 'var(--font-main)',
          }}>Close</button>
        </div>

        {/* Note */}
        <div style={{ padding: '0 24px 20px', fontSize: '0.75rem', color: 'rgba(255,255,255,0.35)', textAlign: 'center' }}>
          🔒 Certificate is generated locally. Complete more skills to earn more certificates!
        </div>
      </div>
    </div>
  )
}
