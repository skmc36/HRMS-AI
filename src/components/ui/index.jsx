// ── StatCard ────────────────────────────────────────────
export function StatCard({ label, value, sub, trend, color = 'blue' }) {
  const trendDown = trend?.startsWith('↓') || trend?.toLowerCase().includes('drop')
  return (
    <div className={`stat-card ${color}`}>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {sub   && <div className="stat-sub">{sub}</div>}
      {trend && <div className={`stat-trend${trendDown ? ' down' : ''}`}>{trend}</div>}
    </div>
  )
}

// ── Badge ───────────────────────────────────────────────
export function Badge({ children, color = 'gray' }) {
  return <span className={`badge ${color}`}>{children}</span>
}

// ── StatusBadge ─────────────────────────────────────────
export function StatusBadge({ status }) {
  const map = {
    Active: 'green', Approved: 'green', Complete: 'green', Done: 'green', 'In Office': 'green',
    Pending: 'orange', Onboarding: 'orange', 'On Break': 'orange', 'In Review': 'blue', Review: 'orange',
    'On Leave': 'orange', Inactive: 'red', Rejected: 'red', Absent: 'red',
    Remote: 'blue', Contract: 'purple',
  }
  return <Badge color={map[status] || 'gray'}>{status}</Badge>
}

// ── AIInsight ───────────────────────────────────────────
export function AIInsight({ children, style }) {
  return (
    <div className="ai-insight" style={style}>
      <div className="ai-icon">✦</div>
      <div className="ai-text">{children}</div>
    </div>
  )
}

// ── ProgressBar ─────────────────────────────────────────
export function ProgressBar({ label, value, pct, color }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, marginBottom:4 }}>
        <span style={{ color:'var(--text2)' }}>{label}</span>
        <span style={{ fontWeight:600 }}>{value ?? `${pct}%`}</span>
      </div>
      <div className="bar-wrap">
        <div className="bar-fill" style={{ width: typeof pct === 'number' ? `${pct}%` : pct, background: color || 'var(--accent)' }} />
      </div>
    </div>
  )
}

// ── Avatar ──────────────────────────────────────────────
export function Avatar({ initials, size = 30, gradient = '135deg, var(--accent), var(--accent2)' }) {
  return (
    <div className="av" style={{ width: size, height: size, fontSize: size * 0.37, background: `linear-gradient(${gradient})`, color: '#fff' }}>
      {initials}
    </div>
  )
}

// ── SectionHeader ───────────────────────────────────────
export function SectionHeader({ title, subtitle, action }) {
  return (
    <div className="sec-head">
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

// ── ChipGroup ───────────────────────────────────────────
export function ChipGroup({ options, active, onChange }) {
  return (
    <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:14 }}>
      {options.map(o => (
        <div key={o} className={`chip${active === o ? ' active' : ''}`} onClick={() => onChange(o)}>{o}</div>
      ))}
    </div>
  )
}

// ── DataTable ───────────────────────────────────────────
export function DataTable({ columns, data, renderRow }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>{columns.map(c => <th key={c}>{c}</th>)}</tr>
        </thead>
        <tbody>
          {data.map((row, i) => renderRow(row, i))}
        </tbody>
      </table>
    </div>
  )
}

// ── ComingSoon ──────────────────────────────────────────
export function ComingSoon({ icon, title, description, cta = 'Get Early Access' }) {
  return (
    <div className="coming-soon">
      <div className="cs-icon">{icon}</div>
      <h2>{title}</h2>
      <p>{description}</p>
      <button className="btn-primary" style={{ padding:'10px 28px', fontSize:13 }}>{cta}</button>
    </div>
  )
}
