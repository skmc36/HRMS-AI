import { useEffect } from 'react'

export default function Modal({ open, onClose, title, width = 520, children }) {
  useEffect(() => {
    const handler = e => { if (e.key === 'Escape') onClose() }
    if (open) document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.55)', zIndex:300, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div style={{
        background: 'var(--bg2)', border: '1px solid var(--border2)', borderRadius: 14,
        width: '100%', maxWidth: width, maxHeight: '90vh', overflowY: 'auto',
        animation: 'modalIn 0.18s ease',
      }}>
        <style>{`@keyframes modalIn { from { opacity:0; transform: scale(.96) translateY(8px) } to { opacity:1; transform: scale(1) translateY(0) } }`}</style>

        {/* Header */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'18px 22px 16px', borderBottom:'1px solid var(--border2)' }}>
          <div style={{ fontFamily:'var(--font-d)', fontSize:16, fontWeight:700 }}>{title}</div>
          <button
            onClick={onClose}
            style={{ background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:7, width:28, height:28, cursor:'pointer', color:'var(--text2)', fontSize:16, display:'flex', alignItems:'center', justifyContent:'center', lineHeight:1 }}
          >×</button>
        </div>

        <div style={{ padding:'20px 22px' }}>{children}</div>
      </div>
    </div>
  )
}

// Form helpers
export function FormField({ label, children, required }) {
  return (
    <div style={{ marginBottom:16 }}>
      <label style={{ fontSize:12, fontWeight:500, color:'var(--text2)', display:'block', marginBottom:6 }}>
        {label}{required && <span style={{ color:'var(--danger)', marginLeft:2 }}>*</span>}
      </label>
      {children}
    </div>
  )
}

export function FormInput({ ...props }) {
  return (
    <input
      className="input-field"
      {...props}
    />
  )
}

export function FormSelect({ children, ...props }) {
  return (
    <select
      className="input-field"
      style={{ cursor:'pointer' }}
      {...props}
    >
      {children}
    </select>
  )
}

export function FormRow({ children }) {
  return <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>{children}</div>
}

export function ModalActions({ onCancel, onConfirm, confirmLabel = 'Save', cancelLabel = 'Cancel', loading }) {
  return (
    <div style={{ display:'flex', justifyContent:'flex-end', gap:10, marginTop:24, paddingTop:16, borderTop:'1px solid var(--border2)' }}>
      <button className="btn-sm" onClick={onCancel}>{cancelLabel}</button>
      <button
        className="btn-primary"
        onClick={onConfirm}
        disabled={loading}
        style={{ opacity: loading ? 0.7 : 1 }}
      >
        {loading ? 'Saving…' : confirmLabel}
      </button>
    </div>
  )
}
