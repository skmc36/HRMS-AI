import { useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import Sidebar from './components/layout/Sidebar'
import Topbar from './components/layout/Topbar'
import AIAssistant from './components/AIAssistant'
import Dashboard from './pages/Dashboard'
import EmployeeProfile from './pages/EmployeeProfile'
import Settings from './pages/Settings'
import {
  PayrollRun, EmployerOfRecord, ContractorOfRecord, ContractorMgmt, PEO,
  HRIS, Perform, Benefits, Surveys, Compensation,
  Recruit, JobBoard, Sourcing, ATS,
  Attendance, CheckIn, TaskTracker, WorkSubmissions, LeaveManagement,
  AIAnalytics,
} from './pages/index'
import ResumeScoring from './pages/ResumeScoring'
import TechnicalAssessment from './pages/TechnicalAssessment'
import FaceToFaceInterview from './pages/FaceToFaceInterview'
import './styles/globals.css'

function Layout({ children }) {
  const [aiOpen, setAiOpen] = useState(false)
  return (
    <div className="app">
      <Sidebar />
      <div className="main">
        <Topbar onAI={() => setAiOpen(o => !o)} aiOpen={aiOpen}/>
        <div className="content">{children}</div>
      </div>

      {/* Floating AI button */}
      <button
        onClick={() => setAiOpen(o => !o)}
        style={{
          position:'fixed', bottom:24, right:24,
          width:52, height:52, borderRadius:'50%',
          background:'linear-gradient(135deg,var(--accent),var(--accent2))',
          border:'none', cursor:'pointer', fontSize:20,
          display: aiOpen ? 'none' : 'flex',
          alignItems:'center', justifyContent:'center',
          boxShadow:'0 8px 24px rgba(79,142,247,0.4)',
          zIndex:190, transition:'all 0.2s',
          color:'#fff',
        }}
        title="Open AI Assistant"
      >✦</button>

      <AIAssistant open={aiOpen} onClose={() => setAiOpen(false)}/>
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Layout>
          <Routes>
            <Route path="/"                              element={<Dashboard />} />

            {/* Payroll */}
            <Route path="/payroll/run"                   element={<PayrollRun />} />
            <Route path="/payroll/employer-record"       element={<EmployerOfRecord />} />
            <Route path="/payroll/contractor-record"     element={<ContractorOfRecord />} />
            <Route path="/payroll/contractor-mgmt"       element={<ContractorMgmt />} />
            <Route path="/payroll/peo"                   element={<PEO />} />

            {/* HR Management */}
            <Route path="/hr/hris"                       element={<HRIS />} />
            <Route path="/hr/hris/:id"                   element={<EmployeeProfile />} />
            <Route path="/hr/perform"                    element={<Perform />} />
            <Route path="/hr/benefits"                   element={<Benefits />} />
            <Route path="/hr/surveys"                    element={<Surveys />} />
            <Route path="/hr/compensation"               element={<Compensation />} />

            {/* Recruit */}
            <Route path="/recruit"                       element={<Recruit />} />
            <Route path="/recruit/job-board"             element={<JobBoard />} />
            <Route path="/recruit/sourcing"              element={<Sourcing />} />
            <Route path="/recruit/ats"                   element={<ATS />} />
            <Route path="/recruit/resume-scoring"        element={<ResumeScoring />} />
            <Route path="/recruit/assessment"            element={<TechnicalAssessment />} />
            <Route path="/recruit/interview"             element={<FaceToFaceInterview />} />

            {/* Employees */}
            <Route path="/employees/attendance"          element={<Attendance />} />
            <Route path="/employees/checkin"             element={<CheckIn />} />
            <Route path="/employees/tasks"               element={<TaskTracker />} />
            <Route path="/employees/submissions"         element={<WorkSubmissions />} />
            <Route path="/employees/leave"               element={<LeaveManagement />} />

            {/* Intelligence */}
            <Route path="/ai-analytics"                  element={<AIAnalytics />} />

            {/* Settings */}
            <Route path="/settings"                      element={<Settings />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AppProvider>
  )
}
