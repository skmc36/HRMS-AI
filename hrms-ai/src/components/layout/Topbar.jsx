import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'

const TITLES = {
  '/':'/dashboard','/payroll/run':'/payroll/run','/payroll/employer-record':'/payroll/employer-record',
  '/payroll/contractor-record':'/payroll/contractor-record','/payroll/contractor-mgmt':'/payroll/contractor-mgmt',
  '/payroll/peo':'/payroll/peo','/hr/hris':'/hr/hris','/hr/perform':'/hr/perform','/hr/benefits':'/hr/benefits',
  '/hr/surveys':'/hr/surveys','/hr/compensation':'/hr/compensation','/recruit':'/recruit',
  '/recruit/job-board':'/recruit/job-board','/recruit/sourcing':'/recruit/sourcing','/recruit/ats':'/recruit/ats',
  '/employees/attendance':'/employees/attendance','/employees/checkin':'/employees/checkin',
  '/employees/tasks':'/employees/tasks','/employees/submissions':'/employees/submissions',
  '/employees/leave':'/employees/leave','/ai-analytics':'/ai-analytics','/settings':'/settings',
}

const PAGE_NAMES = {
  '/':'Dashboard','/payroll/run':'Payroll Run','/payroll/employer-record':'Employer of Record',
  '/payroll/contractor-record':'Contractor of Record','/payroll/contractor-mgmt':'Contractor Management',
  '/payroll/peo':'PEO','/hr/hris':'HRIS','/hr/perform':'Performance','/hr/benefits':'Benefits',
  '/hr/surveys':'Surveys','/hr/compensation':'Compensation','/recruit':'Recruit',
  '/recruit/job-board':'Job Board','/recruit/sourcing':'Sourcing','/recruit/ats':'ATS',
  '/employees/attendance':'Attendance','/employees/checkin':'Check In / Out',
  '/employees/tasks':'Task Tracker','/employees/submissions':'Work Submissions',
  '/employees/leave':'Leave Management','/ai-analytics':'AI Analytics','/settings':'Settings',
}

export default function Topbar({ onAI, aiOpen }) {
  const { user, notifications } = useApp()
  const location = useLocation()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')

  const path = Object.keys(PAGE_NAMES).find(k => k !== '/' && location.pathname.startsWith(k)) ||
               (location.pathname === '/' ? '/' : '')
  const title = PAGE_NAMES[path] || 'HRMSai'

  return (
    <div className="topbar">
      <div className="topbar-title">{title}</div>

      <div className="topbar-search">
        <svg viewBox="0 0 16 16" width="14" fill="none">
          <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.3"/>
          <path d="M11 11l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
        <input
          style={{ background:'transparent',border:'none',outline:'none',fontSize:13,color:'var(--text)',width:160,fontFamily:'var(--font)' }}
          placeholder="Search anything…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <button
        className="ai-btn"
        onClick={onAI}
        style={{ opacity: aiOpen ? 0.7 : 1 }}
      >✦ Ask AI</button>

      {/* Notifications */}
      <div style={{ position:'relative', cursor:'pointer' }} title="Notifications">
        <svg viewBox="0 0 16 16" width="20" fill="none" style={{ color:'var(--text2)' }}>
          <path d="M8 1.5A4.5 4.5 0 003.5 6v3L2 11h12l-1.5-2V6A4.5 4.5 0 008 1.5zM6.5 13a1.5 1.5 0 003 0" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
        </svg>
        {notifications > 0 && (
          <div style={{ position:'absolute',top:-4,right:-4,width:14,height:14,background:'var(--danger)',borderRadius:'50%',fontSize:8,fontWeight:700,display:'flex',alignItems:'center',justifyContent:'center',color:'#fff' }}>
            {notifications}
          </div>
        )}
      </div>

      {/* Settings */}
      <div onClick={() => navigate('/settings')} style={{ cursor:'pointer', color:'var(--text2)' }} title="Settings">
        <svg viewBox="0 0 16 16" width="20" fill="none">
          <circle cx="8" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.2"/>
          <path d="M8 1v1.5M8 13.5V15M15 8h-1.5M2.5 8H1M12.36 3.64l-1.06 1.06M4.7 11.3l-1.06 1.06M12.36 12.36l-1.06-1.06M4.7 4.7L3.64 3.64" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
        </svg>
      </div>

      {/* Avatar */}
      <div className="av" onClick={() => navigate('/settings')} style={{ width:32,height:32,fontSize:12,background:'linear-gradient(135deg,var(--accent4),var(--danger))',color:'#fff',cursor:'pointer' }}
        title={user.name}>
        {user.initials}
      </div>
    </div>
  )
}
