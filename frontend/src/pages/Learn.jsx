import { useState, useRef } from 'react'
import { api } from '../services/lang'
import { recordActivity } from '../services/skillTracker'
import { checkUsage, recordUsage } from '../services/usageLimit'
import UpgradeModal from '../components/UpgradeModal'

const modes = [
  { key: 'explain', label: 'Explain Simply', icon: '📖' },
  { key: 'summary', label: 'Summarize', icon: '📝' },
  { key: 'quiz', label: 'Make Quiz', icon: '🧠' },
]

export default function Learn({ lang }) {
  const [text, setText] = useState('')
  const [mode, setMode] = useState('explain')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState('')
  const [error, setError] = useState('')
  const [fileName, setFileName] = useState('')
  const [showUpgrade, setShowUpgrade] = useState(false)
  const [usageInfo, setUsageInfo] = useState(null)
  const fileRef = useRef()

  const handleFile = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setFileName(file.name)
    const reader = new FileReader()
    reader.onload = (ev) => setText(ev.target.result)
    reader.readAsText(file)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (!file) return
    setFileName(file.name)
    const reader = new FileReader()
    reader.onload = (ev) => setText(ev.target.result)
    reader.readAsText(file)
  }

  const handleAnalyze = async () => {
    if (!text.trim()) { setError('Please paste notes or upload a file!'); return }
    const usage = checkUsage('learn')
    if (!usage.allowed) { setUsageInfo(usage); setShowUpgrade(true); return }
    setError(''); setLoading(true); setResult('')
    try {
      recordActivity(text.slice(0, 200), 30)
      const data = await api.explain(text, mode, lang)
      if (data.success) {
        setResult(data.content)
        recordUsage('learn')
        await api.updateXP(mode === 'quiz' ? 50 : 30, mode === 'quiz' ? 'Quiz Generated' : mode === 'explain' ? 'Notes Explained' : 'Summary Created')
      } else setError('Something went wrong. Try again.')
    } catch { setError('Cannot connect to server. Make sure backend is running.') }
    finally { setLoading(false) }
  }

  const speak = () => {
    if (!result || !window.speechSynthesis) return
    const utterance = new SpeechSynthesisUtterance(result.replace(/[#*`]/g, ''))
    const voices = window.speechSynthesis.getVoices()
    if (lang === 'hi') { const v = voices.find(v => v.lang.startsWith('hi')); if (v) utterance.voice = v }
    utterance.rate = 0.9
    window.speechSynthesis.speak(utterance)
  }

  // Simple markdown renderer
  const renderMarkdown = (md) => {
    const lines = md.split('\n')
    return lines.map((line, i) => {
      if (line.startsWith('# ')) return <h1 key={i} style={{ fontSize:'1.4rem', fontWeight:900, color:'var(--primary-light)', margin:'16px 0 8px' }}>{line.slice(2)}</h1>
      if (line.startsWith('## ')) return <h2 key={i} style={{ fontSize:'1.15rem', fontWeight:800, color:'var(--secondary)', margin:'14px 0 6px' }}>{line.slice(3)}</h2>
      if (line.startsWith('### ')) return <h3 key={i} style={{ fontSize:'1rem', fontWeight:700, color:'var(--accent2)', margin:'10px 0 4px' }}>{line.slice(4)}</h3>
      if (line.startsWith('- ') || line.startsWith('* ')) return <div key={i} style={{ display:'flex', gap:8, marginBottom:4 }}><span style={{ color:'var(--primary)' }}>▸</span><span style={{ color:'var(--text-2)' }} dangerouslySetInnerHTML={{ __html: boldify(line.slice(2)) }} /></div>
      if (/^\d+\./.test(line)) return <div key={i} style={{ display:'flex', gap:8, marginBottom:4 }}><span style={{ color:'var(--secondary)', fontWeight:700, minWidth:20 }}>{line.match(/^\d+/)[0]}.</span><span style={{ color:'var(--text-2)' }} dangerouslySetInnerHTML={{ __html: boldify(line.replace(/^\d+\.\s*/,'')) }} /></div>
      if (line.startsWith('**') && line.endsWith('**')) return <p key={i} style={{ fontWeight:700, color:'var(--text-1)', margin:'8px 0' }}>{line.slice(2,-2)}</p>
      if (line === '---') return <hr key={i} style={{ border:'none', borderTop:'1px solid var(--glass-border)', margin:'16px 0' }} />
      if (line.trim() === '') return <div key={i} style={{ height:8 }} />
      return <p key={i} style={{ color:'var(--text-2)', marginBottom:4 }} dangerouslySetInnerHTML={{ __html: boldify(line) }} />
    })
  }
  const boldify = (s) => s.replace(/\*\*(.*?)\*\*/g, '<strong style="color:var(--text-1)">$1</strong>').replace(/`(.*?)`/g, '<code style="background:rgba(108,99,255,0.15);padding:1px 6px;border-radius:4px;color:var(--primary-light)">$1</code>')

  return (
    <div className="section" id="learn-page">
      {showUpgrade && <UpgradeModal feature="learn" usage={usageInfo} onClose={() => setShowUpgrade(false)} />}
      <div className="container">
        <div className="page-header">
          <span className="badge badge-warning mb-12">AI Learning</span>
          <h1>{lang === 'hi' ? 'AI लर्निंग असिस्टेंट' : lang === 'mr' ? 'AI शिक्षण सहाय्यक' : 'AI Learning Assistant'}</h1>
          <p>{lang === 'hi' ? 'नोट्स अपलोड करें → सरल व्याख्या, सारांश और क्विज़ पाएं।' : 'Upload notes or paste text → get simple explanations, summaries, and quizzes.'}</p>
        </div>

        <div className="learn-container">
          {/* Left — Input */}
          <div>
            {/* Upload Zone */}
            <div className="upload-zone mb-20" id="upload-zone" onDrop={handleDrop} onDragOver={e=>e.preventDefault()} onClick={() => fileRef.current.click()}>
              <input ref={fileRef} type="file" accept=".txt,.md,.csv" style={{ display:'none' }} onChange={handleFile} id="file-upload" />
              <div className="upload-icon">📂</div>
              <div style={{ fontWeight:700, marginBottom:6 }}>{fileName || (lang === 'hi' ? 'फ़ाइल अपलोड करें' : 'Drop file or click to upload')}</div>
              <div style={{ fontSize:'0.82rem', color:'var(--text-2)' }}>.txt, .md files supported</div>
            </div>

            {/* OR divider */}
            <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:16 }}>
              <div style={{ flex:1, height:1, background:'var(--glass-border)' }} />
              <span style={{ fontSize:'0.82rem', color:'var(--text-2)', fontWeight:600 }}>OR PASTE NOTES</span>
              <div style={{ flex:1, height:1, background:'var(--glass-border)' }} />
            </div>

            <textarea className="textarea" id="notes-input" placeholder={lang === 'hi' ? 'यहाँ अपने नोट्स पेस्ट करें...' : 'Paste your study notes here...'} value={text} onChange={e => setText(e.target.value)} style={{ minHeight:200, marginBottom:16 }} />

            {/* Mode Tabs */}
            <div style={{ marginBottom:12 }}>
              <div className="input-label">{lang === 'hi' ? 'मोड चुनें' : 'Choose Mode'}</div>
              <div className="mode-tabs" id="mode-tabs">
                {modes.map(m => (
                  <button key={m.key} className={`mode-tab${mode === m.key ? ' active' : ''}`} id={`mode-${m.key}`} onClick={() => setMode(m.key)}>
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {error && <div style={{ color:'var(--error)', fontSize:'0.85rem', marginBottom:12, padding:'10px 14px', background:'rgba(239,68,68,0.1)', borderRadius:'8px' }}>⚠️ {error}</div>}
            <button className="btn btn-primary w-full btn-lg" id="analyze-btn" onClick={handleAnalyze} disabled={loading}>
              {loading ? 'Analyzing...' : (lang === 'hi' ? 'विश्लेषण करें' : 'Analyze My Notes')}
            </button>
          </div>

          {/* Right — Output */}
          <div>
            <div className="glass-card" style={{ padding:24, minHeight:400 }}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20, paddingBottom:16, borderBottom:'1px solid var(--glass-border)' }}>
                <div style={{ fontWeight:700, display:'flex', alignItems:'center', gap:8 }}>
                  {modes.find(m=>m.key===mode)?.icon} <span className="gradient-text">AI{lang==='hi'?' उत्तर':lang==='mr'?' उत्तर':' Response'}</span>
                </div>
                {result && (
                  <div style={{ display:'flex', gap:8 }}>
                    <button className="btn btn-secondary btn-sm" id="speak-btn" onClick={speak} title="Read aloud">Speak</button>
                    <button className="btn btn-secondary btn-sm" id="copy-btn" onClick={() => navigator.clipboard.writeText(result)}>Copy</button>
                  </div>
                )}
              </div>

              {loading && (
                <div className="ai-thinking">
                  <div className="thinking-dots"><span/><span/><span/></div>
                  <span>{lang==='hi'?'AI सोच रहा है...':'AI is processing your notes...'}</span>
                </div>
              )}

              {!loading && !result && (
                <div style={{ textAlign:'center', padding:'60px 20px', color:'var(--text-3)' }}>
                  <div style={{ fontSize:'3rem', marginBottom:12 }}>🤖</div>
                  <div style={{ fontWeight:600, marginBottom:6 }}>AI Ready</div>
                  <div style={{ fontSize:'0.85rem' }}>Upload notes and click Analyze</div>
                </div>
              )}

              {result && !loading && (
                <div className="markdown-content" id="ai-output" style={{ animation:'fadeInUp 0.4s ease-out' }}>
                  {renderMarkdown(result)}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
