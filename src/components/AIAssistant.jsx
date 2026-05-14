import { useState, useRef, useEffect } from 'react'
import { askAI } from '../services/anthropic'

const QUICK = [
  'Summarise April payroll risks',
  'Who are the top attrition risks?',
  'Suggest 3 ways to improve eNPS',
  'What compliance issues need attention?',
]

export default function AIAssistant({ open, onClose }) {
  const [msgs, setMsgs] = useState([
    { role: 'assistant', content: "Hi! I'm your HR AI assistant. Ask me anything — payroll, compliance, recruitment, performance, or workforce analytics." }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef(null)
  const abortRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [msgs, loading])

  const send = async (text) => {
    const q = (text || input).trim()
    if (!q || loading) return
    setInput('')
    setError('')
    const userMsgs = [...msgs, { role: 'user', content: q }]
    setMsgs(userMsgs)
    setLoading(true)
    abortRef.current = new AbortController()
    try {
      const apiMsgs = userMsgs
        .filter((m, i) => !(m.role === 'assistant' && i === 0))
        .map(m => ({ role: m.role, content: m.content }))
      const reply = await askAI(apiMsgs, abortRef.current.signal)
      setMsgs(prev => [...prev, { role: 'assistant', content: reply }])
    } catch (e) {
      if (e.name === 'AbortError') return
      setError('Could not reach AI. Add your API key to src/services/anthropic.js')
    } finally {
      setLoading(false)
    }
  }

  const clear = () => {
    setMsgs([{ role: 'assistant', content: 'Conversation cleared. How can I help?' }])
    setError('')
  }

  if (!open) return null

  return (
    <>
      <div onClick={onClose} style={{ position:'fixed', inset:0, zIndex:199 }}/>
      <div style={{
        position:'fixed', right:24, bottom:24, width:380, height:560,
        background:'var(--bg2)', border:'1px solid var(--border2)',
        borderRadius:16, display:'flex', flexDirection:'column',
        zIndex:200, boxShadow:'0 24px 64px rgba(0,0,0,0.5)',
        animation:'slideUp 0.2s ease',
      }}>
        <div style={{ padding:'16px 16px 12px', borderBottom:'1px solid var(--border2)', display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:32, height:32, borderRadius:10, background:'linear-gradient(135deg,var(--accent),var(--accent2))', display:'flex', alignItems:'center', justifyContent:'center', fontSize:15, flexShrink:0, color:'#fff' }}>✦</div>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:13, fontWeight:600, color:'var(--text)' }}>HR AI Assistant</div>
            <div style={{ fontSize:10, color:'var(--accent3)', display:'flex', alignItems:'center', gap:4 }}>
              <div style={{ width:5, height:5, borderRadius:'50%', background:'var(--accent3)' }}/>
              Powered by Claude
            </div>
          </div>
          <button onClick={clear} style={{ background:'none', border:'none', color:'var(--text3)', cursor:'pointer', fontSize:11, padding:'4px 8px', fontFamily:'var(--font)' }}>Clear</button>
          <button onClick={onClose} style={{ background:'none', border:'none', color:'var(--text3)', cursor:'pointer', fontSize:20, lineHeight:1, padding:'0 4px' }}>×</button>
        </div>

        <div style={{ flex:1, overflowY:'auto', padding:'12px 14px', display:'flex', flexDirection:'column', gap:10 }}>
          {msgs.map((m, i) => (
            <div key={i} style={{ display:'flex', gap:8, alignItems:'flex-start', flexDirection: m.role === 'user' ? 'row-reverse' : 'row' }}>
              {m.role === 'assistant' && (
                <div style={{ width:24, height:24, borderRadius:8, background:'linear-gradient(135deg,var(--accent),var(--accent2))', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, flexShrink:0, color:'#fff' }}>✦</div>
              )}
              <div style={{
                maxWidth:'82%', padding:'9px 12px',
                borderRadius: m.role === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                background: m.role === 'user' ? 'linear-gradient(135deg,var(--accent),var(--accent2))' : 'var(--bg3)',
                border: m.role === 'user' ? 'none' : '1px solid var(--border2)',
                fontSize:12.5, color: m.role === 'user' ? '#fff' : 'var(--text)',
                lineHeight:1.65, whiteSpace:'pre-wrap',
              }}>{m.content}</div>
            </div>
          ))}
          {loading && (
            <div style={{ display:'flex', gap:8, alignItems:'flex-start' }}>
              <div style={{ width:24, height:24, borderRadius:8, background:'linear-gradient(135deg,var(--accent),var(--accent2))', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, flexShrink:0, color:'#fff' }}>✦</div>
              <div style={{ background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:'12px 12px 12px 2px', padding:'11px 14px', display:'flex', gap:5, alignItems:'center' }}>
                {[0,1,2].map(i => <div key={i} style={{ width:5, height:5, borderRadius:'50%', background:'var(--accent)', animation:`dotPulse 1.2s ${i*0.22}s infinite ease-in-out` }}/>)}
              </div>
            </div>
          )}
          {error && <div style={{ fontSize:11, color:'var(--danger)', background:'rgba(247,95,79,0.08)', border:'1px solid rgba(247,95,79,0.2)', borderRadius:8, padding:'8px 12px' }}>{error}</div>}
          <div ref={bottomRef}/>
        </div>

        {msgs.length <= 1 && (
          <div style={{ padding:'0 14px 10px', display:'flex', flexWrap:'wrap', gap:5 }}>
            {QUICK.map(q => (
              <button key={q} onClick={() => send(q)} style={{ background:'var(--bg3)', border:'1px solid var(--border2)', color:'var(--text2)', borderRadius:8, padding:'5px 10px', fontSize:10.5, cursor:'pointer', fontFamily:'var(--font)' }}>{q}</button>
            ))}
          </div>
        )}

        <div style={{ padding:'10px 14px 14px', borderTop:'1px solid var(--border2)' }}>
          <div style={{ display:'flex', gap:8, alignItems:'center', background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:10, padding:'8px 12px' }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), send())}
              placeholder="Ask anything about your HR data…"
              style={{ flex:1, background:'none', border:'none', outline:'none', fontSize:12.5, color:'var(--text)', fontFamily:'var(--font)' }}
            />
            <button onClick={() => send()} disabled={!input.trim() || loading} style={{ background: input.trim() ? 'linear-gradient(135deg,var(--accent),var(--accent2))' : 'var(--bg2)', border:'none', borderRadius:7, width:28, height:28, display:'flex', alignItems:'center', justifyContent:'center', cursor: input.trim() ? 'pointer' : 'default', flexShrink:0 }}>
              <svg viewBox="0 0 16 16" width="13" fill="none"><path d="M2 8h12M9 3l5 5-5 5" stroke={input.trim() ? '#fff' : 'var(--text3)'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes slideUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes dotPulse { 0%,100%{opacity:0.3;transform:scale(0.8)} 50%{opacity:1;transform:scale(1.2)} }
      `}</style>
    </>
  )
}
