import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { StatCard, AIInsight, ProgressBar, Avatar, StatusBadge, SectionHeader, ComingSoon } from '../components/ui'
import { AttendanceChart, HireTrendChart, PerformanceRadar, SourcingFunnelChart, TurnoverRiskChart, PayrollTrendChart } from '../components/ui/Charts'
import { payrollSteps, recruitPipeline, tasks as initialTasks, submissions as initialSubmissions, leaveRequests, checkinLog, teamStatus } from '../data/mockData'
import { fetchJobs, createJob } from '../services/jobsApi'
import { useApp } from '../context/AppContext'
import AddEmployeeModal from '../components/AddEmployeeModal'
import { AddTaskModal, AddJobModal, AddSubmissionModal } from '../components/FormModals'

// ── PAYROLL RUN ─────────────────────────────────────────────────────────────
const payrollMonths = [
  { name:'Nov', gross:392, net:336 },{ name:'Dec', gross:401, net:344 },
  { name:'Jan', gross:408, net:350 },{ name:'Feb', gross:415, net:356 },
  { name:'Mar', gross:418, net:358 },{ name:'Apr', gross:420, net:361 },
]
export function PayrollRun() {
  return (
    <div>
      <div className="stat-grid">
        <StatCard label="Gross Pay"       value="₹4.2Cr" trend="April 2025"       color="blue"/>
        <StatCard label="Net Pay"         value="₹3.6Cr" sub="After deductions"   color="green"/>
        <StatCard label="Tax / PF"        value="₹58L"   sub="Compliant"          color="orange"/>
        <StatCard label="Employees Paid"  value="1,284"  trend="↑ 100% processed" color="purple"/>
      </div>
      <div className="grid-2 mb-16">
        <div className="card">
          <div className="card-title">Monthly Payroll Trend (₹ Lakhs)</div>
          <HRBarChart data={payrollMonths} height={160} bars={[
            { key:'gross', name:'Gross', color:'#4f8ef7' },
            { key:'net',   name:'Net',   color:'#22d3a5' },
          ]}/>
        </div>
        <div className="card">
          <div className="card-title">Payroll Breakdown</div>
          {[
            ['Basic Salary','#4f8ef7','52%'],['HRA','#22d3a5','20%'],
            ['Allowances','#f7954f','16%'],['PF / ESI','#f75f4f','8%'],['TDS','#f7c94f','4%'],
          ].map(([l,c,w])=><ProgressBar key={l} label={l} pct={parseInt(w)} color={c}/>)}
        </div>
      </div>
      <div className="grid-2 mb-16">
        <div className="card">
          <div className="card-title">Payroll Run Status</div>
          <div className="table-wrap"><table>
            <thead><tr><th>Step</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>{payrollSteps.map(s=>(
              <tr key={s.step}>
                <td style={{fontSize:12}}>{s.step}</td>
                <td><StatusBadge status={s.status}/></td>
                <td style={{fontSize:12,color:'var(--text3)'}}>{s.date}</td>
              </tr>
            ))}</tbody>
          </table></div>
        </div>
        <div className="card">
          <div className="card-title">Department Payroll Split</div>
          <HRDonutChart
            data={[
              { name:'Engineering', value:148, color:'#4f8ef7' },
              { name:'Sales',       value:76,  color:'#7c5cfc' },
              { name:'Operations',  value:62,  color:'#22d3a5' },
              { name:'Product',     value:58,  color:'#f7954f' },
              { name:'Others',      value:76,  color:'#5a6a85' },
            ]}
            height={165}
          />
        </div>
      </div>
      <AIInsight>
        <strong>AI:</strong> Detected <strong>3 anomalies</strong> — Overtime claims exceed threshold for 2 employees in Engineering.
        PF contribution for 4 new joiners needs verification before bank transfer. Auto-correction available.
      </AIInsight>
    </div>
  )
}

// ── EMPLOYER OF RECORD ───────────────────────────────────────────────────────
export function EmployerOfRecord() {
  const eorData = [
    ['James White','USA','Anthropic Inc.','SOX','Full-time','Active'],
    ['Lena Müller','Germany','GmbH Entity','GDPR','Part-time','Active'],
    ['Chen Wei','Singapore','SG Pte Ltd','MAS','Full-time','Onboarding'],
    ['Fatima Al-H.','UAE','DIFC Entity','DFSA','Contract','Active'],
    ['Sofia Costa','Brazil','BR Ltda','CLT','Full-time','Active'],
  ]
  return (
    <div>
      <div className="stat-grid">
        <StatCard label="Countries"        value="28"   trend="Active EOR coverage" color="blue"/>
        <StatCard label="EOR Employees"    value="312"                               color="green"/>
        <StatCard label="Compliance Score" value="98%"                               color="orange"/>
        <StatCard label="Avg Onboard Time" value="4.2d"                              color="purple"/>
      </div>
      <div className="card">
        <div className="card-title">EOR Employees by Region</div>
        <div className="table-wrap"><table>
          <thead><tr>{['Employee','Country','Entity','Compliance','Contract','Status'].map(c=><th key={c}>{c}</th>)}</tr></thead>
          <tbody>{eorData.map(([n,c,e,comp,ct,s])=>(
            <tr key={n}>
              <td style={{fontSize:12,fontWeight:500}}>{n}</td>
              <td style={{fontSize:12,color:'var(--text2)'}}>{c}</td>
              <td style={{fontSize:12}}>{e}</td>
              <td><span className="badge blue">{comp}</span></td>
              <td style={{fontSize:12,color:'var(--text2)'}}>{ct}</td>
              <td><StatusBadge status={s}/></td>
            </tr>
          ))}</tbody>
        </table></div>
      </div>
    </div>
  )
}

// ── CONTRACTOR OF RECORD ─────────────────────────────────────────────────────
export function ContractorOfRecord() {
  const data = [
    ['Alex Turner','USA','Full-Stack Dev','$85/hr','Dec 2025','W-9 Filed','Active'],
    ['Lena Braun','Germany','ML Engineer','€70/hr','Jun 2025','GDPR OK','Active'],
    ['Ryo Tanaka','Japan','UI Designer','¥9,000/hr','Sep 2025','Pending','Review'],
    ['Ana Lima','Brazil','QA Engineer','R$180/hr','Mar 2026','CLT OK','Active'],
  ]
  return (
    <div>
      <div className="stat-grid">
        <StatCard label="Active CoR"      value="74"   color="blue"/>
        <StatCard label="Countries"       value="18"   color="green"/>
        <StatCard label="Compliance Rate" value="100%" color="orange"/>
        <StatCard label="Monthly Billing" value="₹44L" color="purple"/>
      </div>
      <div className="card">
        <div className="card-title">Contractor of Record Engagements</div>
        <div className="table-wrap"><table>
          <thead><tr>{['Contractor','Country','Role','Rate','Contract End','Compliance','Status'].map(c=><th key={c}>{c}</th>)}</tr></thead>
          <tbody>{data.map(([n,c,r,rt,e,comp,s])=>(
            <tr key={n}>
              <td style={{fontSize:12,fontWeight:500}}>{n}</td>
              <td style={{fontSize:12,color:'var(--text2)'}}>{c}</td>
              <td style={{fontSize:12}}>{r}</td>
              <td style={{fontSize:12,fontWeight:600,color:'var(--accent3)'}}>{rt}</td>
              <td style={{fontSize:12,color:'var(--text3)'}}>{e}</td>
              <td><span className={`badge ${comp.includes('Pending')?'orange':'green'}`}>{comp}</span></td>
              <td><StatusBadge status={s}/></td>
            </tr>
          ))}</tbody>
        </table></div>
      </div>
    </div>
  )
}

// ── CONTRACTOR MANAGEMENT ────────────────────────────────────────────────────
export function ContractorMgmt() {
  const data = [
    ['Alex Turner','Full-Stack Dev','₹8,500/hr','Active','Complete'],
    ['Nisha Patel','UX Designer','₹6,000/hr','Active','Complete'],
    ['Marco Rossi','Data Engineer','₹9,200/hr','Onboarding','Pending'],
    ['Lin Xiao','ML Engineer','₹11,000/hr','Review','In Progress'],
    ['James Cook','DevOps','₹7,800/hr','Active','Complete'],
  ]
  return (
    <div>
      <div className="stat-grid">
        <StatCard label="Active Contractors"    value="189"  color="blue"/>
        <StatCard label="Invoices This Month"   value="₹92L" color="green"/>
        <StatCard label="Pending Onboard"       value="7"    color="orange"/>
        <StatCard label="Countries"             value="14"   color="purple"/>
      </div>
      <div className="card">
        <div className="card-title">Contractor Pipeline</div>
        <div className="table-wrap"><table>
          <thead><tr>{['Contractor','Skill','Rate','Stage','Compliance','Action'].map(c=><th key={c}>{c}</th>)}</tr></thead>
          <tbody>{data.map(([n,s,r,st,comp])=>(
            <tr key={n}>
              <td style={{fontSize:12,fontWeight:500}}>{n}</td>
              <td style={{fontSize:12,color:'var(--text2)'}}>{s}</td>
              <td style={{fontSize:12,fontWeight:600,color:'var(--accent3)'}}>{r}</td>
              <td><StatusBadge status={st}/></td>
              <td><span className={`badge ${comp==='Complete'?'green':comp==='Pending'?'red':'orange'}`}>{comp}</span></td>
              <td><button className="btn-sm" style={{fontSize:11,padding:'3px 8px'}}>View</button></td>
            </tr>
          ))}</tbody>
        </table></div>
      </div>
    </div>
  )
}

// ── PEO ──────────────────────────────────────────────────────────────────────
export function PEO() {
  const functions_ = [
    ['Payroll Processing','Active','green'],['Tax Filing','Active','green'],
    ['Benefits Admin','Active','green'],['Compliance Audits','Scheduled','blue'],['Workers Comp','Review','orange'],
  ]
  return (
    <div>
      <div className="stat-grid">
        <StatCard label="Outsourced Tasks"  value="48"   color="blue"/>
        <StatCard label="Compliance Rate"   value="99.1%" color="green"/>
        <StatCard label="Cost Saved"        value="₹18L" sub="vs in-house" color="purple"/>
        <StatCard label="SLA Breaches"      value="0"    color="orange"/>
      </div>
      <div className="grid-2">
        <div className="card">
          <div className="card-title">Outsourced HR Functions</div>
          {functions_.map(([f,s,c])=>(
            <div key={f} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'9px 0',borderBottom:'1px solid var(--border2)'}}>
              <span style={{fontSize:12}}>{f}</span>
              <span className={`badge ${c}`}>{s}</span>
            </div>
          ))}
        </div>
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          <div className="card">
            <div className="card-title">AI Recommendations</div>
            <AIInsight style={{marginBottom:12}}>
              Consider outsourcing <strong>Benefits Enrollment</strong> — projected 34% cost reduction based on your team size.
            </AIInsight>
            <AIInsight>
              <strong>Compliance Alert:</strong> New labor law update in Karnataka effective May 1. PEO partner auto-updating contracts.
            </AIInsight>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── HRIS ─────────────────────────────────────────────────────────────────────
export function HRIS() {
  const [filter, setFilter] = useState('All')
  const [showModal, setShowModal] = useState(false)
  const [extraEmployees, setExtraEmployees] = useState([])
  const depts = ['All','Engineering','Sales','Product','HR','Finance']
  const baseRows = [
    ['Priya Sharma','PS','Engineering','Ankit R','L5','₹25–35L','2.1yr','Low'],
    ['Amit Verma','AV','Product','Sara K','L6','₹30–42L','3.4yr','Medium'],
    ['Dev Patel','DP','HR','CEO','L4','₹18–24L','1.2yr','Low'],
    ['Meera R.','MR','Finance','CFO','L4','₹20–28L','2.5yr','High'],
    ['James K.','JK','Engineering','Priya S','L4','₹22–30L','0.8yr','Low'],
  ]
  const allRows = [
    ...baseRows,
    ...extraEmployees.map(e => [e.name, e.initials, e.dept, e.manager||'—', e.level, e.salary?`₹${Math.round(e.salary/100000)}L`:'—', e.tenure||'New', e.risk||'Low'])
  ]
  const rows = allRows.filter(r => filter === 'All' || r[2] === filter)

  return (
    <div>
      <div className="stat-grid">
        <StatCard label="Total FTEs"         value={1284 + extraEmployees.length} color="blue"/>
        <StatCard label="Data Completeness"  value="97.4%" color="green"/>
        <StatCard label="Org Changes"        value="12"    sub="This month" color="orange"/>
        <StatCard label="Avg Tenure"         value="2.8yr" color="purple"/>
      </div>
      <div className="card">
        <SectionHeader title="Employee Records" action={<button className="btn-primary" onClick={()=>setShowModal(true)}>+ Add Employee</button>}/>
        <div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:14}}>
          {depts.map(d=><div key={d} className={`chip${filter===d?' active':''}`} onClick={()=>setFilter(d)}>{d}</div>)}
        </div>
        <div className="table-wrap"><table>
          <thead><tr>{['Employee','Dept','Manager','Level','Salary Band','Tenure','Attrition Risk'].map(c=><th key={c}>{c}</th>)}</tr></thead>
          <tbody>{rows.map(([n,init,d,m,l,s,t,r])=>(
            <tr key={n}>
              <td><div className="av-row"><Avatar initials={init} size={28}/><span style={{fontSize:13,fontWeight:500}}>{n}</span></div></td>
              <td style={{fontSize:12,color:'var(--text2)'}}>{d}</td>
              <td style={{fontSize:12,color:'var(--text2)'}}>{m}</td>
              <td><span className="badge blue">{l}</span></td>
              <td style={{fontSize:12,color:'var(--accent3)'}}>{s}</td>
              <td style={{fontSize:12,color:'var(--text3)'}}>{t}</td>
              <td><span className={`badge ${r==='Low'?'green':r==='High'?'red':'orange'}`}>{r}</span></td>
            </tr>
          ))}</tbody>
        </table></div>
      </div>
      <AddEmployeeModal open={showModal} onClose={()=>setShowModal(false)} onAdd={e=>setExtraEmployees(p=>[...p,e])}/>
    </div>
  )
}

// ── PERFORM ──────────────────────────────────────────────────────────────────
export function Perform() {
  const bars = [['Below','var(--danger)','25'],['Meets','var(--warn)','55'],['Exceeds','var(--accent3)','80'],['Star','var(--accent)','45']]
  return (
    <div>
      <div className="stat-grid">
        <StatCard label="Reviews Due"   value="34"  color="blue"/>
        <StatCard label="Avg Score"     value="78%" color="green"/>
        <StatCard label="OKRs On Track" value="71%" color="orange"/>
        <StatCard label="Promotions"    value="8"   sub="Q2 cycle" color="purple"/>
      </div>
      <div className="grid-2">
        <div className="card">
          <div className="card-title">Performance Distribution</div>
          <div className="chart-bars">
            {bars.map(([l,c,h])=>(
              <div key={l} className="chart-bar-wrap">
                <div className="chart-bar" style={{height:`${h}px`,background:c}}/>
                <div className="chart-bar-label">{l}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="card-title">Top Performers — Q2</div>
          {[['Priya Sharma','PS','Engineering','96%'],['Amit Verma','AV','Product','94%'],['Sara Johnson','SJ','Sales','91%']].map(([n,init,d,s])=>(
            <div key={n} style={{display:'flex',alignItems:'center',gap:10,padding:'10px 0',borderBottom:'1px solid var(--border2)'}}>
              <Avatar initials={init} size={30}/>
              <div style={{flex:1}}>
                <div style={{fontSize:12,fontWeight:500}}>{n}</div>
                <div style={{fontSize:11,color:'var(--text3)'}}>{d}</div>
              </div>
              <div style={{fontFamily:'var(--font-d)',fontSize:14,fontWeight:700,color:'var(--accent3)'}}>{s}</div>
            </div>
          ))}
          <div style={{marginTop:16}}>
            <div className="card-title">OKR Progress</div>
            {[['Q2 Revenue Target','78%','var(--accent)'],['Headcount Plan','91%','var(--accent3)'],['Product Launch','60%','var(--warn)']].map(([l,p,c])=>(
              <ProgressBar key={l} label={l} pct={parseInt(p)} color={c}/>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── BENEFITS ─────────────────────────────────────────────────────────────────
export function Benefits() {
  const plans = [
    ['Health Insurance','Group Mediclaim','1,248 enrolled','green'],
    ['Term Life','1Cr coverage','1,100 enrolled','blue'],
    ['Dental & Vision','Optional plan','640 enrolled','purple'],
    ['Gym & Wellness','₹5,000/yr credit','890 enrolled','orange'],
    ['Mental Health','EAP sessions','430 enrolled','green'],
    ['PF / Gratuity','Statutory','1,284 enrolled','gray'],
  ]
  return (
    <div>
      <div className="stat-grid">
        <StatCard label="Benefits Cost"       value="₹48L" sub="Monthly" color="blue"/>
        <StatCard label="Enrollment Rate"     value="91%"               color="green"/>
        <StatCard label="Claims This Month"   value="142"               color="orange"/>
        <StatCard label="Plans Active"        value="6"                 color="purple"/>
      </div>
      <div className="grid-2">
        <div className="card">
          <div className="card-title">Benefits Plans</div>
          {plans.map(([n,d,e,c])=>(
            <div key={n} style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'9px 0',borderBottom:'1px solid var(--border2)'}}>
              <div>
                <div style={{fontSize:12,fontWeight:500}}>{n}</div>
                <div style={{fontSize:11,color:'var(--text3)'}}>{d}</div>
              </div>
              <span className={`badge ${c}`}>{e}</span>
            </div>
          ))}
        </div>
        <div className="card">
          <div className="card-title">Claims Summary</div>
          <div className="table-wrap"><table>
            <thead><tr><th>Employee</th><th>Type</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>
              {[['Priya S','Medical','₹24,000','Approved'],['Amit V','Dental','₹8,500','Pending'],['Dev P','Vision','₹3,200','Approved'],['Sara J','Wellness','₹4,800','Review']].map(([n,t,a,s])=>(
                <tr key={n}>
                  <td style={{fontSize:12}}>{n}</td>
                  <td style={{fontSize:12,color:'var(--text2)'}}>{t}</td>
                  <td style={{fontSize:12,fontWeight:600,color:'var(--accent3)'}}>{a}</td>
                  <td><StatusBadge status={s}/></td>
                </tr>
              ))}
            </tbody>
          </table></div>
        </div>
      </div>
    </div>
  )
}

// ── SURVEYS ──────────────────────────────────────────────────────────────────
export function Surveys() {
  return (
    <div>
      <div className="stat-grid">
        <StatCard label="Active Surveys"      value="3"   color="blue"/>
        <StatCard label="Response Rate"       value="74%" color="green"/>
        <StatCard label="eNPS Score"          value="+42" color="orange"/>
        <StatCard label="Insights Generated"  value="18"  color="purple"/>
      </div>
      <div className="grid-2">
        <div className="card">
          <div className="card-title">Survey Campaigns</div>
          {[
            ['Q2 Engagement Pulse','April 2025','856 responses','74%','Active','blue'],
            ['Manager Effectiveness','March 2025','1,100 responses','89%','Closed','gray'],
            ['Benefits Satisfaction','Q1 2025','940 responses','80%','Closed','gray'],
            ['Onboarding Feedback','Ongoing','240 responses','92%','Active','green'],
          ].map(([t,d,r,rate,s,c])=>(
            <div key={t} style={{padding:'10px 0',borderBottom:'1px solid var(--border2)'}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:4}}>
                <div style={{fontSize:13,fontWeight:500}}>{t}</div>
                <span className={`badge ${c}`}>{s}</span>
              </div>
              <div style={{display:'flex',justifyContent:'space-between',fontSize:11,color:'var(--text3)'}}>
                <span>{d}</span><span>{r} · {rate} rate</span>
              </div>
            </div>
          ))}
        </div>
        <div className="card">
          <div className="card-title">AI Sentiment Analysis</div>
          <AIInsight style={{marginBottom:14}}>
            <strong>Engineering team</strong> sentiment dropped 8pts. Top themes: "work-life balance", "career growth".
            Recommend: schedule skip-level meetings.
          </AIInsight>
          {[['Work-Life Balance','42','var(--danger)'],['Career Growth','38','var(--warn)'],['Team Culture','72','var(--success)'],['Leadership','68','var(--accent)']].map(([l,p,c])=>(
            <ProgressBar key={l} label={l} pct={parseInt(p)} color={c}/>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── COMPENSATION ─────────────────────────────────────────────────────────────
export function Compensation() {
  return (
    <ComingSoon
      icon="💰"
      title="Compensation Management — Coming Soon"
      description="AI-powered compensation benchmarking, pay equity analysis, salary bands, and total rewards management. Join the early access program."
      cta="Get Early Access"
    />
  )
}

// ── RECRUIT ──────────────────────────────────────────────────────────────────
export function Recruit() {
  return (
    <div>
      <div className="stat-grid">
        <StatCard label="Open Roles"      value="67"    color="blue"/>
        <StatCard label="Applications"    value="2,840" color="green"/>
        <StatCard label="Avg Time to Hire" value="22d"  color="orange"/>
        <StatCard label="Offer Accepted"  value="84%"   color="purple"/>
      </div>
      <div className="kanban mb-16">
        {recruitPipeline.map(col=>(
          <div key={col.stage} className="kanban-col">
            <div className="kanban-col-head">
              <span>{col.stage}</span>
              <span className={`badge ${col.color}`}>{col.count}</span>
            </div>
            {col.cards.map(c=>(
              <div key={c.name} className="kanban-card">
                <div className="kanban-card-title">{c.name}</div>
                <div className="kanban-card-meta">
                  <span>{c.role}</span>
                  <span style={{color:'var(--accent3)',fontWeight:600}}>{c.score}</span>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
      <AIInsight>
        <strong>AI Match:</strong> 3 candidates in your pipeline match the Sr. Engineer JD with <strong>&gt;90% fit score</strong>.
        Auto-scheduling interviews for top matches. Diversity ratio: 42% women applicants — above benchmark.
      </AIInsight>
    </div>
  )
}

// ── JOB BOARD ────────────────────────────────────────────────────────────────
export function JobBoard() {
  const [search, setSearch] = useState('')
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    let active = true

    const loadJobs = async () => {
      setLoading(true)
      setError('')
      try {
        const data = await fetchJobs()
        if (!active) return
        setJobs(data)
      } catch (_err) {
        if (!active) return
        setJobs([])
        setError('Could not load jobs from database. Start Jobs API to sync UI with DB.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadJobs()

    return () => {
      active = false
    }
  }, [])

  const handleAddJob = async (jobData) => {
    const saved = await createJob(jobData)
    setJobs((prev) => [saved, ...prev])
  }

  const filtered = jobs.filter(j =>
    j.title.toLowerCase().includes(search.toLowerCase()) ||
    j.dept.toLowerCase().includes(search.toLowerCase())
  )
  return (
    <div>
      <SectionHeader
        title="Job Board"
        subtitle={`${jobs.length} active positions`}
        action={<button className="btn-primary" onClick={()=>setShowModal(true)}>+ Post Job</button>}
      />
      <input
        className="input-field"
        style={{marginBottom:16,maxWidth:340}}
        placeholder="Search roles or departments…"
        value={search}
        onChange={e=>setSearch(e.target.value)}
      />
      {error && (
        <div style={{marginBottom:12,fontSize:12,color:'var(--warn)'}}>{error}</div>
      )}
      {loading && (
        <div style={{marginBottom:12,fontSize:12,color:'var(--text3)'}}>Loading jobs...</div>
      )}
      <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:12}}>
        {filtered.map(j=>(
          <div key={j.id} className="job-card">
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:6}}>
              <div style={{fontSize:14,fontWeight:600}}>{j.title}</div>
              <span className={`badge ${j.color}`}>{j.type}</span>
            </div>
            <div style={{fontSize:12,color:'var(--text3)',marginBottom:8}}>{j.dept} · {j.location}</div>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <span style={{fontSize:13,fontWeight:600,color:'var(--accent3)'}}>{j.salary}</span>
              <span style={{fontSize:11,color:'var(--text3)'}}>{j.applicants} applicants</span>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div style={{gridColumn:'span 2',textAlign:'center',padding:'40px',color:'var(--text3)',fontSize:13}}>
            No jobs match your search
          </div>
        )}
      </div>
      <AddJobModal open={showModal} onClose={()=>setShowModal(false)} onAdd={handleAddJob}/>
    </div>
  )
}

// ── SOURCING ─────────────────────────────────────────────────────────────────
export function Sourcing() {
  return (
    <div>
      <div className="stat-grid">
        <StatCard label="Talent Pool"         value="12.4K" color="blue"/>
        <StatCard label="Sourced This Month"  value="284"   color="green"/>
        <StatCard label="Conversion Rate"     value="8.2%"  color="orange"/>
        <StatCard label="AI Matches"          value="48"    color="purple"/>
      </div>
      <div className="grid-2">
        <div className="card">
          <div className="card-title">Source Performance</div>
          {[['LinkedIn Recruiter','48','var(--accent)'],['Employee Referral','22','var(--accent3)'],['Job Boards','14','var(--accent2)'],['Campus Hire','10','var(--accent4)'],['Direct Apply','6','var(--warn)']].map(([s,p,c])=>(
            <ProgressBar key={s} label={s} pct={parseInt(p)} color={c}/>
          ))}
        </div>
        <div className="card">
          <div className="card-title">AI Talent Matches</div>
          {[['Ravi Kumar','RK','Sr. Engineer','LinkedIn','94%'],['Ananya Singh','AS','Data Scientist','Referral','91%'],['Vikram Nair','VN','DevOps','GitHub','88%']].map(([n,init,r,s,sc])=>(
            <div key={n} style={{display:'flex',alignItems:'center',gap:10,padding:'10px 0',borderBottom:'1px solid var(--border2)'}}>
              <Avatar initials={init} size={30} gradient="135deg, var(--accent2), var(--accent)"/>
              <div style={{flex:1}}>
                <div style={{fontSize:12,fontWeight:500}}>{n}</div>
                <div style={{fontSize:11,color:'var(--text3)'}}>{r} · via {s}</div>
              </div>
              <div style={{fontFamily:'var(--font-d)',fontSize:14,fontWeight:700,color:'var(--success)'}}>{sc}</div>
            </div>
          ))}
          <div style={{marginTop:16}}>
            <AIInsight>
              <strong>AI:</strong> 3 passive candidates from LinkedIn match your open DevOps role with &gt;85% fit. Click to outreach.
            </AIInsight>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── ATS ──────────────────────────────────────────────────────────────────────
export function ATS() {
  return (
    <ComingSoon
      icon="🚀"
      title="ATS — Coming Soon"
      description="Full applicant tracking system with AI screening, interview scheduling, automated scorecards, and offer management."
      cta="Join Waitlist"
    />
  )
}

// ── ATTENDANCE ───────────────────────────────────────────────────────────────
export function Attendance() {
  const bars = [['Mon','var(--accent)','68'],['Tue','var(--accent)','72'],['Wed','var(--accent3)','75'],['Thu','var(--accent)','70'],['Fri','var(--warn)','58']]
  return (
    <div>
      <div className="stat-grid">
        <StatCard label="Present Today" value="1,208" sub="of 1,284"       color="green"/>
        <StatCard label="Absent"        value="52"                          color="orange"/>
        <StatCard label="Late Arrivals" value="24"                          color="blue"/>
        <StatCard label="Avg Hours/Day" value="7.8h"                        color="purple"/>
      </div>
      <div className="grid-2">
        <div className="card">
          <div className="card-title">Weekly Attendance Trend</div>
          <div className="chart-bars">
            {bars.map(([d,c,h])=>(
              <div key={d} className="chart-bar-wrap">
                <div className="chart-bar" style={{height:`${h}px`,background:c}}/>
                <div className="chart-bar-label">{d}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="card-title">Absenteeism by Department</div>
          {[['Engineering','2.1%','green'],['Sales','4.8%','orange'],['Operations','3.2%','blue'],['HR & Admin','1.8%','green'],['Finance','2.4%','blue']].map(([d,r,c])=>(
            <div key={d} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'8px 0',borderBottom:'1px solid var(--border2)'}}>
              <span style={{fontSize:12,color:'var(--text2)'}}>{d}</span>
              <span className={`badge ${c}`}>{r}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="card" style={{marginTop:14}}>
        <div className="card-title">Monthly Summary</div>
        <div className="table-wrap"><table>
          <thead><tr><th>Employee</th><th>Present</th><th>Absent</th><th>Late</th><th>Overtime</th><th>Rate</th></tr></thead>
          <tbody>
            {[['Priya Sharma','20','0','1','4h','100%'],['Amit Verma','19','1','0','0h','95%'],['Dev Patel','20','0','2','0h','100%'],['Sara Johnson','18','2','0','0h','90%']].map(([n,...rest])=>(
              <tr key={n}>
                <td style={{fontSize:12,fontWeight:500}}>{n}</td>
                {rest.map((v,i)=><td key={i} style={{fontSize:12,color:i===4?'var(--accent3)':'var(--text2)'}}>{v}</td>)}
              </tr>
            ))}
          </tbody>
        </table></div>
      </div>
    </div>
  )
}

// ── CHECK IN / OUT ───────────────────────────────────────────────────────────
export function CheckIn() {
  const { checkedIn, toggleCheckIn } = useApp()
  const [time, setTime] = useState('')
  const [date, setDate] = useState('')

  useEffect(()=>{
    const tick = () => {
      const now = new Date()
      setTime(now.toLocaleTimeString('en-US', { hour12: false }))
      setDate(now.toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' }))
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <div>
      <div className="grid-1-2">
        <div className="card" style={{textAlign:'center',padding:32}}>
          <div style={{fontFamily:'var(--font-d)',fontSize:48,fontWeight:800,letterSpacing:-2,color:'var(--text)'}}>{time}</div>
          <div style={{fontSize:13,color:'var(--text3)',marginTop:4}}>{date}</div>
          <div style={{marginTop:16}}>
            <span className={`badge ${checkedIn?'green':'gray'}`} style={{fontSize:13,padding:'6px 14px'}}>
              <div className="dot" style={{background:checkedIn?'var(--success)':'var(--text3)'}}/>
              {checkedIn ? 'Checked In — 09:14 AM' : 'Not Checked In'}
            </span>
          </div>
          <button
            onClick={toggleCheckIn}
            className={checkedIn ? 'btn-primary' : 'btn-sm'}
            style={{
              marginTop:20, padding:'12px 32px', fontSize:14,
              background: checkedIn ? 'var(--danger)' : 'var(--success)',
              color: checkedIn ? '#fff' : '#0a1a14',
              border: 'none', borderRadius:10, cursor:'pointer',
              fontFamily:'var(--font)', fontWeight:600, display:'inline-flex', alignItems:'center', gap:8,
            }}
          >
            {checkedIn ? '⏹ Check Out' : '▶ Check In'}
          </button>
          <div style={{marginTop:16,fontSize:12,color:'var(--text3)'}}>
            Working hours today: <strong style={{color:'var(--text)'}}>7h 23m</strong>
          </div>
        </div>

        <div className="card">
          <div className="card-title">Today's Activity Log</div>
          {checkinLog.map(l=>(
            <div key={l.time} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 0',borderBottom:'1px solid var(--border2)'}}>
              <div style={{fontFamily:'var(--font-d)',fontSize:13,fontWeight:700,color:'var(--accent)',width:72}}>{l.time}</div>
              <div style={{flex:1}}>
                <div style={{fontSize:12,fontWeight:500}}>{l.event}</div>
                <div style={{fontSize:11,color:'var(--text3)'}}>{l.location}</div>
              </div>
              <div className="dot" style={{background:`var(--${l.color})`}}/>
            </div>
          ))}
          <div style={{marginTop:20}}>
            <div className="card-title">Team Status Now</div>
            <div className="table-wrap"><table>
              <thead><tr><th>Employee</th><th>Status</th><th>Since</th></tr></thead>
              <tbody>{teamStatus.map(t=>(
                <tr key={t.name}>
                  <td style={{fontSize:12,fontWeight:500}}>{t.name}</td>
                  <td><StatusBadge status={t.status}/></td>
                  <td style={{fontSize:12,color:'var(--text3)'}}>{t.since}</td>
                </tr>
              ))}</tbody>
            </table></div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── TASK TRACKER ─────────────────────────────────────────────────────────────
export function TaskTracker() {
  const [taskList, setTaskList] = useState(initialTasks)
  const [showModal, setShowModal] = useState(false)
  const stages = [
    { id:'todo',       label:'To Do',       color:'gray' },
    { id:'inprogress', label:'In Progress',  color:'orange' },
    { id:'review',     label:'In Review',    color:'blue' },
    { id:'done',       label:'Done',         color:'green' },
  ]
  const priorityColor = { high:'red', medium:'orange', low:'gray' }
  const moveTask = (id, newStage) => setTaskList(tl => tl.map(t => t.id === id ? { ...t, stage: newStage } : t))

  return (
    <div>
      <div className="stat-grid">
        <StatCard label="Total Tasks"  value={taskList.length}                                     color="blue"/>
        <StatCard label="Completed"    value={taskList.filter(t=>t.stage==='done').length}          color="green"/>
        <StatCard label="In Progress"  value={taskList.filter(t=>t.stage==='inprogress').length}    color="orange"/>
        <StatCard label="Overdue"      value="22"                                                   color="purple"/>
      </div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
        <h2 style={{fontFamily:'var(--font-d)',fontSize:18,fontWeight:700}}>Task Board</h2>
        <button className="btn-primary" onClick={()=>setShowModal(true)}>+ New Task</button>
      </div>
      <div className="kanban mb-16">
        {stages.map(s=>{
          const cols = taskList.filter(t=>t.stage===s.id)
          const nextStage = stages[stages.findIndex(x=>x.id===s.id)+1]?.id
          return (
            <div key={s.id} className="kanban-col">
              <div className="kanban-col-head">
                <span>{s.label}</span>
                <span className={`badge ${s.color}`}>{cols.length}</span>
              </div>
              {cols.map(t=>(
                <div key={t.id} className="kanban-card">
                  <div className="kanban-card-title">{t.title}</div>
                  <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginTop:6}}>
                    <span className={`badge ${priorityColor[t.priority]}`} style={{fontSize:9}}>{t.priority}</span>
                    {nextStage && <button className="btn-sm" style={{fontSize:9,padding:'2px 7px'}} onClick={()=>moveTask(t.id,nextStage)}>→ Move</button>}
                  </div>
                  <div className="kanban-card-meta" style={{marginTop:4}}>
                    <span>{t.due ? `Due ${t.due}` : ''}</span>
                    <span style={{color:'var(--accent)',fontSize:10}}>{t.assignee}</span>
                  </div>
                </div>
              ))}
            </div>
          )
        })}
      </div>
      <AIInsight>
        <strong>AI:</strong> 22 tasks are overdue — 14 belong to Engineering. Top blocker: "awaiting manager approval".
        Suggest enabling auto-escalation for tasks overdue by 48h+.
      </AIInsight>
      <AddTaskModal open={showModal} onClose={()=>setShowModal(false)} onAdd={t=>setTaskList(p=>[...p,t])}/>
    </div>
  )
}

// ── WORK SUBMISSIONS ─────────────────────────────────────────────────────────
export function WorkSubmissions() {
  const [submissionList, setSubmissionList] = useState(initialSubmissions)
  const [showModal, setShowModal] = useState(false)
  const [filter, setFilter] = useState('All')
  const scoreColor = s => s >= 90 ? 'var(--success)' : s >= 80 ? 'var(--warn)' : 'var(--danger)'
  const statuses = ['All','Pending','In Review','Approved','Rejected']
  const filtered = filter === 'All' ? submissionList : submissionList.filter(s => s.status === filter)

  const updateStatus = (id, status) =>
    setSubmissionList(list => list.map(s => s.id === id ? { ...s, status } : s))

  return (
    <div>
      <div className="stat-grid">
        <StatCard label="Total"          value={submissionList.length}                                         color="blue"/>
        <StatCard label="Approved"       value={submissionList.filter(s=>s.status==='Approved').length}        color="green"/>
        <StatCard label="Pending Review" value={submissionList.filter(s=>s.status==='Pending').length}         color="orange"/>
        <StatCard label="In Review"      value={submissionList.filter(s=>s.status==='In Review').length}       color="purple"/>
      </div>
      <div className="card">
        <SectionHeader
          title="Submission Queue"
          action={<button className="btn-primary" onClick={()=>setShowModal(true)}>+ New Submission</button>}
        />
        <div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:14}}>
          {statuses.map(s=>(
            <div key={s} className={`chip${filter===s?' active':''}`} onClick={()=>setFilter(s)}>{s}</div>
          ))}
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>{['Employee','Type','Title','Submitted','Reviewer','Status','AI Score','Action'].map(c=><th key={c}>{c}</th>)}</tr>
            </thead>
            <tbody>
              {filtered.map(s=>(
                <tr key={s.id}>
                  <td style={{fontSize:12,fontWeight:500}}>{s.employee}</td>
                  <td><span className="badge blue" style={{fontSize:10}}>{s.type}</span></td>
                  <td style={{fontSize:12}}>{s.title}</td>
                  <td style={{fontSize:11,color:'var(--text3)'}}>{s.submitted}</td>
                  <td style={{fontSize:12,color:'var(--text2)'}}>{s.reviewer}</td>
                  <td><StatusBadge status={s.status}/></td>
                  <td style={{fontFamily:'var(--font-d)',fontWeight:700,fontSize:13,color:scoreColor(s.aiScore)}}>{s.aiScore}%</td>
                  <td>
                    {s.status === 'Pending' || s.status === 'In Review' ? (
                      <div style={{display:'flex',gap:5}}>
                        <button className="btn-sm" style={{fontSize:10,padding:'2px 8px',color:'var(--success)'}} onClick={()=>updateStatus(s.id,'Approved')}>Approve</button>
                        <button className="btn-sm" style={{fontSize:10,padding:'2px 8px',color:'var(--danger)'}} onClick={()=>updateStatus(s.id,'Rejected')}>Reject</button>
                      </div>
                    ) : (
                      <span style={{fontSize:11,color:'var(--text3)'}}>—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <AddSubmissionModal open={showModal} onClose={()=>setShowModal(false)} onAdd={s=>setSubmissionList(p=>[...p,s])}/>
    </div>
  )
}

// ── LEAVE MANAGEMENT ─────────────────────────────────────────────────────────
export function LeaveManagement() {
  return (
    <div>
      <div className="stat-grid">
        <StatCard label="Pending Requests"     value="18" color="blue"/>
        <StatCard label="Approved This Month"  value="64" color="green"/>
        <StatCard label="On Leave Today"       value="24" color="orange"/>
        <StatCard label="Avg Leave Days/Emp"   value="4.2" color="purple"/>
      </div>
      <div className="card">
        <SectionHeader title="Leave Requests" action={<button className="btn-primary">+ Apply Leave</button>}/>
        <div className="table-wrap"><table>
          <thead><tr>{['Employee','Type','From','To','Days','Status','Action'].map(c=><th key={c}>{c}</th>)}</tr></thead>
          <tbody>{leaveRequests.map(l=>(
            <tr key={l.id}>
              <td style={{fontSize:12,fontWeight:500}}>{l.employee}</td>
              <td style={{fontSize:12,color:'var(--text2)'}}>{l.type}</td>
              <td style={{fontSize:12}}>{l.from}</td>
              <td style={{fontSize:12}}>{l.to}</td>
              <td style={{fontSize:12,fontWeight:600,color:'var(--accent)'}}>{l.days}</td>
              <td><StatusBadge status={l.status}/></td>
              <td>
                {l.status === 'Pending' && (
                  <div style={{display:'flex',gap:6}}>
                    <button className="btn-sm" style={{fontSize:10,padding:'2px 8px',color:'var(--success)'}}>Approve</button>
                    <button className="btn-sm" style={{fontSize:10,padding:'2px 8px',color:'var(--danger)'}}>Decline</button>
                  </div>
                )}
              </td>
            </tr>
          ))}</tbody>
        </table></div>
      </div>
    </div>
  )
}

// ── AI ANALYTICS ─────────────────────────────────────────────────────────────
const attritionTrend = [
  { name:'Nov', rate:6.2 },{ name:'Dec', rate:5.8 },{ name:'Jan', rate:6.5 },
  { name:'Feb', rate:7.1 },{ name:'Mar', rate:8.0 },{ name:'Apr', rate:8.4 },
]
const hireFunnel = [
  { name:'Applied',value:2840 },{ name:'Screened',value:920 },
  { name:'Interview',value:310 },{ name:'Offered',value:94 },{ name:'Joined',value:79 },
]
const engagementTrend = [
  { name:'Q3 23',score:72 },{ name:'Q4 23',score:76 },{ name:'Q1 24',score:74 },
  { name:'Q2 24',score:79 },{ name:'Q3 24',score:81 },{ name:'Q4 24',score:78 },
  { name:'Q1 25',score:80 },{ name:'Q2 25',score:74 },
]

export function AIAnalytics() {
  return (
    <div>
      <div className="stat-grid">
        <StatCard label="AI Predictions"  value="24"    color="blue"/>
        <StatCard label="Accuracy Rate"   value="91%"   color="green"/>
        <StatCard label="Attrition Risk"  value="42"    sub="employees flagged" color="orange"/>
        <StatCard label="Cost Savings"    value="₹2.4Cr" sub="AI-driven"       color="purple"/>
      </div>

      <div className="grid-2 mb-16">
        <div className="card">
          <div className="card-title">Attrition Rate Trend (%)</div>
          <HRAreaChart data={attritionTrend} dataKey="rate" color="#f75f4f" height={155} suffix="%"/>
        </div>
        <div className="card">
          <div className="card-title">Engagement Score Trend</div>
          <HRAreaChart data={engagementTrend} dataKey="score" color="#22d3a5" height={155}/>
        </div>
      </div>

      <div className="grid-2 mb-16">
        <div className="card">
          <div className="card-title">Hiring Funnel (This Quarter)</div>
          <HRBarChart data={hireFunnel} height={165} bars={[{ key:'value', name:'Candidates', color:'#4f8ef7' }]}/>
        </div>
        <div className="card">
          <div className="card-title">Attrition Risk by Department</div>
          {[
            ['Engineering','32','#f75f4f','High'],
            ['Operations', '22','#f7c94f','Medium'],
            ['Sales',       '18','#f7c94f','Medium'],
            ['Finance',     '14','#f7c94f','Medium'],
            ['Product',      '8','#22d3a5','Low'],
            ['HR & Admin',   '6','#22d3a5','Low'],
          ].map(([d,p,c,r])=>(
            <div key={d} style={{marginBottom:10}}>
              <div style={{display:'flex',justifyContent:'space-between',fontSize:12,marginBottom:4}}>
                <span style={{color:'var(--text2)'}}>{d}</span>
                <span className={`badge ${r==='High'?'red':r==='Medium'?'orange':'green'}`}>{r} · {p}%</span>
              </div>
              <div className="bar-wrap">
                <div className="bar-fill" style={{width:`${parseInt(p)*3}px`,background:c,maxWidth:'100%'}}/>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card mb-16">
        <div className="card-title">AI Recommendations</div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
          {[
            ['🔴','Attrition Risk',  'Engineering needs salary review — 8 employees below market. Estimated retention cost: ₹24L.',           '#f75f4f'],
            ['🟡','Hiring Forecast', 'Q3 demand: +28 Engineering, +12 Sales. Start sourcing now to hit 22-day avg time-to-hire.',             '#f7c94f'],
            ['🟠','Payroll Anomaly', 'Overtime 34% above norm in Operations. Investigate shift scheduling before May payroll closes.',        '#f7954f'],
            ['🟣','Engagement Drop', 'eNPS dropped 6pts. Remote employees score 12pts lower. Recommend pulse survey + manager coaching.',    '#7c5cfc'],
          ].map(([ic,t,d,c])=>(
            <div key={t} style={{background:'var(--bg3)',borderRadius:10,padding:14,border:`1px solid ${c}33`}}>
              <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:8}}>
                <span style={{fontSize:16}}>{ic}</span>
                <div style={{fontSize:13,fontWeight:600}}>{t}</div>
              </div>
              <div style={{fontSize:12,color:'var(--text3)',lineHeight:1.65}}>{d}</div>
            </div>
          ))}
        </div>
      </div>

      <AIInsight>
        <strong>AI Summary — April 2025:</strong> Headcount stable at 1,284, payroll variance within 3%, attrition risk elevated
        in Engineering. Recommend: compensation benchmark study + career growth town hall.
        Predicted Q2 hiring need: <strong>94 positions</strong> across 6 departments.
      </AIInsight>
    </div>
  )
}
