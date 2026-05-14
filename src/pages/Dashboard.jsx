import { useNavigate } from 'react-router-dom'
import { StatCard, AIInsight, ProgressBar, Avatar } from '../components/ui'
import { HeadcountChart, PayrollTrendChart, HireTrendChart, DeptPieChart } from '../components/ui/Charts'
import { departments, pendingActions } from '../data/mockData'

export default function Dashboard() {
  const navigate = useNavigate()
  return (
    <div>
      <AIInsight style={{ marginBottom:20 }}>
        <strong>AI Insight:</strong> Payroll for April closes in <strong>3 days</strong>. 2 contractors need onboarding.
        Turnover risk flagged in <strong>Engineering</strong> — scores dropped 12% this quarter.{' '}
        <a href="#" onClick={e=>{e.preventDefault();navigate('/ai-analytics')}}>View recommendations →</a>
      </AIInsight>

      <div className="stat-grid">
        <StatCard label="Total Employees"  value="1,284"  trend="↑ +14 this month"      color="blue"/>
        <StatCard label="Monthly Payroll"  value="₹4.2Cr" trend="↑ +3.2% vs last month" color="purple"/>
        <StatCard label="Open Positions"   value="67"     trend="↓ 12 filled this week"  color="green"/>
        <StatCard label="Attendance Today" value="94.2%"  sub="1,208 / 1,284 present"    color="orange"/>
      </div>

      {/* Charts row */}
      <div className="grid-2 mb-16">
        <div className="card">
          <div className="card-title">Headcount Trend — 6 months</div>
          <HeadcountChart/>
        </div>
        <div className="card">
          <div className="card-title">Payroll — Gross vs Net (₹Cr)</div>
          <PayrollTrendChart/>
        </div>
      </div>

      <div className="grid-2-1 mb-16">
        <div className="grid-2" style={{ gap:14 }}>
          <div className="card">
            <div className="card-title">Hire / Exit Trend</div>
            <HireTrendChart/>
          </div>
          <div className="card">
            <div className="card-title">Headcount by Dept</div>
            <DeptPieChart/>
          </div>
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div className="card">
            <div className="card-title">Pending Actions</div>
            {pendingActions.map(a => (
              <div key={a.label} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid var(--border2)' }}>
                <span style={{ fontSize:12, color:'var(--text2)' }}>{a.label}</span>
                <button className="btn-sm" style={{ fontSize:11, padding:'3px 9px' }} onClick={() => navigate(a.path)}>Review</button>
              </div>
            ))}
          </div>
          <div className="card">
            <div className="card-title">Today's Highlights</div>
            {[
              { dot:'var(--success)', title:'Payroll approved',    sub:'March batch — ₹4.1Cr' },
              { dot:'var(--accent)',  title:'5 new applications',  sub:'Senior Engineer role' },
              { dot:'var(--accent4)', title:'Survey launched',     sub:'Q2 engagement pulse' },
              { dot:'var(--danger)', title:'2 attrition alerts',   sub:'Engineering — high risk' },
            ].map(h => (
              <div className="tl-item" key={h.title}>
                <div className="tl-dot" style={{ background:h.dot }}/>
                <div>
                  <div style={{ fontSize:12, fontWeight:500 }}>{h.title}</div>
                  <div style={{ fontSize:11, color:'var(--text3)' }}>{h.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Employee table */}
      <div className="card">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
          <div className="card-title" style={{ marginBottom:0 }}>Employee Directory</div>
          <button className="btn-sm" onClick={() => navigate('/hr/hris')}>View all →</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>{['Employee','Department','Role','Status','Location','Join Date',''].map(c=><th key={c}>{c}</th>)}</tr>
            </thead>
            <tbody>
              {[
                [1,'Priya Sharma','PS','Engineering','Sr. Engineer','Active','Bengaluru','Jan 2023'],
                [2,'Amit Verma','AV','Product','Product Manager','Active','Remote','Mar 2022'],
                [3,'Sara Johnson','SJ','Sales','AE Manager','Active','Mumbai','Jun 2021'],
                [4,'Dev Patel','DP','HR','HR Business Partner','Active','Delhi','Aug 2023'],
                [5,'Meera R.','MR','Finance','Financial Analyst','On Leave','Bengaluru','Dec 2022'],
              ].map(([id,name,init,dept,role,status,loc,join]) => (
                <tr key={name} style={{ cursor:'pointer' }} onClick={() => navigate(`/hr/hris/${id}`)}>
                  <td><div className="av-row"><Avatar initials={init} size={28}/><span style={{fontSize:13,fontWeight:500}}>{name}</span></div></td>
                  <td style={{fontSize:12,color:'var(--text2)'}}>{dept}</td>
                  <td style={{fontSize:12}}>{role}</td>
                  <td><span className={`badge ${status==='Active'?'green':'orange'}`}>{status}</span></td>
                  <td style={{fontSize:12,color:'var(--text2)'}}>{loc}</td>
                  <td style={{fontSize:12,color:'var(--text3)'}}>{join}</td>
                  <td><span style={{fontSize:11,color:'var(--accent)'}}>View →</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
