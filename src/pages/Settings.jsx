import { useState } from 'react'

const SECTIONS = ['General', 'Integrations', 'Notifications', 'Security', 'AI Settings', 'Billing']

function Toggle({ defaultOn }) {
  const [on, setOn] = useState(defaultOn)
  return (
    <div onClick={() => setOn(p => !p)} style={{ width:38, height:22, borderRadius:11, background: on ? 'var(--accent)' : 'var(--bg3)', border:'1px solid var(--border2)', position:'relative', cursor:'pointer', flexShrink:0, transition:'background 0.2s' }}>
      <div style={{ position:'absolute', top:3, left: on ? 18 : 3, width:14, height:14, borderRadius:'50%', background:'#fff', transition:'left 0.2s' }}/>
    </div>
  )
}

export default function Settings() {
  const [section, setSection] = useState('General')
  const [apiKey, setApiKey] = useState('')
  const [saved, setSaved] = useState(false)

  const save = () => {
    if (apiKey) localStorage.setItem('hrms_ai_key', apiKey)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div>
      <h2 style={{ fontFamily:'var(--font-d)', fontSize:20, fontWeight:700, marginBottom:20 }}>Settings</h2>
      <div style={{ display:'grid', gridTemplateColumns:'180px 1fr', gap:14 }}>
        <div className="card" style={{ padding:'8px 0', alignSelf:'start' }}>
          {SECTIONS.map(s => (
            <div key={s} onClick={() => setSection(s)} style={{ padding:'10px 16px', fontSize:13, cursor:'pointer', borderLeft:`2px solid ${section===s?'var(--accent)':'transparent'}`, color: section===s?'var(--accent)':'var(--text2)', background: section===s?'rgba(79,142,247,0.06)':'transparent', fontWeight: section===s?500:400 }}>
              {s}
            </div>
          ))}
        </div>
        <div>
          {section === 'General' && (
            <div className="card">
              <div className="card-title">Company Settings</div>
              <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
                {[['Company Name','HRMSai Demo Corp'],['Industry','Technology'],['Country','India'],['Currency','INR (₹)'],['Fiscal Year Start','April'],['Employee ID Format','EMP-{0000}']].map(([l,v])=>(
                  <div key={l}>
                    <div style={{ fontSize:12, color:'var(--text3)', marginBottom:6 }}>{l}</div>
                    <input className="input-field" defaultValue={v}/>
                  </div>
                ))}
                <button className="btn-primary" style={{ alignSelf:'flex-start', padding:'9px 20px' }}>Save Changes</button>
              </div>
            </div>
          )}
          {section === 'AI Settings' && (
            <div>
              <div className="card" style={{ marginBottom:14 }}>
                <div className="card-title">Anthropic API Key</div>
                <p style={{ fontSize:12, color:'var(--text3)', marginBottom:14, lineHeight:1.6 }}>
                  Connect your Anthropic API key to enable live AI features. Get your key at{' '}
                  <a href="https://console.anthropic.com" target="_blank" rel="noreferrer" style={{ color:'var(--accent)' }}>console.anthropic.com</a>.
                </p>
                <div style={{ display:'flex', gap:10 }}>
                  <input className="input-field" type="password" placeholder="sk-ant-api03-…" value={apiKey} onChange={e => setApiKey(e.target.value)} style={{ flex:1 }}/>
                  <button className="btn-primary" onClick={save} style={{ padding:'9px 18px', whiteSpace:'nowrap' }}>{saved ? '✓ Saved!' : 'Save Key'}</button>
                </div>
                <p style={{ fontSize:11, color:'var(--text3)', marginTop:8 }}>Key stored in localStorage. Use a server-side proxy in production.</p>
              </div>
              <div className="card">
                <div className="card-title">AI Feature Toggles</div>
                {[['AI Assistant Chat','Live Q&A with HRMSai',true],['Attrition Risk Scoring','ML-based risk per employee',true],['Payroll Anomaly Detection','Flag unusual payroll patterns',true],['Candidate Match Scoring','AI fit score for applications',true],['Auto-generated Insights','Daily HR insight summaries',false],['Sentiment Analysis (Surveys)','NLP on survey responses',true]].map(([f,d,on])=>(
                  <div key={f} style={{ display:'flex', alignItems:'center', padding:'11px 0', borderBottom:'1px solid var(--border2)' }}>
                    <div style={{ flex:1 }}><div style={{ fontSize:12, fontWeight:500 }}>{f}</div><div style={{ fontSize:11, color:'var(--text3)' }}>{d}</div></div>
                    <Toggle defaultOn={on}/>
                  </div>
                ))}
              </div>
            </div>
          )}
          {section === 'Notifications' && (
            <div className="card">
              <div className="card-title">Notification Preferences</div>
              {[['Payroll approval reminders','Email + In-app',true],['Attrition risk alerts','In-app',true],['Leave request approvals','Email',true],['New job applications','In-app',false],['Survey completion reports','Email',true],['Compliance deadline alerts','Email + In-app',true],['Onboarding milestone nudges','In-app',true],['AI insight digest','Email (weekly)',false]].map(([f,ch,on])=>(
                <div key={f} style={{ display:'flex', alignItems:'center', padding:'11px 0', borderBottom:'1px solid var(--border2)' }}>
                  <div style={{ flex:1 }}><div style={{ fontSize:12, fontWeight:500 }}>{f}</div><div style={{ fontSize:11, color:'var(--text3)' }}>{ch}</div></div>
                  <Toggle defaultOn={on}/>
                </div>
              ))}
            </div>
          )}
          {section === 'Integrations' && (
            <div className="card">
              <div className="card-title">Connected Integrations</div>
              {[['Slack','Team notifications & bot','green','Connected'],['Google Workspace','SSO, Calendar, Drive','green','Connected'],['Jira','Sprint & task sync','blue','Configure'],['Razorpay','Payroll bank transfers','orange','Pending'],['Greythr','Payroll & compliance','gray','Not connected'],['Darwinbox','Legacy HRMS import','gray','Not connected']].map(([n,d,c,s])=>(
                <div key={n} style={{ display:'flex', alignItems:'center', padding:'12px 0', borderBottom:'1px solid var(--border2)', gap:12 }}>
                  <div style={{ width:36, height:36, borderRadius:10, background:'var(--bg3)', border:'1px solid var(--border2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, fontWeight:700, color:'var(--text2)', fontFamily:'var(--font-d)', flexShrink:0 }}>{n[0]}</div>
                  <div style={{ flex:1 }}><div style={{ fontSize:13, fontWeight:500 }}>{n}</div><div style={{ fontSize:11, color:'var(--text3)' }}>{d}</div></div>
                  <button className="btn-sm" style={{ fontSize:11, padding:'4px 12px', color: c==='green'?'var(--success)':c==='blue'?'var(--accent)':'var(--text2)' }}>{s}</button>
                </div>
              ))}
            </div>
          )}
          {section === 'Security' && (
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <div className="card">
                <div className="card-title">Access & Permissions</div>
                {[['Admin','Full access · 3 users'],['HR Manager','Payroll, HRIS, Benefits · 8 users'],['Recruiter','Recruit, Job Board, ATS · 5 users'],['Employee','Self-service only · 1,268 users']].map(([r,d])=>(
                  <div key={r} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'10px 0', borderBottom:'1px solid var(--border2)' }}>
                    <div><div style={{ fontSize:12, fontWeight:500 }}>{r}</div><div style={{ fontSize:11, color:'var(--text3)' }}>{d}</div></div>
                    <button className="btn-sm" style={{ fontSize:11 }}>Edit</button>
                  </div>
                ))}
              </div>
              <div className="card">
                <div className="card-title">Security Settings</div>
                {[['Two-factor authentication','Required for Admin & HR roles',true],['Session timeout','Auto-logout after 8h',true],['IP allowlisting','Office network only',false],['Audit log retention','90 days',true]].map(([f,d,on])=>(
                  <div key={f} style={{ display:'flex', alignItems:'center', padding:'10px 0', borderBottom:'1px solid var(--border2)' }}>
                    <div style={{ flex:1 }}><div style={{ fontSize:12, fontWeight:500 }}>{f}</div><div style={{ fontSize:11, color:'var(--text3)' }}>{d}</div></div>
                    <Toggle defaultOn={on}/>
                  </div>
                ))}
              </div>
            </div>
          )}
          {section === 'Billing' && (
            <div className="card">
              <div className="card-title">Current Plan</div>
              <div style={{ background:'linear-gradient(135deg,rgba(79,142,247,0.1),rgba(124,92,252,0.08))', border:'1px solid rgba(79,142,247,0.2)', borderRadius:12, padding:'20px', marginBottom:16 }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                  <div><div style={{ fontFamily:'var(--font-d)', fontSize:18, fontWeight:800 }}>Enterprise</div><div style={{ fontSize:12, color:'var(--text3)', marginTop:2 }}>Billed annually · Renews Apr 2026</div></div>
                  <div style={{ textAlign:'right' }}><div style={{ fontFamily:'var(--font-d)', fontSize:22, fontWeight:800, color:'var(--accent)' }}>₹2,40,000</div><div style={{ fontSize:11, color:'var(--text3)' }}>/ year</div></div>
                </div>
                <div style={{ marginTop:16, display:'flex', gap:8, flexWrap:'wrap' }}>
                  {['Unlimited employees','AI Analytics','Priority support','Custom integrations','SSO / SAML','Audit logs'].map(f=>(
                    <span key={f} className="badge green" style={{ fontSize:11 }}>✓ {f}</span>
                  ))}
                </div>
              </div>
              <div style={{ fontSize:12, color:'var(--text3)' }}>Seats used: <strong style={{ color:'var(--text)' }}>1,284 / Unlimited</strong></div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
