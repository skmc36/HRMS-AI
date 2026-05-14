export const HeadcountChart = () => <div>Headcount Chart</div>;
export const PayrollTrendChart = () => <div>Payroll Trend Chart</div>;
export const HireTrendChart = () => <div>Hire Trend Chart</div>;
export const DeptPieChart = () => <div>Department Pie Chart</div>;

import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  PieChart, Pie, Cell, RadialBarChart, RadialBar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'

// ── Custom Tooltip ─────────────────────────────────────────────
function CustomTooltip({ active, payload, label, prefix = '', suffix = '' }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background:'var(--bg2)', border:'1px solid var(--border2)', borderRadius:8, padding:'8px 12px', fontSize:12 }}>
      {label && <div style={{ color:'var(--text3)', marginBottom:4 }}>{label}</div>}
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color || 'var(--text)', fontWeight:600 }}>
          {p.name && <span style={{ color:'var(--text2)', fontWeight:400 }}>{p.name}: </span>}
          {prefix}{typeof p.value === 'number' ? p.value.toLocaleString() : p.value}{suffix}
        </div>
      ))}
    </div>
  )
}

// ── Area Chart ─────────────────────────────────────────────────
export function HRAreaChart({ data, dataKey, color = 'var(--accent)', height = 160, prefix = '', suffix = '' }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top:5, right:5, left:-20, bottom:0 }}>
        <defs>
          <linearGradient id={`grad-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor={color} stopOpacity={0.3}/>
            <stop offset="95%" stopColor={color} stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/>
        <XAxis dataKey="name" tick={{ fontSize:11, fill:'var(--text3)' }} axisLine={false} tickLine={false}/>
        <YAxis tick={{ fontSize:11, fill:'var(--text3)' }} axisLine={false} tickLine={false}/>
        <Tooltip content={<CustomTooltip prefix={prefix} suffix={suffix}/>}/>
        <Area type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2} fill={`url(#grad-${dataKey})`}/>
      </AreaChart>
    </ResponsiveContainer>
  )
}

// ── Multi-line Chart ───────────────────────────────────────────
export function HRLineChart({ data, lines, height = 160 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top:5, right:5, left:-20, bottom:0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/>
        <XAxis dataKey="name" tick={{ fontSize:11, fill:'var(--text3)' }} axisLine={false} tickLine={false}/>
        <YAxis tick={{ fontSize:11, fill:'var(--text3)' }} axisLine={false} tickLine={false}/>
        <Tooltip content={<CustomTooltip/>}/>
        <Legend wrapperStyle={{ fontSize:11, color:'var(--text2)' }}/>
        {lines.map(l => (
          <Line key={l.key} type="monotone" dataKey={l.key} name={l.name} stroke={l.color} strokeWidth={2} dot={false}/>
        ))}
      </LineChart>
    </ResponsiveContainer>
  )
}

// ── Bar Chart ──────────────────────────────────────────────────
export function HRBarChart({ data, bars, height = 160, stacked = false }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top:5, right:5, left:-20, bottom:0 }} barCategoryGap="35%">
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false}/>
        <XAxis dataKey="name" tick={{ fontSize:11, fill:'var(--text3)' }} axisLine={false} tickLine={false}/>
        <YAxis tick={{ fontSize:11, fill:'var(--text3)' }} axisLine={false} tickLine={false}/>
        <Tooltip content={<CustomTooltip/>}/>
        {bars.map(b => (
          <Bar key={b.key} dataKey={b.key} name={b.name} fill={b.color} radius={[3,3,0,0]} stackId={stacked ? 'stack' : undefined}/>
        ))}
      </BarChart>
    </ResponsiveContainer>
  )
}

// ── Donut Chart ────────────────────────────────────────────────
export function HRDonutChart({ data, height = 160 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius="55%"
          outerRadius="80%"
          paddingAngle={3}
          dataKey="value"
        >
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.color}/>
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip/>}/>
        <Legend
          wrapperStyle={{ fontSize:11, color:'var(--text2)', paddingTop:8 }}
          formatter={(v) => <span style={{ color:'var(--text2)' }}>{v}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}

// ── Radial Progress Chart ──────────────────────────────────────
export function HRRadialChart({ data, height = 140 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RadialBarChart cx="50%" cy="50%" innerRadius="30%" outerRadius="90%" data={data} startAngle={90} endAngle={-270}>
        <RadialBar background={{ fill:'rgba(255,255,255,0.04)' }} dataKey="value" cornerRadius={4}/>
        <Tooltip content={<CustomTooltip suffix="%"/>}/>
      </RadialBarChart>
    </ResponsiveContainer>
  )
}
