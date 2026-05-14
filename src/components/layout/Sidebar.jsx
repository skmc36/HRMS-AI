import { NavLink, useLocation } from 'react-router-dom'
import { useApp } from '../../context/AppContext'

const NAV = [
  { section: 'Overview', items: [
    { to: '/', label: 'Dashboard', icon: <GridIcon /> },
  ]},
  { section: 'Payroll', items: [
    { to: '/payroll/run',              label: 'Payroll Run',          icon: <DollarIcon /> },
    { to: '/payroll/employer-record',  label: 'Employer of Record',   icon: <FileIcon /> },
    { to: '/payroll/contractor-record',label: 'Contractor of Record', icon: <UserCheckIcon /> },
    { to: '/payroll/contractor-mgmt',  label: 'Contractor Mgmt',      icon: <UsersIcon /> },
    { to: '/payroll/peo',              label: 'PEO',                  icon: <LockIcon /> },
  ]},
  { section: 'HR Management', items: [
    { to: '/hr/hris',         label: 'HRIS',         icon: <BarIcon /> },
    { to: '/hr/perform',      label: 'Perform',       icon: <StarIcon /> },
    { to: '/hr/benefits',     label: 'Benefits',      icon: <HeartIcon /> },
    { to: '/hr/surveys',      label: 'Surveys',       icon: <ListIcon />, badge: 'New' },
    { to: '/hr/compensation', label: 'Compensation',  icon: <TrendIcon />, soon: true },
  ]},
  { section: 'Recruit', items: [
    { to: '/recruit',                  label: 'Recruit',          icon: <UserIcon /> },
    { to: '/recruit/job-board',        label: 'Job Board',        icon: <CalIcon /> },
    { to: '/recruit/sourcing',         label: 'Sourcing',         icon: <SearchIcon /> },
    { to: '/recruit/resume-scoring',   label: 'Resume Scoring',   icon: <ResumeIcon /> },
    { to: '/recruit/assessment',       label: 'AI Assessment',    icon: <CodeIcon />, badge: 'New' },
    { to: '/recruit/interview',        label: 'F2F Interview',    icon: <InterviewIcon />, badge: 'New' },
    { to: '/recruit/ats',              label: 'ATS',              icon: <TextIcon />, soon: true },
  ]},
  { section: 'Employees', items: [
    { to: '/employees/attendance',   label: 'Attendance',       icon: <ClockIcon /> },
    { to: '/employees/checkin',      label: 'Check In / Out',   icon: <CheckIcon /> },
    { to: '/employees/tasks',        label: 'Task Tracker',     icon: <KanbanIcon /> },
    { to: '/employees/submissions',  label: 'Work Submissions', icon: <DocIcon /> },
    { to: '/employees/leave',        label: 'Leave Management', icon: <CalIcon /> },
  ]},
  { section: 'Intelligence', items: [
    { to: '/ai-analytics', label: 'AI Analytics', icon: <AIIcon /> },
  ]},
  { section: 'Account', items: [
    { to: '/settings', label: 'Settings', icon: <SettingsIcon /> },
  ]},
]

export default function Sidebar() {
  const { user } = useApp()
  const location = useLocation()

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="logo">
        <div className="logo-icon">H</div>
        <div>
          <span className="logo-text">HRMSai</span>
          <span className="logo-badge">AI</span>
        </div>
      </div>

      {/* Nav */}
      {NAV.map(({ section, items }) => (
        <div className="nav-section" key={section}>
          <div className="nav-label">{section}</div>
          {items.map(({ to, label, icon, badge, soon }) => {
            const isActive = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to)
            return (
              <NavLink
                key={to}
                to={to}
                className={`nav-item${isActive ? ' active' : ''}`}
                end={to === '/'}
              >
                <span className="nav-icon">{icon}</span>
                {label}
                {badge && <span className="nav-badge">{badge}</span>}
                {soon  && <span className="nav-soon">Soon</span>}
              </NavLink>
            )
          })}
        </div>
      ))}

      {/* User */}
      <div className="sidebar-footer">
        <div className="av-row">
          <div className="av" style={{ width:32,height:32,fontSize:12,background:'linear-gradient(135deg,var(--accent),var(--accent2))',color:'#fff' }}>
            {user.initials}
          </div>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:12, fontWeight:500 }}>{user.name}</div>
            <div style={{ fontSize:11, color:'var(--text3)' }}>{user.role}</div>
          </div>
          <svg viewBox="0 0 16 16" width="14" fill="none" style={{ color:'var(--text3)', flexShrink:0 }}>
            <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </div>
      </div>
    </aside>
  )
}

// ── Icons ────────────────────────────────────────────────
function I({ d, ...p }) { return <svg viewBox="0 0 16 16" fill="none" width="16" height="16" {...p}><path d={d} stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg> }

function GridIcon()    { return <svg viewBox="0 0 16 16" fill="none" width="16"><rect x="1" y="1" width="6" height="6" rx="1.5" fill="currentColor" opacity=".7"/><rect x="9" y="1" width="6" height="6" rx="1.5" fill="currentColor"/><rect x="1" y="9" width="6" height="6" rx="1.5" fill="currentColor"/><rect x="9" y="9" width="6" height="6" rx="1.5" fill="currentColor" opacity=".5"/></svg> }
function DollarIcon()  { return <svg viewBox="0 0 16 16" fill="none" width="16"><circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.2"/><path d="M8 4.5v7M6 6h3a1.5 1.5 0 010 3H6v2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg> }
function FileIcon()    { return <I d="M10 2H4a1.5 1.5 0 00-1.5 1.5v9A1.5 1.5 0 004 14h8a1.5 1.5 0 001.5-1.5V6L10 2zM10 2v4h4M5 9h6M5 12h4"/> }
function UserCheckIcon(){ return <svg viewBox="0 0 16 16" fill="none" width="16"><path d="M8 2a3 3 0 100 6 3 3 0 000-6zM3 14s-1 0-1-1 1-4 6-4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/><path d="M12 9l1.5 1.5L17 7" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" transform="translate(-4,1)"/></svg> }
function UsersIcon()   { return <I d="M2 12s0-4 4-4h4c4 0 4 4 4 4M8 8a3 3 0 100-6 3 3 0 000 6z"/> }
function LockIcon()    { return <I d="M5 7V5.5a3 3 0 016 0V7M3 7h10a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1V8a1 1 0 011-1z"/> }
function BarIcon()     { return <I d="M2 14l3-5 3 2.5 3-6.5 3 4"/> }
function StarIcon()    { return <svg viewBox="0 0 16 16" fill="none" width="16"><polygon points="8,2 10,6 14,6.5 11,9.5 11.8,13.5 8,11.5 4.2,13.5 5,9.5 2,6.5 6,6" stroke="currentColor" strokeWidth="1.1"/></svg> }
function HeartIcon()   { return <I d="M8 13s-6-3-6-7a4 4 0 018 0 4 4 0 018 0c0 4-6 7-6 7z"/> }
function ListIcon()    { return <svg viewBox="0 0 16 16" fill="none" width="16"><rect x="2" y="2" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.2"/><path d="M5 8h6M5 5h6M5 11h3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg> }
function TrendIcon()   { return <I d="M2 14l2-4 4 2 2-6 2 3 2-6"/> }
function UserIcon()    { return <I d="M8 2a3 3 0 100 6 3 3 0 000-6zM2 14c0-3.3 2.7-6 6-6s6 2.7 6 6"/> }
function CalIcon()     { return <svg viewBox="0 0 16 16" fill="none" width="16"><rect x="2" y="3" width="12" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.2"/><path d="M5 3V1M11 3V1M2 7h12" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg> }
function SearchIcon()  { return <svg viewBox="0 0 16 16" fill="none" width="16"><circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.2"/><path d="M11 11l3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg> }
function TextIcon()    { return <I d="M3 4h10M3 8h7M3 12h5"/> }
function ClockIcon()   { return <svg viewBox="0 0 16 16" fill="none" width="16"><circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.2"/><path d="M8 4.5V8l2.5 2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg> }
function CheckIcon()   { return <svg viewBox="0 0 16 16" fill="none" width="16"><rect x="1" y="1" width="14" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.2"/><path d="M4 8l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg> }
function KanbanIcon()  { return <svg viewBox="0 0 16 16" fill="none" width="16"><rect x="2" y="2" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.2"/><path d="M8 2v12M2 8h6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg> }
function DocIcon()     { return <I d="M10 2H4a1.5 1.5 0 00-1.5 1.5v9A1.5 1.5 0 004 14h8a1.5 1.5 0 001.5-1.5V6L10 2zM10 2v4h4M6 9l1.5 1.5L11 7"/> }
function AIIcon()      { return <svg viewBox="0 0 16 16" fill="none" width="16"><circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.2"/><path d="M5 8h6M8 5v6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg> }
function SettingsIcon(){ return <svg viewBox="0 0 16 16" fill="none" width="16"><circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.2"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.05 3.05l1.41 1.41M11.54 11.54l1.41 1.41M3.05 12.95l1.41-1.41M11.54 4.46l1.41-1.41" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg> }

function ResumeIcon() { return <svg viewBox="0 0 16 16" fill="none" width="16"><rect x="2" y="1" width="10" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.2"/><path d="M5 5h6M5 7.5h6M5 10h4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/><circle cx="12" cy="12" r="3" fill="currentColor" opacity=".15" stroke="currentColor" strokeWidth="1.1"/><path d="M11 12h2M12 11v2" stroke="currentColor" strokeWidth="1" strokeLinecap="round"/></svg> }
function CodeIcon()      { return <svg viewBox="0 0 16 16" fill="none" width="16"><rect x="1" y="3" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.2"/><path d="M5 6.5L3 8l2 1.5M11 6.5l2 1.5-2 1.5M8 6l-1 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg> }
function InterviewIcon() { return <svg viewBox="0 0 16 16" fill="none" width="16"><circle cx="6" cy="5" r="2.5" stroke="currentColor" strokeWidth="1.2"/><path d="M1 13c0-2.8 2.2-5 5-5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/><rect x="8" y="8" width="7" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.2"/><path d="M10.5 10h2M10.5 11.5h1" stroke="currentColor" strokeWidth="1" strokeLinecap="round"/></svg> }

// Note: Settings and Profile items are in sidebar footer — see Topbar settings gear
