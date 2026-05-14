import { useState } from 'react'

const INITIAL = [
  { id:1,  type:'payroll', title:'Payroll approval needed',       sub:'April batch pending your sign-off',       time:'2m ago',  read:false },
  { id:2,  type:'leave',   title:'Leave request — Priya Sharma',  sub:'5 days annual leave Apr 14–18',           time:'14m ago', read:false },
  { id:3,  type:'recruit', title:'New application received',      sub:'Ravi Kumar — Sr. Engineer role',          time:'1h ago',  read:false },
  { id:4,  type:'alert',   title:'Attrition risk flagged',        sub:'Engineering dept — 8 employees at risk',  time:'2h ago',  read:false },
  { id:5,  type:'task',    title:'Task overdue',                  sub:'Compensation benchmark study — 2d late',  time:'3h ago',  read:true  },
  { id:6,  type:'submit',  title:'Submission awaiting review',    sub:'James B — API Rate Limiter code review',  time:'5h ago',  read:true  },
  { id:7,  type:'payroll', title:'Payslips dispatched',           sub:'March batch — 1,284 employees notified',  time:'Yesterday', read:true },
]

const ICONS = {
  payroll: { icon:'₹', bg:'rgba(79,142,247,0.15)',   color:'var(--accent)' },
  leave:   { icon:'📅', bg:'rgba(247,201,79,0.15)',   color:'var(--warn)' },
  recruit: { icon:'👤', bg:'rgba(34,211,165,0.15)',   color:'var(--success)' },
  alert:   { icon:'⚠',  bg:'rgba(247,95,79,0.15)',    color:'var(--danger)' },
  task:    { icon:'✓',  bg:'rgba(124,92,252,0.15)',   color:'var(--accent2)' },
  submit:  { icon:'📄', bg:'rgba(247,149,79,0.15)',   color:'var(--accent4)' },
}

export default function NotificationsPanel({ open, onClose }) {
  const [notifs, setNotifs] = useState(INITIAL)
  const unread = notifs.filter(n => !n.read).length

  const markAll = () => setNotifs(n => n.map(x => ({ ...x, read:true })))
  const dismiss = id => setNotifs(n => n.filter(x => x.id !== id))

  if (!open) return null

  return (
    <>
      <div onClick={onClose} style={{ position:'fixed', inset:0, zIndex:190 }}/>
      <div style={{
        position:'fixed', top:56, right:16, width:360,
        background:'var(--bg2)', border:'1px solid var(--border2)', borderRadius:14,
        boxShadow:'0 20px 60px rgba(0,0,0,0.4)', zIndex:191,
        animation:'fadeDown 0.15s ease',
        maxHeight:'80vh', display:'flex', flexDirection:'column',
      }}>
        <style>{`@keyframes fadeDown{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}`}</style>

        {/* Header */}
        <div style={{ padding:'14px 16px', borderBottom:'1px solid var(--border2)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <span style={{ fontFamily:'var(--font-d)', fontSize:14, fontWeight:700 }}>Notifications</span>
            {unread > 0 && <span className="badge blue" style={{ fontSize:10 }}>{unread} new</span>}
          </div>
          <button className="btn-sm" style={{ fontSize:11, padding:'3px 8px' }} onClick={markAll}>Mark all read</button>
        </div>

        {/* List */}
        <div style={{ overflowY:'auto', flex:1 }}>
          {notifs.map(n => {
            const ic = ICONS[n.type] || ICONS.task
            return (
              <div
                key={n.id}
                style={{
                  display:'flex', gap:12, padding:'12px 16px',
                  background: n.read ? 'transparent' : 'rgba(79,142,247,0.04)',
                  borderBottom:'1px solid var(--border2)',
                  position:'relative',
                }}
              >
                {!n.read && <div style={{ position:'absolute', left:6, top:'50%', transform:'translateY(-50%)', width:5, height:5, borderRadius:'50%', background:'var(--accent)' }}/>}
                <div style={{ width:34, height:34, borderRadius:9, background:ic.bg, display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, flexShrink:0, color:ic.color }}>
                  {ic.icon}
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:12, fontWeight: n.read ? 400 : 600, color:'var(--text)', marginBottom:2 }}>{n.title}</div>
                  <div style={{ fontSize:11, color:'var(--text3)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{n.sub}</div>
                  <div style={{ fontSize:10, color:'var(--text3)', marginTop:3 }}>{n.time}</div>
                </div>
                <button
                  onClick={() => dismiss(n.id)}
                  style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text3)', fontSize:14, padding:0, flexShrink:0 }}
                >×</button>
              </div>
            )
          })}
          {notifs.length === 0 && (
            <div style={{ textAlign:'center', padding:'40px 20px', color:'var(--text3)', fontSize:13 }}>
              No notifications
            </div>
          )}
        </div>

        <div style={{ padding:'10px 16px', borderTop:'1px solid var(--border2)', textAlign:'center' }}>
          <button className="btn-sm" style={{ width:'100%', fontSize:12 }}>View all notifications</button>
        </div>
      </div>
    </>
  )
}
