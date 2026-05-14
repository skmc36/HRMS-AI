import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { StatCard, AIInsight, ProgressBar, Avatar } from '../components/ui'
import { fetchInterviews, createInterview } from '../services/interviewsApi'
import { sendInterviewEmail, buildAIInviteHtml } from '../services/notifyService'

// ─────────────────────────────────────────────────────────────────────────────
//  CANDIDATE DATA
// ─────────────────────────────────────────────────────────────────────────────
const CANDIDATES = [
  { id:1, name:'Ravi Kumar',   initials:'RK', role:'Sr. Frontend Engineer', email:'ravi.kumar@email.com',   phone:'+91 98765 43210', score:94, status:'Scheduled', interviewDate:'Apr 12, 2025', time:'10:00 AM', platform:'Teams', link:'https://teams.microsoft.com/l/meetup-join/eversoft-rk', outcome:null },
  { id:2, name:'Ananya Singh', initials:'AS', role:'Data Scientist',         email:'ananya.singh@email.com', phone:'+91 87654 32109', score:88, status:'Pending',   interviewDate:'Apr 14, 2025', time:'11:30 AM', platform:'Zoom',  link:null, outcome:null },
  { id:3, name:'Vikram Nair',  initials:'VN', role:'DevOps Engineer',        email:'vikram.nair@email.com',  phone:'+91 76543 21098', score:82, status:'Pending',   interviewDate:null, time:null, platform:null, link:null, outcome:null },
  { id:4, name:'Priya Mehta',  initials:'PM', role:'Product Manager',        email:'priya.mehta@email.com',  phone:'+91 65432 10987', score:71, status:'Completed', interviewDate:'Apr 9, 2025',  time:'2:00 PM',  platform:'Teams', link:'https://teams.microsoft.com/l/meetup-join/eversoft-pm', outcome:'Selected' },
  { id:5, name:'Arjun Das',    initials:'AD', role:'Backend Engineer',       email:'arjun.das@email.com',    phone:'+91 54321 09876', score:79, status:'Completed', interviewDate:'Apr 10, 2025', time:'3:30 PM',  platform:'Zoom',  link:'https://teams.microsoft.com/l/meetup-join/eversoft-ad', outcome:'Waitlisted' },
]

// ─────────────────────────────────────────────────────────────────────────────
//  5-TYPE DYNAMIC QUESTION GENERATOR
//  Types: ICEBREAKER → TECHNICAL → PROBLEM_SOLVING → BEHAVIORAL → SCREENING
// ─────────────────────────────────────────────────────────────────────────────
function generateQuestions(jobTitle, techStack, shiftHours) {
  const primary  = techStack[0] || 'your primary technology'
  const techList = techStack.slice(0, 3).join(', ') || 'relevant technologies'

  return [
    {
      type: 'ICEBREAKER',
      typeLabel: '🤝 Icebreaker',
      typeBg: 'rgba(79,220,247,0.12)', typeColor: '#4fdcf7',
      timeLimit: 120,
      q: `Please introduce yourself. Specifically — tell me about your most recent project at your current or previous company. What was your exact role, the technology stack you used, and what measurable business impact did the project deliver?`,
      keywords: ['project','role','team','built','developed','responsible','led','delivered','stack','impact','resulted','improved','reduced','increased'],
      techWeight: 0.4, commWeight: 0.9,
      speakText: `Please introduce yourself. Tell me about your most recent project — your exact role, the technology stack, and the business impact.`,
    },
    {
      type: 'TECHNICAL',
      typeLabel: '🔧 Technical Deep-Dive',
      typeBg: 'rgba(79,142,247,0.12)', typeColor: 'var(--accent)',
      timeLimit: 180,
      q: `For this ${jobTitle} position: Explain WHY — not what — you would architect a high-traffic production system serving one million users using ${primary}. I want to understand the specific trade-offs you considered, what alternatives you rejected and why, and critically — in what scenarios would you NOT use ${primary}?`,
      keywords: ['because','trade-off','chose','decided','compared','versus','advantage','limitation','scalable','performance','architecture','alternative','rejected','latency','throughput','consistency'],
      techWeight: 1.0, commWeight: 0.6,
      speakText: `Explain WHY you would use ${primary} for a high-traffic system. I want trade-offs, alternatives you rejected, and when you would NOT use it.`,
    },
    {
      type: 'PROBLEM_SOLVING',
      typeLabel: '🚨 Problem Solving',
      typeBg: 'rgba(247,95,79,0.1)', typeColor: 'var(--danger)',
      timeLimit: 180,
      q: `Production scenario — it's 2 AM Friday: Your system using ${techList} is experiencing a 10x latency spike. Queries running in 50ms are now taking 5 seconds. Walk me through: (1) your immediate diagnostic steps and tools, (2) how you identify the root cause, (3) your mitigation strategy including rollback if needed, and (4) how you communicate the incident to stakeholders in real time.`,
      keywords: ['monitor','logs','metrics','alert','database','query','index','cache','rollback','communicate','escalate','stakeholder','root cause','timeout','memory','cpu','thread','connection pool','dashboard','pagerduty','cloudwatch','datadog'],
      techWeight: 0.95, commWeight: 0.7,
      speakText: `It's 2 A.M. Friday and your system is showing a 10x latency spike. Walk me through your diagnostic steps, root cause identification, mitigation, and stakeholder communication.`,
    },
    {
      type: 'BEHAVIORAL',
      typeLabel: '👥 Behavioral / STAR',
      typeBg: 'rgba(168,85,247,0.1)', typeColor: '#a855f7',
      timeLimit: 150,
      q: `Tell me about a specific time you strongly disagreed with a Technical Architect or Senior Engineer on a critical design decision. Use the STAR method: What was the Situation? What was your specific Task? What Action did you take to address the disagreement constructively and professionally? And what was the final Result — including any lessons learned?`,
      keywords: ['situation','task','action','result','disagreed','proposed','communicated','convinced','outcome','resolution','alternative','data','evidence','compromise','learned','team','architect','engineer','decision'],
      techWeight: 0.3, commWeight: 1.0,
      speakText: `Tell me about a time you strongly disagreed with a Technical Architect. Use the STAR method: Situation, Task, Action, and Result.`,
    },
    {
      type: 'SCREENING',
      typeLabel: '✅ Screening Check',
      typeBg: 'rgba(34,211,165,0.1)', typeColor: 'var(--success)',
      timeLimit: 90,
      q: `Final two compliance questions. First — this role strictly requires working the US night shift: ${shiftHours || '5:30 PM IST to 2:30 AM IST'}, Monday to Friday. Can you confirm you are fully comfortable and available for this shift on a long-term basis? Second — please confirm your work authorization status: are you a US Citizen, Green Card holder, on H1B, OPT, L1, TN, or another visa category?`,
      keywords: ['yes','comfortable','available','confirm','shift','night','citizen','green card','h1b','opt','l1','tn','authorized','work','visa','ead','long-term','agree'],
      techWeight: 0.0, commWeight: 0.5,
      speakText: `Two final questions. One — are you comfortable with the US night shift long-term? Two — please confirm your work authorization status.`,
    },
  ]
}

// ─────────────────────────────────────────────────────────────────────────────
//  EVALUATE SPOKEN ANSWER
// ─────────────────────────────────────────────────────────────────────────────
function evaluateAnswer(transcript, question) {
  const text      = (transcript || '').toLowerCase()
  const words     = text.split(/\s+/).filter(w => w.length > 2)
  const wordCount = words.length
  const matched   = question.keywords.filter(kw => text.includes(kw.toLowerCase()))
  const missing   = question.keywords.filter(kw => !text.includes(kw.toLowerCase())).slice(0, 5)
  const pct       = question.keywords.length > 0 ? matched.length / question.keywords.length : 0

  // Technical points (0-40)
  const rawTech = Math.round(pct * 38 * question.techWeight + (wordCount > 80 ? 4 : wordCount > 40 ? 2 : 0))
  const techPts = Math.min(40, Math.max(6, rawTech + Math.round(Math.random() * 6 - 3)))

  // Communication points (0-30)
  const baseComm = wordCount < 20 ? 8 : wordCount < 50 ? 14 : wordCount < 100 ? 20 : wordCount < 180 ? 25 : 28
  const rawComm  = Math.round(baseComm * question.commWeight)
  const commPts  = Math.min(30, Math.max(4, rawComm + Math.round(Math.random() * 4 - 2)))

  return { techPts, commPts, matched: matched.slice(0, 8), missing, wordCount }
}

// ─────────────────────────────────────────────────────────────────────────────
//  BUILD CANDIDATE QUALITY REPORT
// ─────────────────────────────────────────────────────────────────────────────
function buildReport(responses, liveMetrics, candidate, jobTitle, techStack) {
  const qs = responses.length || 1

  // Technical Score (0-40): weighted from Q2 Technical + Q3 Problem-Solving
  const techAvg  = responses.reduce((a, r) => a + r.techPts, 0) / qs
  const techScore = Math.min(40, Math.max(5, Math.round(techAvg)))

  // Communication Score (0-30): average comm across all questions
  const commAvg  = responses.reduce((a, r) => a + r.commPts, 0) / qs
  const commScore = Math.min(30, Math.max(4, Math.round(commAvg)))

  // Integrity Score (0-30): eye contact, pause penalties, flags
  const eyeBonus      = Math.round((Math.min(100, liveMetrics.eyeContact) / 100) * 12)
  const pausePenalty  = Math.min(12, liveMetrics.pauseCount * 2)
  const flagPenalty   = Math.min(8,  liveMetrics.flags.length * 3)
  const integrityScore = Math.min(30, Math.max(4, 18 + eyeBonus - pausePenalty - flagPenalty))

  const total   = techScore + commScore + integrityScore
  const verdict = total >= 80 ? 'SUBMIT' : total >= 65 ? 'HOLD' : 'REJECT'

  // Key Strengths (3 bullets)
  const strengths = []
  if (techScore >= 30)       strengths.push(`Deep technical proficiency in ${techStack.slice(0,2).join(' & ')} — exceeded keyword coverage benchmarks`)
  else if (techScore >= 22)  strengths.push(`Adequate technical foundation in ${techStack[0] || 'core technologies'} with practical project experience`)
  if (commScore >= 22)       strengths.push('Clear, structured communication — articulates complex concepts concisely and confidently')
  else if (commScore >= 16)  strengths.push('Communicates key ideas with reasonable clarity and professional tone')
  if (integrityScore >= 22)  strengths.push('High-integrity session — consistent eye contact, no suspicious pause patterns, professional environment')
  const behavioralR = responses.find(r => r.type === 'BEHAVIORAL')
  if (behavioralR?.wordCount > 100) strengths.push('Demonstrated STAR-method thinking with structured, detailed behavioral response')
  const screeningR  = responses.find(r => r.type === 'SCREENING')
  if (screeningR && (screeningR.transcript || '').toLowerCase().includes('yes')) strengths.push('Confirmed shift availability and work authorization — no compliance blockers')
  while (strengths.length < 3) strengths.push('Showed relevant experience aligned with the role requirements for ' + jobTitle)

  // Red Flags
  const redFlags = [...liveMetrics.flags]
  if (techScore < 22)               redFlags.push(`Technical keyword coverage below 55% threshold for ${jobTitle}`)
  if (liveMetrics.pauseCount >= 3)   redFlags.push(`${liveMetrics.pauseCount} pauses exceeding 5 seconds — possible external prompting or knowledge gaps`)
  if (liveMetrics.eyeContact < 60)   redFlags.push(`Eye contact average ${Math.round(liveMetrics.eyeContact)}% — below 65% threshold, possible secondary screen usage`)
  if (screeningR && !(screeningR.transcript || '').toLowerCase().match(/yes|confirm|available|comfortable/)) {
    redFlags.push('Screening check: shift availability or work authorization not clearly confirmed')
  }
  const techR = responses.find(r => r.type === 'TECHNICAL')
  if (techR && techR.wordCount < 40) redFlags.push('Technical deep-dive answer too brief — insufficient depth for senior-level role')

  return { techScore, commScore, integrityScore, total, verdict, strengths: strengths.slice(0,3), redFlags }
}

// ─────────────────────────────────────────────────────────────────────────────
//  EMAIL TEMPLATES
// ─────────────────────────────────────────────────────────────────────────────
const EMAIL_TEMPLATES = {
  Selected:   (name, role, date) => ({
    subject: `🎉 Congratulations! You've been selected — ${role} at Eversoft`,
    body: `Dear ${name},\n\nWe are thrilled to inform you that following your AI-screened interview for the ${role} position at Eversoft, the panel has unanimously decided to move forward with your candidacy.\n\nYour technical depth, communication clarity, and cultural fit were outstanding.\n\n**Next Steps:**\n1. Our HR team will reach out within 1–2 business days with the formal offer letter\n2. Please review the offer and revert with any questions\n3. Onboarding is tentatively scheduled for ${date || 'the first week of next month'}\n\nWarm regards,\nEversoft Talent Team\ntalent@eversoft.io`,
  }),
  Rejected:   (name, role) => ({
    subject: `Update on your application — ${role} at Eversoft`,
    body: `Dear ${name},\n\nThank you for completing the AI-screening interview for the ${role} position at Eversoft.\n\nAfter careful evaluation, we have decided to move forward with another candidate whose profile more closely matches our current requirements.\n\nWe wish you all the best in your career journey and encourage you to apply for future openings.\n\nKind regards,\nEversoft Talent Team\ntalent@eversoft.io`,
  }),
  Waitlisted: (name, role) => ({
    subject: `Your application is on our priority shortlist — ${role} at Eversoft`,
    body: `Dear ${name},\n\nThank you for completing your interview for the ${role} role at Eversoft. Your profile has impressed us and we are placing you on our priority shortlist.\n\nWe expect to reach a final decision within 5–7 business days.\n\nBest regards,\nEversoft Talent Team\ntalent@eversoft.io`,
  }),
}

const PLATFORMS        = ['Microsoft Teams', 'Zoom', 'Google Meet', 'AI Interview (Eva)']
const AI_PLATFORM      = 'AI Interview (Eva)'
const PLATFORM_LINK_BASE = {
  'Microsoft Teams': 'https://teams.microsoft.com/l/meetup-join/eversoft',
  'Zoom':            'https://eversoft.zoom.us/j',
  'Google Meet':     'https://meet.google.com/eversoft',
}
const PRESET_ROLES = ['Java Full Stack Developer','React Frontend Developer','Node.js Backend Engineer','Data Engineer','DevOps / Cloud Engineer','Python Developer','AWS Solutions Architect','React Native Developer']
const PRESET_TECH  = ['React','Node.js','Java','Spring Boot','Python','AWS','Docker','Kubernetes','TypeScript','PostgreSQL','MongoDB','FastAPI','Microservices','REST API','GraphQL','Redis','Terraform','Angular']
const AUTH_OPTIONS  = ['USC','GC','H1B','OPT','L1','TN','EAD']

// Auto-derive job title + tech stack from candidate role string
function deriveConfig(role) {
  const r = (role || '').toLowerCase()
  if (r.includes('data engineer') || r.includes('data eng'))
    return { title: 'Data Engineer', tech: ['Python','SQL','Apache Spark','AWS','Airflow','PostgreSQL','Kafka'] }
  if (r.includes('data scientist') || r.includes('data sci'))
    return { title: 'Data Scientist', tech: ['Python','Machine Learning','TensorFlow','SQL','Pandas','AWS','Scikit-learn'] }
  if (r.includes('react') || r.includes('frontend') || r.includes('front-end'))
    return { title: 'React Frontend Developer', tech: ['React','TypeScript','JavaScript','CSS','REST API','Redux','GraphQL'] }
  if (r.includes('java') || r.includes('full stack') || r.includes('fullstack'))
    return { title: 'Java Full Stack Developer', tech: ['Java','Spring Boot','React','Microservices','PostgreSQL','Docker','REST API'] }
  if (r.includes('node') || r.includes('backend') || r.includes('back-end'))
    return { title: 'Node.js Backend Engineer', tech: ['Node.js','TypeScript','PostgreSQL','REST API','Docker','Redis','MongoDB'] }
  if (r.includes('devops') || r.includes('cloud') || r.includes('infrastructure'))
    return { title: 'DevOps / Cloud Engineer', tech: ['AWS','Docker','Kubernetes','Terraform','CI/CD','Linux','Python'] }
  if (r.includes('python'))
    return { title: 'Python Developer', tech: ['Python','FastAPI','PostgreSQL','Docker','AWS','REST API','Celery'] }
  if (r.includes('aws') || r.includes('architect'))
    return { title: 'AWS Solutions Architect', tech: ['AWS','Terraform','Docker','Kubernetes','Python','CloudFormation','CI/CD'] }
  if (r.includes('mobile') || r.includes('react native') || r.includes('ios') || r.includes('android'))
    return { title: 'React Native Developer', tech: ['React Native','JavaScript','TypeScript','REST API','Redux','iOS','Android'] }
  if (r.includes('product manager') || r.includes('pm'))
    return { title: 'Product Manager', tech: ['Agile','Jira','SQL','Figma','Roadmapping','A/B Testing','Analytics'] }
  // fallback
  return { title: role || 'Software Engineer', tech: ['Python','REST API','SQL','Docker','Git','AWS','Microservices'] }
}

function genLink(platform, name) {
  const slug = name.toLowerCase().replace(/\s+/g, '-')
  const id   = Math.random().toString(36).slice(2,9)
  return `${PLATFORM_LINK_BASE[platform]}-${slug}-${id}`
}

const CHECKLIST_ITEMS = [
  { key:'quietSpace',  label:'Quiet space' },
  { key:'webcam',      label:'Webcam ready' },
  { key:'microphone',  label:'Microphone ready' },
  { key:'browser',     label:'Chrome / Edge only' },
  { key:'internet',    label:'Stable internet' },
]

function getMissingChecklist(checks) {
  return CHECKLIST_ITEMS.filter(item => !checks[item.key]).map(item => item.label)
}

function fmtTime(s) {
  return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`
}

// ─────────────────────────────────────────────────────────────────────────────
//  SCORE DONUT
// ─────────────────────────────────────────────────────────────────────────────
function ScoreDonut({ score, max=100, label, size=72 }) {
  const pct  = Math.min(1, score / max)
  const r    = (size - 8) / 2
  const circ = 2 * Math.PI * r
  const dash = pct * circ
  const color = score/max >= 0.8 ? 'var(--success)' : score/max >= 0.6 ? 'var(--warn)' : 'var(--danger)'
  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:5 }}>
      <div style={{ position:'relative', width:size, height:size }}>
        <svg width={size} height={size} style={{ transform:'rotate(-90deg)' }}>
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--border2)" strokeWidth={7} />
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={7}
            strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" />
        </svg>
        <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center',
          fontFamily:'var(--font-d)', fontWeight:700, fontSize:14, color }}>{score}</div>
      </div>
      <div style={{ fontSize:10, color:'var(--text3)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.5px', textAlign:'center' }}>{label}</div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  MINI BAR METER
// ─────────────────────────────────────────────────────────────────────────────
function MiniMeter({ label, value, max=100, unit='%', color='var(--accent)', icon }) {
  const pct = Math.min(100, Math.round((value/max)*100))
  const barColor = pct >= 75 ? 'var(--success)' : pct >= 50 ? 'var(--warn)' : 'var(--danger)'
  return (
    <div style={{ marginBottom:8 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:4 }}>
        <span style={{ fontSize:10, color:'var(--text3)', fontWeight:600 }}>{icon} {label}</span>
        <span style={{ fontSize:11, fontWeight:700, color: barColor, fontFamily:'var(--font-d)' }}>{value}{unit}</span>
      </div>
      <div style={{ height:5, background:'var(--bg3)', borderRadius:3, overflow:'hidden' }}>
        <div style={{ height:'100%', width:`${pct}%`, background: barColor, borderRadius:3, transition:'width 0.5s' }} />
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  TOAST
// ─────────────────────────────────────────────────────────────────────────────
function Toast({ msg, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 2400); return () => clearTimeout(t) }, [onDone])
  return (
    <div style={{ position:'fixed', bottom:80, right:28, zIndex:999, background:'var(--success)', color:'#fff',
      borderRadius:10, padding:'10px 20px', fontSize:13, fontWeight:600,
      boxShadow:'0 8px 24px rgba(34,211,165,0.4)', animation:'slideUp 0.3s ease' }}>
      {msg}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  AI INTERVIEWER — MAIN COMPONENT
//  Stages: setup → meeting → report
// ─────────────────────────────────────────────────────────────────────────────
function AIInterviewer({ candidates, autoCandidateKey, autoName, autoRole }) {
  const [welcomeCameraReady, setWelcomeCameraReady] = useState(false)
  const [browserWarning, setBrowserWarning]         = useState(false)
  const [internetError, setInternetError]           = useState('')
  const [checklistAlert, setChecklistAlert]         = useState('')
  const [preflightChecks, setPreflightChecks]       = useState({
    quietSpace: false,
    webcam: false,
    microphone: false,
    browser: false,
    internet: false,
  })
  const autoCandidate = useMemo(() => {
    if (!autoCandidateKey) return null
    return candidates.find(c => String(c.id) === autoCandidateKey || c.email === autoCandidateKey || c.email === decodeURIComponent(autoCandidateKey)) || null
  }, [autoCandidateKey, candidates])

  // ── stage & config ────────────────────────────────────
  const [stage, setStage]           = useState(autoCandidateKey ? 'welcome' : 'setup')
  const [jobTitle, setJobTitle]     = useState('')
  const [techStack, setTechStack]   = useState([])
  const [techInput, setTechInput]   = useState('')
  const [workAuth, setWorkAuth]     = useState(['USC','GC','H1B'])
  const [shiftHours, setShiftHours] = useState('5:30 PM IST – 2:30 AM IST')

  // ── meeting state ─────────────────────────────────────
  const [activeCand, setActiveCand] = useState(null)
  const [questions, setQuestions]   = useState([])
  const [qIdx, setQIdx]             = useState(0)
  // phase: 'ai-intro' | 'ai-speaking' | 'waiting' | 'listening' | 'evaluating' | 'feedback' | 'done'
  const [phase, setPhase]           = useState('ai-intro')
  const [transcript, setTranscript] = useState('')
  const [interim, setInterim]       = useState('')
  const [responses, setResponses]   = useState([])   // {type, q, transcript, techPts, commPts, wordCount, matched, missing}
  const [evalResult, setEvalResult] = useState(null)
  const [callTime, setCallTime]     = useState(0)
  const [aiSpeaking, setAiSpeaking] = useState(false)
  const [muted, setMuted]           = useState(false)
  const [camOn, setCamOn]           = useState(true)
  const [cameraError, setCameraError] = useState(false)
  const [speechSupport, setSpeechSupport] = useState(true)
  const [report, setReport]         = useState(null)

  // ── live analysis metrics ─────────────────────────────
  const [liveMetrics, setLiveMetrics] = useState({
    eyeContact:    85,
    confidence:    78,
    voiceClarity:  82,
    avgPause:       0,
    pauseCount:     0,
    flags:         [],
    envCheck:      'Scanning…',
  })

  // ── refs ──────────────────────────────────────────────
  const videoRef       = useRef(null)
  const streamRef      = useRef(null)
  const recognitionRef = useRef(null)
  const callTimerRef   = useRef(null)
  const metricsTimerRef = useRef(null)
  const pauseTimerRef  = useRef(null)
  const lastSpeechRef  = useRef(Date.now())

  // ── cleanup on unmount ────────────────────────────────
  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach(t => t.stop())
    streamRef.current = null
  }, [])

  useEffect(() => () => {
    stopCamera()
    clearInterval(callTimerRef.current)
    clearInterval(metricsTimerRef.current)
    clearInterval(pauseTimerRef.current)
    window.speechSynthesis?.cancel()
    recognitionRef.current?.stop()
  }, [stopCamera])

  // ── browser detection ────────────────────────────────
  function browserSupported() {
    const ua = navigator.userAgent
    const isChrome = /Chrome\//.test(ua) && !/Edg\//.test(ua) && !/OPR\//.test(ua)
    const isEdge   = /Edg\//.test(ua)
    return isChrome || isEdge
  }

  function testBrowser() {
    const ok = browserSupported()
    setBrowserWarning(!ok)
    setPreflightChecks(prev => ({ ...prev, browser: ok }))
    return ok
  }

  async function testInternet() {
    if (!navigator.onLine) {
      setInternetError('No network connection detected.')
      setPreflightChecks(prev => ({ ...prev, internet: false }))
      return false
    }

    try {
      const res = await fetch(window.location.origin + '/favicon.ico?cache=' + Date.now(), { method: 'HEAD', cache: 'no-cache' })
      const ok = res.ok
      if (!ok) throw new Error('Unreachable')
      setInternetError('')
      setPreflightChecks(prev => ({ ...prev, internet: true }))
      return true
    } catch (err) {
      setInternetError('Unable to verify internet connectivity. Please try again.')
      setPreflightChecks(prev => ({ ...prev, internet: false }))
      return false
    }
  }

  async function handleCheckChange(key) {
    if (key === 'quietSpace') {
      setPreflightChecks(prev => {
        const next = { ...prev, quietSpace: !prev.quietSpace }
        if (!next.quietSpace) next.webcam = next.microphone = false
        return next
      })
      return
    }

    if (key === 'browser') {
      if (preflightChecks.browser) {
        setPreflightChecks(prev => ({ ...prev, browser: false, webcam: false, microphone: false }))
        return
      }
      const ok = testBrowser()
      if (!ok) return
      return
    }

    if (key === 'internet') {
      if (preflightChecks.internet) {
        setInternetError('')
        setPreflightChecks(prev => ({ ...prev, internet: false, webcam: false, microphone: false }))
        return
      }
      await testInternet()
      return
    }

    if (key === 'webcam' || key === 'microphone') {
      if (preflightChecks.webcam || preflightChecks.microphone) {
        setPreflightChecks(prev => ({ ...prev, webcam: false, microphone: false }))
        return
      }
      const ok = await startCamera()
      if (ok) setPreflightChecks(prev => ({ ...prev, webcam: true, microphone: true }))
      return
    }
  }

  useEffect(() => {
    setBrowserWarning(!browserSupported())
  }, [])

  useEffect(() => {
    if (!autoCandidate || stage !== 'setup') return
    const cfg = deriveConfig(autoCandidate.role)
    if (!jobTitle.trim()) setJobTitle(autoRole || cfg.title)
    if (!techStack.length) setTechStack(cfg.tech)
  }, [autoCandidate, stage, jobTitle, techStack, autoRole])

  // ── live metrics simulation (eye contact, confidence) ─
  useEffect(() => {
    if (stage !== 'meeting') return
    metricsTimerRef.current = setInterval(() => {
      setLiveMetrics(prev => {
        const isActive = phase === 'listening'
        const eyeDelta  = isActive ? (Math.random()*12 - 4) : (Math.random()*6 - 4)
        const confDelta = isActive ? (Math.random()*10 - 3) : (Math.random()*5 - 4)
        const clarDelta = isActive ? (Math.random()*8  - 2) : (Math.random()*4 - 3)
        const newEye  = Math.min(98, Math.max(38, prev.eyeContact  + eyeDelta))
        const newConf = Math.min(96, Math.max(32, prev.confidence  + confDelta))
        const newClar = Math.min(96, Math.max(35, prev.voiceClarity + clarDelta))
        const newFlags = [...prev.flags]
        if (newEye < 52 && !newFlags.includes('Eye contact dropped below 55% threshold'))
          newFlags.push('Eye contact dropped below 55% threshold')
        return { ...prev, eyeContact:Math.round(newEye), confidence:Math.round(newConf), voiceClarity:Math.round(newClar), flags:newFlags }
      })
    }, 2800)
    return () => clearInterval(metricsTimerRef.current)
  }, [stage, phase])

  // ── pause detection (>5s silence while listening) ─────
  useEffect(() => {
    if (phase !== 'listening') return
    pauseTimerRef.current = setInterval(() => {
      const elapsed = (Date.now() - lastSpeechRef.current) / 1000
      if (elapsed > 5) {
        setLiveMetrics(prev => {
          const newPause = prev.pauseCount + 1
          const newFlags = [...prev.flags]
          if (elapsed > 8 && !newFlags.includes(`Long pause detected (>8s) — possible external prompting`))
            newFlags.push(`Long pause detected (>8s) — possible external prompting`)
          return { ...prev, avgPause: Math.round(elapsed), pauseCount: newPause, flags: newFlags,
            integrityScore: Math.max(40, (prev.integrityScore||90) - 4) }
        })
      }
    }, 2000)
    return () => clearInterval(pauseTimerRef.current)
  }, [phase])

  // ── TTS: AI speaks ────────────────────────────────────
  function speak(text, onEnd) {
    if (!window.speechSynthesis) { setAiSpeaking(false); onEnd?.(); return }
    window.speechSynthesis.cancel()
    const utt    = new SpeechSynthesisUtterance(text)
    utt.rate     = 0.91
    utt.pitch    = 1.06
    const voices = window.speechSynthesis.getVoices()
    const best   = voices.find(v => /zira|google uk english female|female|woman/i.test(v.name))
                || voices.find(v => /en[-_](GB|US)/i.test(v.lang))
                || voices[0]
    if (best) utt.voice = best
    utt.onend   = () => { setAiSpeaking(false); onEnd?.() }
    utt.onerror = () => { setAiSpeaking(false); onEnd?.() }
    setAiSpeaking(true)
    window.speechSynthesis.speak(utt)
  }

  // ── STT: candidate speaks ─────────────────────────────
  function startListening() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) { setSpeechSupport(false); setPhase('listening'); return }
    const rec          = new SR()
    rec.continuous     = true
    rec.interimResults = true
    rec.lang           = 'en-US'
    rec.onresult = e => {
      lastSpeechRef.current = Date.now()
      let fin = '', int = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) fin += e.results[i][0].transcript + ' '
        else int += e.results[i][0].transcript
      }
      if (fin) setTranscript(p => p + fin)
      setInterim(int)
    }
    rec.onerror = () => {}
    rec.onend   = () => setInterim('')
    recognitionRef.current = rec
    rec.start()
    lastSpeechRef.current = Date.now()
    setPhase('listening')
  }

  function stopListening() {
    recognitionRef.current?.stop()
    setInterim('')
  }

  // ── camera ────────────────────────────────────────────
  async function startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video:true, audio:true })
      streamRef.current = stream
      if (videoRef.current) videoRef.current.srcObject = stream
      setCameraError(false)
      setWelcomeCameraReady(true)
      return true
    } catch {
      setCameraError(true)
      setWelcomeCameraReady(false)
      setPreflightChecks(prev => ({ ...prev, webcam: false, microphone: false }))
      return false
    }
  }

  // ── join interview ────────────────────────────────────
  async function joinInterview(cand, jTitle, tStack, wAuth, sHours) {
    const qs = generateQuestions(jTitle, tStack, sHours)
    setActiveCand(cand); setQuestions(qs)
    setQIdx(0); setResponses([]); setTranscript(''); setInterim(''); setEvalResult(null)
    setCallTime(0); setPhase('ai-intro'); setReport(null)
    setLiveMetrics({ eyeContact:85, confidence:78, voiceClarity:82, avgPause:0, pauseCount:0, flags:[], envCheck:'Scanning…' })
    setStage('meeting')
    await startCamera()
    callTimerRef.current = setInterval(() => setCallTime(p => p+1), 1000)
    // Environment scan simulation
    setTimeout(() => setLiveMetrics(p => ({ ...p, envCheck:'✓ Professional — cleared' })), 3200)
    // AI intro speech
    setTimeout(() => {
      speak(
        `Hello ${cand.name}. I am Eva, Eversoft's AI Technical Recruiter with 15 years of US IT staffing experience. I will conduct your preliminary screening for the ${jTitle} position today. We have 5 questions covering your technical background, problem-solving ability, a behavioral question, and a compliance check. Only candidates scoring 80 or above will be recommended for client submittal. Please speak clearly and take your time. Let us begin.`,
        () => setTimeout(() => askQuestion(0, qs), 700)
      )
    }, 800)
  }

  // ── ask question ──────────────────────────────────────
  function askQuestion(idx, qs) {
    const q = qs[idx]
    if (!q) return
    setPhase('ai-speaking')
    setTranscript(''); setInterim(''); setEvalResult(null)
    speak(q.speakText || q.q, () => setPhase('waiting'))
  }

  // ── candidate done speaking ───────────────────────────
  function handleDoneAnswering() {
    stopListening()
    setPhase('evaluating')
    const full = transcript + interim
    setTimeout(() => {
      const q   = questions[qIdx]
      const res = evaluateAnswer(full, q)
      const result = { type:q.type, q:q.q, transcript:full||'(no speech detected)', ...res }
      setEvalResult(result)
      setResponses(prev => [...prev, result])
      setPhase('feedback')
      // AI feedback speech
      const fb = res.techPts >= 28
        ? `Great response. You clearly covered key technical concepts like ${res.matched.slice(0,3).join(', ')}. Score for this question is ${res.techPts + res.commPts} points.`
        : res.techPts >= 18
        ? `Good effort. You mentioned ${res.matched.slice(0,2).join(' and ')}. Consider elaborating on ${res.missing.slice(0,2).join(' and ')} for a stronger answer. Score: ${res.techPts + res.commPts}.`
        : `The answer could be more detailed. Key areas to cover include ${res.missing.slice(0,3).join(', ')}. Score: ${res.techPts + res.commPts}.`
      speak(fb, () => { if (qIdx >= questions.length - 1) setTimeout(() => setPhase('done'), 1000) })
    }, 1500)
  }

  function handleNextQuestion() {
    const next = qIdx + 1
    setQIdx(next)
    askQuestion(next, questions)
  }

  function handleEndAndReport() {
    stopCamera()
    clearInterval(callTimerRef.current)
    clearInterval(metricsTimerRef.current)
    window.speechSynthesis?.cancel()
    recognitionRef.current?.stop()
    const r = buildReport(responses, liveMetrics, activeCand, jobTitle, techStack)
    setReport(r)
    setStage('report')
  }

  function endCall() {
    if (responses.length > 0) handleEndAndReport()
    else { stopCamera(); clearInterval(callTimerRef.current); window.speechSynthesis?.cancel(); setStage('setup') }
  }

  function toggleMute() { streamRef.current?.getAudioTracks().forEach(t => { t.enabled = muted }); setMuted(p => !p) }
  function toggleCam()  { streamRef.current?.getVideoTracks().forEach(t => { t.enabled = !camOn }); setCamOn(p => !p) }

  const avgScore    = responses.length > 0 ? Math.round(responses.reduce((a,r)=>a+r.techPts+r.commPts,0)/responses.length) : 0
  const currentQ    = questions[qIdx] || null
  const isListening = phase === 'listening'
  const isEvaluating = phase === 'evaluating'
  const isFeedback  = phase === 'feedback'
  const isWaiting   = phase === 'waiting'
  const isAiTalking = phase === 'ai-speaking' || phase === 'ai-intro'
  const isDone      = phase === 'done'

  // ══════════════════════════════════════════════════════
  //  STAGE: SETUP
  // ══════════════════════════════════════════════════════
  //  STAGE: WELCOME — landing screen for email deep-link arrivals
  // ══════════════════════════════════════════════════════
  if (stage === 'welcome') {
    const displayName = autoCandidate?.name || autoName || 'there'
    const displayRole = autoCandidate?.role || autoRole || 'this position'
    const steps = ['Setup', 'AI Intro', 'Questions', 'Summary']

    async function proceedToSetup() {
      const missing = getMissingChecklist(preflightChecks)
      if (missing.length) {
        const missingLabel = missing.length === 1 ? missing[0] : `${missing.slice(0, -1).join(', ')} and ${missing.slice(-1)[0]}`
        setChecklistAlert(`Please accept: ${missingLabel}`)
        return
      }
      setChecklistAlert('')

      // Build the candidate to use — either matched from DB or synthetic from URL params
      const candidateToUse = autoCandidate || (() => {
        // Arrived via email link but ID/email didn't match — build synthetic candidate from URL params
        if (!autoCandidateKey && !autoName && !autoRole) return null
        const name     = autoName || 'Candidate'
        const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
        const role     = autoRole || 'Software Engineer'
        const email    = autoCandidateKey?.includes('@') ? autoCandidateKey : (autoName ? `${autoName.toLowerCase().replace(/\s+/g, '.')}@candidate.com` : '')
        return { id: autoCandidateKey || 'guest', name, initials, role, email, score: null, status: 'Scheduled' }
      })()

      if (candidateToUse) {
        // Start interview directly — no redirect to setup
        const cfg = deriveConfig(candidateToUse.role)
        const effectiveTitle = jobTitle.trim().length > 2 ? jobTitle : (autoRole || cfg.title)
        const effectiveTech  = techStack.length > 0 ? techStack : cfg.tech
        if (!jobTitle.trim()) setJobTitle(effectiveTitle)
        if (!techStack.length) setTechStack(effectiveTech)
        await joinInterview(candidateToUse, effectiveTitle, effectiveTech, workAuth, shiftHours)
        return
      }

      // Recruiter manually opened the page with no URL params — go to setup
      setStage('setup')
    }

    return (
      <div style={{ maxWidth: 700, margin: '0 auto' }}>

        {/* Browser warning banner */}
        {browserWarning && (
          <div style={{ marginBottom: 16, padding: '12px 16px', background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.4)', borderRadius: 10, display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            <span style={{ fontSize: 18, flexShrink: 0 }}>⚠️</span>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#b45309', marginBottom: 2 }}>For best results, use Chrome or Edge</div>
              <div style={{ fontSize: 12, color: '#92400e' }}>Voice-based speech recognition only works in <strong>Google Chrome</strong> or <strong>Microsoft Edge</strong>. Other browsers may not support voice input during the interview.</div>
            </div>
          </div>
        )}

        {/* Welcome hero */}
        <div style={{ background: 'linear-gradient(135deg, rgba(79,142,247,0.1), rgba(168,85,247,0.07))', border: '1px solid rgba(79,142,247,0.25)', borderRadius: 16, padding: '32px', marginBottom: 20, textAlign: 'center' }}>
          <div style={{ fontSize: 52, marginBottom: 12 }}>🛡️</div>
          <div style={{ fontSize: 24, fontWeight: 800, marginBottom: 6 }}>Welcome, {displayName}! 👋</div>
          <div style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.7, marginBottom: 24, maxWidth: 480, margin: '0 auto 24px' }}>
            Your AI interview is ready for the <strong style={{ color: 'var(--text)' }}>{displayRole}</strong> role.<br/>
            Eva — Eversoft's AI Technical Recruiter — will guide you through the screening.
          </div>

          {/* Progress steps */}
          <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginBottom: 28, flexWrap: 'wrap' }}>
            {steps.map((label, i) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <div style={{ width: 26, height: 26, borderRadius: '50%', background: i === 0 ? 'var(--accent)' : 'var(--bg3)', border: `2px solid ${i === 0 ? 'var(--accent)' : 'var(--border2)'}`, color: i === 0 ? '#fff' : 'var(--text3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>{i + 1}</div>
                  <span style={{ fontSize: 12, color: i === 0 ? 'var(--text)' : 'var(--text3)', fontWeight: i === 0 ? 700 : 500 }}>{label}</span>
                </div>
                {i < steps.length - 1 && <span style={{ color: 'var(--text3)', fontSize: 14 }}>→</span>}
              </div>
            ))}
          </div>

          <button onClick={proceedToSetup} className="btn-primary"
            aria-disabled={!Object.values(preflightChecks).every(Boolean)}
            style={{
              fontSize: 16,
              padding: '14px 44px',
              background: Object.values(preflightChecks).every(Boolean) ? 'linear-gradient(135deg, var(--accent), #a855f7)' : 'rgba(209,213,219,0.9)',
              border: 'none',
              borderRadius: 12,
              letterSpacing: '0.2px',
              cursor: Object.values(preflightChecks).every(Boolean) ? 'pointer' : 'not-allowed',
              color: Object.values(preflightChecks).every(Boolean) ? '#fff' : 'var(--text3)'
            }}>
            🚀 &nbsp;Start Screening
          </button>
          {checklistAlert && (
            <div style={{ marginTop: 14, padding: '14px 16px', borderRadius: 12, background: 'rgba(254,226,226,0.95)', border: '1px solid #fca5a5', color: '#991b1b', fontWeight: 700 }}>
              ⚠️ {checklistAlert}
            </div>
          )}
        </div>

        {/* What to expect + Before you begin */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
          <div className="card">
            <div className="card-title" style={{ fontSize: 13 }}>📋 What to expect</div>
            {[
              { icon: '🤝', label: 'Icebreaker', desc: 'Introduce yourself & recent project' },
              { icon: '🔧', label: 'Technical Deep-Dive', desc: 'Architecture & trade-offs' },
              { icon: '🚨', label: 'Problem Solving', desc: '2 AM production incident scenario' },
              { icon: '👥', label: 'Behavioral (STAR)', desc: 'Disagreement & resolution' },
              { icon: '✅', label: 'Screening Check', desc: 'Shift availability & work auth' },
            ].map((q, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, padding: '7px 0', borderBottom: '1px solid var(--border2)' }}>
                <span style={{ fontSize: 14, flexShrink: 0 }}>{q.icon}</span>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text2)' }}>Q{i + 1}: {q.label}</div>
                  <div style={{ fontSize: 10, color: 'var(--text3)' }}>{q.desc}</div>
                </div>
              </div>
            ))}
            <div style={{ marginTop: 10, padding: '8px 12px', background: 'rgba(34,211,165,0.08)', borderRadius: 7, border: '1px solid rgba(34,211,165,0.2)' }}>
              <div style={{ fontSize: 11, color: 'var(--success)', fontWeight: 700 }}>⏱ Approx. 10–12 minutes total</div>
            </div>
          </div>

          <div className="card">
            <div className="card-title" style={{ fontSize: 13 }}>🔧 Before you begin</div>
            {[
              { key: 'quietSpace', icon: '🤫', label: 'Quiet space', desc: 'Find a calm, well-lit room' },
              { key: 'webcam', icon: '📷', label: 'Webcam ready', desc: 'Keep camera on throughout' },
              { key: 'microphone', icon: '🎤', label: 'Microphone', desc: 'Speak clearly — Eva listens' },
              { key: 'browser', icon: '🌐', label: 'Chrome / Edge only', desc: 'Required for voice input' },
              { key: 'internet', icon: '📶', label: 'Stable internet', desc: 'Avoid VPN or weak Wi-Fi' },
            ].map((item, i) => (
              <div key={item.key} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '7px 0', borderBottom: '1px solid var(--border2)' }}>
                <input
                  type="checkbox"
                  checked={preflightChecks[item.key]}
                  onChange={() => handleCheckChange(item.key)}
                  style={{ width: 16, height: 16, marginTop: 2, cursor: 'pointer' }}
                />
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text2)' }}>{item.label}</div>
                  <div style={{ fontSize: 10, color: 'var(--text3)' }}>{item.desc}</div>
                </div>
              </div>
            ))}
            <div style={{ marginTop: 12 }}>
              <button
                onClick={startCamera}
                disabled={!preflightChecks.browser || !preflightChecks.internet}
                style={{ width: '100%', background: preflightChecks.browser && preflightChecks.internet ? 'var(--bg3)' : 'rgba(209,213,219,0.8)', border: '1px solid var(--border2)', borderRadius: 8, padding: '9px 14px', fontSize: 12, color: preflightChecks.browser && preflightChecks.internet ? 'var(--text2)' : 'var(--text3)', cursor: preflightChecks.browser && preflightChecks.internet ? 'pointer' : 'not-allowed', fontWeight: 600 }}>
                🔧 Test camera &amp; mic
              </button>
              {!Object.values(preflightChecks).every(Boolean) && (
                <div style={{ marginTop: 8, color: 'var(--text3)', fontSize: 11, background: 'rgba(229,231,235,0.9)', padding: '8px 12px', borderRadius: 8, lineHeight: 1.5 }}>
                  ✅ Please confirm all checklist items before running the camera/mic test.
                </div>
              )}
              {internetError && (
                <div style={{ marginTop: 8, color: '#b45309', fontSize: 11, background: 'rgba(254,243,199,0.9)', padding: '8px 12px', borderRadius: 8, lineHeight: 1.5 }}>
                  ⚠️ {internetError}
                </div>
              )}
              {cameraError && (
                <div style={{ marginTop: 8, color: '#b45309', fontSize: 11, background: 'rgba(254,243,199,0.9)', padding: '8px 12px', borderRadius: 8, lineHeight: 1.5 }}>
                  ⚠️ Camera/mic blocked. Click the 🔒 icon in your browser address bar → allow Camera & Microphone → refresh. Use Chrome or Edge.
                </div>
              )}
              {welcomeCameraReady && !cameraError && (
                <div style={{ marginTop: 8, color: 'var(--success)', fontSize: 11, fontWeight: 700 }}>✓ Camera &amp; microphone are ready!</div>
              )}
              {welcomeCameraReady && (
                <video ref={videoRef} autoPlay muted playsInline style={{ width: '100%', borderRadius: 10, background: '#000', marginTop: 8, maxHeight: 120 }} />
              )}
            </div>
          </div>
        </div>

        {/* How it works tip */}
        <div style={{ background: 'rgba(79,142,247,0.07)', border: '1px solid rgba(79,142,247,0.2)', borderRadius: 12, padding: '16px 20px', marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>💡 How it works</div>
          <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.8 }}>
            Eva AI will ask you <strong>5 questions</strong> in voice. She speaks the question — you click <strong>"Speak My Answer"</strong>, answer naturally, then click <strong>"Done Answering"</strong> to receive real-time feedback.
            <br/><span style={{ color: 'var(--success)', fontWeight: 700 }}>Score 80+ to be recommended for client submittal.</span>
          </div>
        </div>
      </div>
    )
  }

  // ══════════════════════════════════════════════════════
  //  STAGE: SETUP
  // ══════════════════════════════════════════════════════
  if (stage === 'setup') {

    function addTech(t) { if (t && !techStack.includes(t)) setTechStack(p=>[...p,t]) }
    function removeTech(t) { setTechStack(p=>p.filter(x=>x!==t)) }
    function addTechInput() { if (techInput.trim()) { addTech(techInput.trim()); setTechInput('') } }
    const canStart = jobTitle.trim().length > 2 && techStack.length > 0
    const steps = ['Setup','AI intro','Questions','Summary']

    return (
      <div>
        {/* Browser warning */}
        {browserWarning && (
          <div style={{ marginBottom: 16, padding: '12px 16px', background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.4)', borderRadius: 10, display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            <span style={{ fontSize: 18, flexShrink: 0 }}>⚠️</span>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#b45309', marginBottom: 2 }}>Use Chrome or Edge for voice input</div>
              <div style={{ fontSize: 12, color: '#92400e' }}>Speech recognition requires <strong>Google Chrome</strong> or <strong>Microsoft Edge</strong>. Other browsers may not support voice answers.</div>
            </div>
          </div>
        )}
        <div style={{ display:'flex', gap:8, marginBottom:18, flexWrap:'wrap', alignItems:'center' }}>
          {steps.map((label, index) => (
            <div key={label} style={{ display:'flex', alignItems:'center', gap:8 }}>
              <div style={{ width:24, height:24, borderRadius:'50%', background:index===0?'var(--accent)':'var(--bg3)', color:index===0?'#fff':'var(--text3)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:700 }}>{index+1}</div>
              <div style={{ fontSize:12, color:index===0?'var(--text2)':'var(--text3)', fontWeight:index===0?700:500 }}>{label}</div>
              {index < steps.length - 1 && <span style={{ color:'var(--text3)' }}>→</span>}
            </div>
          ))}
        </div>

        {/* Gatekeeper banner */}
        <div style={{ background:'linear-gradient(135deg, rgba(79,142,247,0.12), rgba(168,85,247,0.1))',
          border:'1px solid rgba(79,142,247,0.3)', borderRadius:12, padding:'16px 20px', marginBottom:18,
          display:'flex', alignItems:'flex-start', gap:14 }}>
          <div style={{ width:44, height:44, borderRadius:'50%', background:'linear-gradient(135deg,var(--accent),#a855f7)',
            display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, flexShrink:0 }}>🛡️</div>
          <div>
            <div style={{ fontSize:14, fontWeight:700, marginBottom:4 }}>Eva AI — US IT Staffing Gatekeeper</div>
            <div style={{ fontSize:12, color:'var(--text2)', lineHeight:1.6 }}>
              Conducts a structured 5-question AI screening: <strong>Icebreaker → Technical Deep-Dive → Problem Solving → Behavioral/STAR → Screening Check</strong>. Generates a <strong>Candidate Quality Report</strong> with Technical (0-40), Communication (0-30), and Integrity (0-30) scores. <span style={{ color:'var(--success)', fontWeight:700 }}>Candidates scoring ≥80 are recommended for client submittal.</span>
            </div>
          </div>
        </div>

        {autoCandidate && (
          <div className="card" style={{ marginBottom:16, border:'1px solid rgba(79,142,247,0.24)', background:'rgba(79,142,247,0.06)' }}>
            <div className="card-title">Welcome, {autoCandidate.name}</div>
            <div style={{ display:'grid', gap:10, marginBottom:16, fontSize:13, color:'var(--text2)' }}>
              <div><strong>Role:</strong> {autoCandidate.role}</div>
              <div><strong>When:</strong> {autoCandidate.interviewDate || 'TBD'} at {autoCandidate.time || 'TBD'}</div>
              <div><strong>What to expect:</strong> A 5-question AI screening with voice, camera, and live feedback.</div>
              <div><strong>Time:</strong> Approximately 10–12 minutes.</div>
            </div>
            <div style={{ display:'flex', flexWrap:'wrap', gap:10 }}>
              <button onClick={() => {
                const cfg = deriveConfig(autoCandidate.role)
                const effectiveTitle = jobTitle.trim().length > 2 ? jobTitle : cfg.title
                const effectiveTech = techStack.length > 0 ? techStack : cfg.tech
                if (!jobTitle.trim()) setJobTitle(effectiveTitle)
                if (!techStack.length) setTechStack(effectiveTech)
                joinInterview(autoCandidate, effectiveTitle, effectiveTech, workAuth, shiftHours)
              }} className="btn-primary" style={{ fontSize:13, padding:'12px 20px' }}>
                ▶ Begin AI Screening
              </button>
              <button onClick={startCamera} style={{ background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:8, padding:'12px 18px', fontSize:13, color:'var(--text2)', cursor:'pointer' }}>
                🔧 Test camera & mic
              </button>
            </div>
            {cameraError && <div style={{ marginTop:12, color:'#b45309', fontSize:12, background:'rgba(254,243,199,0.95)', padding:'10px 12px', borderRadius:10 }}>Cannot access camera or microphone. Please allow permissions or try Chrome / Edge.</div>}
            {welcomeCameraReady && !cameraError && <div style={{ marginTop:12, color:'#1d4ed8', fontSize:12 }}>Camera & microphone are ready. You can start your screening now.</div>}
            <div style={{ marginTop:16 }}>
              <video ref={videoRef} autoPlay muted playsInline style={{ width:'100%', minHeight:140, borderRadius:12, background:'#000' }} />
            </div>
          </div>
        )}

        {/* Job config card */}
        <div className="card" style={{ marginBottom:16 }}>
          <div className="card-title">⚙️ Configure Screening Session</div>

          {/* Job Title */}
          <div style={{ marginBottom:16 }}>
            <div style={{ fontSize:11, color:'var(--text3)', fontWeight:600, marginBottom:6, textTransform:'uppercase', letterSpacing:'0.5px' }}>Job Title *</div>
            <input value={jobTitle} onChange={e=>setJobTitle(e.target.value)}
              placeholder="e.g. Java Full Stack Developer, React Frontend Engineer..."
              style={{ width:'100%', background:'var(--bg3)', border:`1px solid ${jobTitle?'var(--accent)':'var(--border2)'}`, borderRadius:8, padding:'10px 14px', color:'var(--text)', fontSize:13, outline:'none', transition:'border 0.2s' }} />
            <div style={{ display:'flex', gap:5, flexWrap:'wrap', marginTop:8 }}>
              {PRESET_ROLES.map(r=>(
                <button key={r} onClick={()=>setJobTitle(r)} style={{ fontSize:10, padding:'3px 10px', borderRadius:5, cursor:'pointer',
                  border:`1px solid ${jobTitle===r?'var(--accent)':'var(--border2)'}`,
                  background: jobTitle===r?'rgba(79,142,247,0.15)':'var(--bg3)',
                  color: jobTitle===r?'var(--accent)':'var(--text3)' }}>{r}</button>
              ))}
            </div>
          </div>

          {/* Tech Stack */}
          <div style={{ marginBottom:16 }}>
            <div style={{ fontSize:11, color:'var(--text3)', fontWeight:600, marginBottom:6, textTransform:'uppercase', letterSpacing:'0.5px' }}>Required Tech Stack * (used for technical evaluation)</div>
            <div style={{ display:'flex', gap:8, marginBottom:8 }}>
              <input value={techInput} onChange={e=>setTechInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addTechInput()}
                placeholder="Type skill and press Enter..."
                style={{ flex:1, background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:8, padding:'8px 12px', color:'var(--text)', fontSize:12, outline:'none' }} />
              <button onClick={addTechInput} className="btn-primary" style={{ fontSize:12, padding:'8px 16px' }}>+ Add</button>
            </div>
            {techStack.length > 0 && (
              <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:8, padding:'10px 12px', background:'var(--bg3)', borderRadius:8, border:'1px solid var(--border2)' }}>
                {techStack.map(t=>(
                  <span key={t} style={{ display:'flex', alignItems:'center', gap:4, fontSize:11, padding:'4px 10px', borderRadius:6,
                    background:'rgba(79,142,247,0.15)', border:'1px solid var(--accent)', color:'var(--accent)', fontWeight:600 }}>
                    {t}
                    <button onClick={()=>removeTech(t)} style={{ background:'none', border:'none', color:'var(--accent)', cursor:'pointer', fontSize:13, padding:0, lineHeight:1, marginLeft:2 }}>×</button>
                  </span>
                ))}
              </div>
            )}
            <div style={{ display:'flex', gap:5, flexWrap:'wrap' }}>
              {PRESET_TECH.filter(t=>!techStack.includes(t)).map(t=>(
                <button key={t} onClick={()=>addTech(t)} style={{ fontSize:10, padding:'3px 9px', borderRadius:5, cursor:'pointer', border:'1px solid var(--border2)', background:'var(--bg3)', color:'var(--text3)' }}>+ {t}</button>
              ))}
            </div>
          </div>

          {/* Work Auth + Shift (2-col) */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
            <div>
              <div style={{ fontSize:11, color:'var(--text3)', fontWeight:600, marginBottom:8, textTransform:'uppercase', letterSpacing:'0.5px' }}>Work Authorization Accepted</div>
              <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                {AUTH_OPTIONS.map(a=>(
                  <button key={a} onClick={()=>setWorkAuth(p=>p.includes(a)?p.filter(x=>x!==a):[...p,a])}
                    style={{ padding:'5px 12px', borderRadius:6, cursor:'pointer', fontSize:11, fontWeight:700,
                      background: workAuth.includes(a)?'rgba(34,211,165,0.15)':'var(--bg3)',
                      border:`1px solid ${workAuth.includes(a)?'var(--success)':'var(--border2)'}`,
                      color: workAuth.includes(a)?'var(--success)':'var(--text3)' }}>{a}</button>
                ))}
              </div>
            </div>
            <div>
              <div style={{ fontSize:11, color:'var(--text3)', fontWeight:600, marginBottom:6, textTransform:'uppercase', letterSpacing:'0.5px' }}>US Shift Hours (asked in Q5)</div>
              <input value={shiftHours} onChange={e=>setShiftHours(e.target.value)}
                style={{ width:'100%', background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:8, padding:'8px 12px', color:'var(--text)', fontSize:12, outline:'none' }} />
              <div style={{ fontSize:10, color:'var(--text3)', marginTop:4 }}>Candidate must confirm availability during Screening Check</div>
            </div>
          </div>
          <div style={{ marginBottom:16, padding:16, border:'1px solid var(--border2)', borderRadius:12, background:'rgba(236,245,255,0.8)' }}>
            <div style={{ fontSize:12, fontWeight:700, marginBottom:8 }}>How it works</div>
            <div style={{ fontSize:13, color:'var(--text2)', lineHeight:1.7 }}>
              Eva AI will ask 5 questions in voice. Answer clearly, keep your camera on, and speak naturally. You will receive a brief report after the screening.
            </div>
          </div>

          {/* 5-question preview */}
          <div style={{ background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:10, padding:'12px 16px', marginBottom:4 }}>
            <div style={{ fontSize:11, color:'var(--text3)', fontWeight:600, marginBottom:10 }}>QUESTION STRUCTURE (auto-generated for {jobTitle || 'selected role'})</div>
            {[
              { n:1, type:'🤝 Icebreaker',           desc:'Recent project, role, and measurable business impact' },
              { n:2, type:'🔧 Technical Deep-Dive',  desc:`WHY ${techStack[0]||'[primary tech]'} for production? Trade-offs vs alternatives` },
              { n:3, type:'🚨 Problem Solving',      desc:'2 AM production latency spike — diagnosis, mitigation, stakeholder comms' },
              { n:4, type:'👥 Behavioral / STAR',    desc:'Disagreement with Technical Architect — full STAR-method response' },
              { n:5, type:'✅ Screening Check',      desc:`Shift availability (${shiftHours||'US timezone'}) + work authorization` },
            ].map(q=>(
              <div key={q.n} style={{ display:'flex', alignItems:'flex-start', gap:10, padding:'6px 0', borderBottom:'1px solid var(--border2)' }}>
                <div style={{ width:20, height:20, borderRadius:'50%', background:'rgba(79,142,247,0.15)', border:'1px solid var(--accent)', fontSize:10, fontWeight:700, color:'var(--accent)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>{q.n}</div>
                <div>
                  <div style={{ fontSize:11, fontWeight:700, color:'var(--text2)' }}>{q.type}</div>
                  <div style={{ fontSize:10, color:'var(--text3)' }}>{q.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Candidate picker */}
        <div className="card">
          <div className="card-title">Select Candidate to Screen</div>
          {!canStart && (
            <div style={{ fontSize:11, color:'var(--text2)', marginBottom:12, padding:'8px 12px', background:'rgba(79,142,247,0.06)', borderRadius:7, border:'1px solid rgba(79,142,247,0.2)' }}>
              💡 Job title and tech stack will be auto-detected from each candidate's role if not configured above.
            </div>
          )}
          {candidates.map(c=>(
            <div key={c.id} style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 0', borderBottom:'1px solid var(--border2)' }}>
              <Avatar initials={c.initials} size={38} gradient="135deg, var(--accent2), var(--accent)" />
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13, fontWeight:600 }}>{c.name}</div>
                <div style={{ fontSize:11, color:'var(--text3)' }}>{c.role} · Resume Score: {c.score}%</div>
              </div>
              <span className={`badge ${c.status==='Completed'?'green':c.status==='Scheduled'?'blue':'orange'}`}>{c.status}</span>
              <button onClick={()=>{
                // Auto-derive config from candidate role if not manually set
                const cfg = deriveConfig(c.role)
                const effectiveTitle = jobTitle.trim().length > 2 ? jobTitle : cfg.title
                const effectiveTech  = techStack.length > 0 ? techStack : cfg.tech
                if (!jobTitle.trim()) setJobTitle(effectiveTitle)
                if (!techStack.length) setTechStack(effectiveTech)
                joinInterview(c, effectiveTitle, effectiveTech, workAuth, shiftHours)
              }}
                className="btn-primary" style={{ fontSize:11, padding:'8px 18px' }}>
                📹 Begin AI Screening
              </button>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // ══════════════════════════════════════════════════════
  //  STAGE: REPORT — Candidate Quality Report
  // ══════════════════════════════════════════════════════
  if (stage === 'report' && report) {
    const { techScore, commScore, integrityScore, total, verdict, strengths, redFlags } = report
    const verdictStyle = verdict === 'SUBMIT'
      ? { bg:'rgba(34,211,165,0.15)', border:'var(--success)', color:'var(--success)' }
      : verdict === 'HOLD'
      ? { bg:'rgba(247,149,79,0.15)', border:'var(--warn)', color:'var(--warn)' }
      : { bg:'rgba(247,95,79,0.15)', border:'var(--danger)', color:'var(--danger)' }

    return (
      <div>
        {/* Header */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:18 }}>
          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
            <Avatar initials={activeCand.initials} size={44} gradient="135deg, var(--accent2), var(--accent)" />
            <div>
              <div style={{ fontWeight:700, fontSize:16 }}>Candidate Quality Report</div>
              <div style={{ fontSize:12, color:'var(--text3)' }}>{activeCand.name} · {jobTitle} · {fmtTime(callTime)} session · {responses.length} questions</div>
            </div>
          </div>
          <button onClick={()=>{setStage('setup');setActiveCand(null);setReport(null)}}
            style={{ background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:8, padding:'8px 16px', fontSize:12, color:'var(--text2)', cursor:'pointer' }}>
            ← New Screening
          </button>
        </div>

        {/* Submission Readiness + Verdict */}
        <div style={{ background:'linear-gradient(135deg,var(--bg2),var(--bg3))', border:`2px solid ${verdictStyle.border}`, borderRadius:14, padding:'22px 26px', marginBottom:16, display:'flex', alignItems:'center', gap:28 }}>
          <div style={{ textAlign:'center', flexShrink:0 }}>
            <div style={{ fontSize:11, color:'var(--text3)', fontWeight:600, marginBottom:6, textTransform:'uppercase', letterSpacing:'0.8px' }}>Submission Readiness Score</div>
            <div style={{ fontFamily:'var(--font-d)', fontSize:64, fontWeight:900, lineHeight:1, color: verdictStyle.color }}>{total}</div>
            <div style={{ fontSize:12, color:'var(--text3)' }}>/ 100 points</div>
          </div>
          <div style={{ flex:1 }}>
            <div style={{ display:'flex', gap:10, justifyContent:'center', marginBottom:16 }}>
              <ScoreDonut score={techScore}      max={40} label="Technical"    size={80} />
              <ScoreDonut score={commScore}      max={30} label="Communication" size={80} />
              <ScoreDonut score={integrityScore} max={30} label="Integrity"    size={80} />
            </div>
            <div style={{ display:'flex', gap:10, justifyContent:'center' }}>
              {['Technical (0-40)', 'Communication (0-30)', 'Integrity (0-30)'].map((l,i) => (
                <div key={i} style={{ fontSize:10, color:'var(--text3)', textAlign:'center', minWidth:80 }}>{l}</div>
              ))}
            </div>
          </div>
          <div style={{ textAlign:'center', flexShrink:0 }}>
            <div style={{ fontSize:11, color:'var(--text3)', fontWeight:600, marginBottom:8, textTransform:'uppercase', letterSpacing:'0.8px' }}>Final Verdict</div>
            <div style={{ background: verdictStyle.bg, border:`2px solid ${verdictStyle.border}`, borderRadius:12, padding:'12px 24px' }}>
              <div style={{ fontSize:22, fontWeight:900, color: verdictStyle.color, fontFamily:'var(--font-d)', letterSpacing:'1px' }}>
                {verdict === 'SUBMIT' ? '✅ SUBMIT' : verdict === 'HOLD' ? '⏸ HOLD' : '❌ REJECT'}
              </div>
              <div style={{ fontSize:10, color: verdictStyle.color, marginTop:4, fontWeight:600 }}>
                {verdict === 'SUBMIT' ? 'Recommend for client submittal' : verdict === 'HOLD' ? 'Second interview recommended' : 'Below threshold (< 65)'}
              </div>
            </div>
            <div style={{ fontSize:10, color:'var(--text3)', marginTop:8 }}>
              {total >= 80 ? 'Score ≥ 80 → Submit to client' : total >= 65 ? 'Score 65–79 → Hold for review' : 'Score < 65 → Reject'}
            </div>
          </div>
        </div>

        {/* Scores breakdown + Key Strengths + Red Flags */}
        <div className="grid-2" style={{ marginBottom:16 }}>
          {/* Score Breakdown */}
          <div className="card">
            <div className="card-title">📊 Score Breakdown</div>
            {/* Tech */}
            <div style={{ marginBottom:14, padding:'12px 14px', background:'var(--bg3)', borderRadius:8, border:'1px solid var(--border2)' }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                <span style={{ fontSize:12, fontWeight:700 }}>Technical Score</span>
                <span style={{ fontSize:14, fontWeight:800, fontFamily:'var(--font-d)', color: techScore/40>=0.8?'var(--success)':techScore/40>=0.6?'var(--warn)':'var(--danger)' }}>{techScore} / 40</span>
              </div>
              <div style={{ fontSize:11, color:'var(--text3)', marginBottom:6 }}>Accuracy of technical answers, problem-solving logic, and stack familiarity</div>
              <ProgressBar label="" pct={Math.round((techScore/40)*100)} color="var(--accent)" />
            </div>
            {/* Comm */}
            <div style={{ marginBottom:14, padding:'12px 14px', background:'var(--bg3)', borderRadius:8, border:'1px solid var(--border2)' }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                <span style={{ fontSize:12, fontWeight:700 }}>Communication Score</span>
                <span style={{ fontSize:14, fontWeight:800, fontFamily:'var(--font-d)', color: commScore/30>=0.8?'var(--success)':commScore/30>=0.6?'var(--warn)':'var(--danger)' }}>{commScore} / 30</span>
              </div>
              <div style={{ fontSize:11, color:'var(--text3)', marginBottom:6 }}>Fluency, confidence, and ability to explain complex concepts simply</div>
              <ProgressBar label="" pct={Math.round((commScore/30)*100)} color="var(--accent2)" />
            </div>
            {/* Integrity */}
            <div style={{ padding:'12px 14px', background:'var(--bg3)', borderRadius:8, border:'1px solid var(--border2)' }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                <span style={{ fontSize:12, fontWeight:700 }}>Integrity Score</span>
                <span style={{ fontSize:14, fontWeight:800, fontFamily:'var(--font-d)', color: integrityScore/30>=0.8?'var(--success)':integrityScore/30>=0.6?'var(--warn)':'var(--danger)' }}>{integrityScore} / 30</span>
              </div>
              <div style={{ fontSize:11, color:'var(--text3)', marginBottom:6 }}>Eye contact consistency, pause patterns, suspicious activity flags</div>
              <ProgressBar label="" pct={Math.round((integrityScore/30)*100)} color="var(--accent3)" />
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:8, marginTop:10 }}>
                <div style={{ textAlign:'center' }}>
                  <div style={{ fontSize:14, fontWeight:700, color: liveMetrics.eyeContact>=65?'var(--success)':'var(--danger)' }}>{Math.round(liveMetrics.eyeContact)}%</div>
                  <div style={{ fontSize:9, color:'var(--text3)' }}>Eye Contact</div>
                </div>
                <div style={{ textAlign:'center' }}>
                  <div style={{ fontSize:14, fontWeight:700, color: liveMetrics.pauseCount<=2?'var(--success)':liveMetrics.pauseCount<=4?'var(--warn)':'var(--danger)' }}>{liveMetrics.pauseCount}</div>
                  <div style={{ fontSize:9, color:'var(--text3)' }}>Long Pauses</div>
                </div>
                <div style={{ textAlign:'center' }}>
                  <div style={{ fontSize:14, fontWeight:700, color: liveMetrics.flags.length===0?'var(--success)':liveMetrics.flags.length<=2?'var(--warn)':'var(--danger)' }}>{liveMetrics.flags.length}</div>
                  <div style={{ fontSize:9, color:'var(--text3)' }}>AI Flags</div>
                </div>
              </div>
            </div>
          </div>

          {/* Key Strengths + Red Flags */}
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <div className="card" style={{ flex:1 }}>
              <div className="card-title">✅ Key Strengths</div>
              {strengths.map((s,i)=>(
                <div key={i} style={{ display:'flex', gap:10, padding:'9px 0', borderBottom:'1px solid var(--border2)' }}>
                  <div style={{ width:20, height:20, borderRadius:'50%', background:'rgba(34,211,165,0.15)', border:'1px solid var(--success)', fontSize:10, fontWeight:700, color:'var(--success)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>{i+1}</div>
                  <div style={{ fontSize:12, color:'var(--text2)', lineHeight:1.5 }}>{s}</div>
                </div>
              ))}
            </div>
            <div className="card" style={{ flex:1 }}>
              <div className="card-title">🚩 Red Flags</div>
              {redFlags.length === 0
                ? <div style={{ fontSize:12, color:'var(--success)', padding:'8px 0' }}>✓ No red flags detected during this session.</div>
                : redFlags.map((f,i)=>(
                  <div key={i} style={{ display:'flex', gap:10, padding:'8px 0', borderBottom:'1px solid var(--border2)' }}>
                    <span style={{ color:'var(--danger)', fontSize:12, flexShrink:0 }}>⚠</span>
                    <div style={{ fontSize:12, color:'var(--text2)', lineHeight:1.5 }}>{f}</div>
                  </div>
                ))
              }
            </div>
          </div>
        </div>

        {/* Per-Question Transcript */}
        <div className="card" style={{ marginBottom:16 }}>
          <div className="card-title">📝 Full Interview Transcript & Per-Question Analysis</div>
          {responses.map((r,i)=>{
            const q = questions[i]
            return (
              <div key={i} style={{ marginBottom:16, paddingBottom:16, borderBottom:'1px solid var(--border2)' }}>
                <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8 }}>
                  <span style={{ fontSize:10, fontWeight:700, padding:'3px 10px', borderRadius:5, background:q?.typeBg, color:q?.typeColor, border:`1px solid ${q?.typeColor}`, flexShrink:0 }}>{q?.typeLabel}</span>
                  <div style={{ fontSize:12, color:'var(--accent)', fontWeight:600, flex:1 }}>Q{i+1}: {r.q.slice(0,70)}…</div>
                  <div style={{ fontFamily:'var(--font-d)', fontSize:16, fontWeight:800, color:((r.techPts+r.commPts)/70>=0.8)?'var(--success)':((r.techPts+r.commPts)/70>=0.6)?'var(--warn)':'var(--danger)', flexShrink:0 }}>
                    {r.techPts + r.commPts} pts
                  </div>
                </div>
                <div style={{ fontSize:12, color:'var(--text2)', lineHeight:1.7, padding:'8px 14px', background:'var(--bg3)', borderRadius:8, borderLeft:'3px solid var(--border2)', marginBottom:8, fontStyle:r.transcript==='(no speech detected)'?'italic':'normal', opacity:r.transcript==='(no speech detected)'?0.5:1 }}>
                  {r.transcript}
                </div>
                <div style={{ display:'flex', gap:5, flexWrap:'wrap' }}>
                  {r.matched.map(kw=><span key={kw} style={{ fontSize:10, background:'rgba(34,211,165,0.1)', color:'var(--success)', border:'1px solid rgba(34,211,165,0.25)', borderRadius:4, padding:'2px 8px' }}>✓ {kw}</span>)}
                  {r.missing.map(kw=><span key={kw} style={{ fontSize:10, background:'rgba(247,95,79,0.08)', color:'var(--danger)', border:'1px solid rgba(247,95,79,0.2)', borderRadius:4, padding:'2px 8px' }}>✗ {kw}</span>)}
                </div>
              </div>
            )
          })}
          <div style={{ display:'flex', gap:10, marginTop:8 }}>
            <button className="btn-primary" style={{ flex:1, fontSize:12 }}>📧 Send Quality Report to Hiring Manager</button>
            <button style={{ background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:8, padding:'10px 18px', fontSize:12, color:'var(--text2)', cursor:'pointer' }}>🖨️ Export PDF</button>
          </div>
        </div>
      </div>
    )
  }

  // ══════════════════════════════════════════════════════
  //  STAGE: MEETING — Video Call Room
  // ══════════════════════════════════════════════════════
  return (
    <div>
      {/* ── Progress steps bar ──────────────────────────── */}
      <div style={{ display:'flex', gap:6, alignItems:'center', padding:'8px 16px', background:'var(--bg2)', border:'1px solid var(--border2)', borderBottom:'none', borderRadius:'12px 12px 0 0', flexWrap:'wrap' }}>
        {[
          { label:'Setup',      done: true },
          { label:'AI Intro',   done: phase !== 'ai-intro', active: phase === 'ai-intro' },
          { label:'Questions',  done: isDone,               active: !isDone && phase !== 'ai-intro' },
          { label:'Summary',    done: false,                active: isDone },
        ].map((step, i) => (
          <div key={step.label} style={{ display:'flex', alignItems:'center', gap:5 }}>
            <div style={{ display:'flex', alignItems:'center', gap:4 }}>
              <div style={{ width:18, height:18, borderRadius:'50%', fontSize:9, fontWeight:700, display:'flex', alignItems:'center', justifyContent:'center',
                background: step.done ? 'var(--success)' : step.active ? 'var(--accent)' : 'var(--bg3)',
                border: `1.5px solid ${step.done ? 'var(--success)' : step.active ? 'var(--accent)' : 'var(--border2)'}`,
                color: (step.done || step.active) ? '#fff' : 'var(--text3)' }}>
                {step.done ? '✓' : i + 1}
              </div>
              <span style={{ fontSize:11, color: step.done ? 'var(--success)' : step.active ? 'var(--accent)' : 'var(--text3)', fontWeight: (step.done || step.active) ? 700 : 400 }}>{step.label}</span>
            </div>
            {i < 3 && <span style={{ color:'var(--text3)', fontSize:12, marginLeft:2 }}>→</span>}
          </div>
        ))}
        <div style={{ flex:1 }} />
        <span style={{ fontSize:10, color:'var(--text3)' }}>Q{Math.min(qIdx+1,questions.length)}/{questions.length} &nbsp;·&nbsp; ⏱ {fmtTime(callTime)}</span>
      </div>

      {/* ── Header bar ─────────────────────────────────── */}
      <div style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 16px', background:'var(--bg2)', border:'1px solid var(--border2)', borderTop:'none' }}>
        <div style={{ display:'flex', alignItems:'center', gap:6 }}>
          <div style={{ width:8, height:8, borderRadius:'50%', background:'var(--danger)', animation:'pulse 1s infinite' }} />
          <span style={{ fontSize:11, color:'var(--danger)', fontWeight:700 }}>LIVE</span>
        </div>
        <div style={{ fontSize:13, fontWeight:700, flex:1 }}>Eva AI Screening — {activeCand?.name} · {jobTitle}</div>
        {currentQ && <span style={{ fontSize:10, padding:'3px 10px', borderRadius:5, background:currentQ.typeBg, color:currentQ.typeColor, border:`1px solid ${currentQ.typeColor}`, fontWeight:700 }}>{currentQ.typeLabel}</span>}
      </div>

      {/* ── Main 3-column layout ────────────────────────── */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 280px', background:'#080810', border:'1px solid var(--border2)', borderTop:'none', minHeight:320 }}>

        {/* AI AVATAR */}
        <div style={{ position:'relative', borderRight:'1px solid rgba(255,255,255,0.06)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', background:'linear-gradient(160deg,#0d1117,#11172a)', minHeight:320 }}>
          {aiSpeaking && (<>
            <div style={{ position:'absolute', width:130, height:130, borderRadius:'50%', border:'2px solid rgba(79,142,247,0.35)', animation:'speakRing 1.5s ease-out infinite' }} />
            <div style={{ position:'absolute', width:155, height:155, borderRadius:'50%', border:'2px solid rgba(79,142,247,0.18)', animation:'speakRing 1.5s ease-out 0.35s infinite' }} />
            <div style={{ position:'absolute', width:180, height:180, borderRadius:'50%', border:'1px solid rgba(79,142,247,0.09)', animation:'speakRing 1.5s ease-out 0.7s infinite' }} />
          </>)}
          <div style={{ width:90, height:90, borderRadius:'50%', background:'linear-gradient(135deg,var(--accent),#a855f7)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:32, zIndex:2, boxShadow:aiSpeaking?'0 0 30px rgba(79,142,247,0.6)':'0 4px 18px rgba(0,0,0,0.5)', transition:'box-shadow 0.3s' }}>🛡️</div>
          <div style={{ marginTop:12, textAlign:'center', zIndex:2 }}>
            <div style={{ fontSize:13, fontWeight:700, color:'#fff' }}>Eva AI</div>
            <div style={{ fontSize:10, color:'rgba(255,255,255,0.45)', marginTop:2 }}>
              {isAiTalking ? '🔊 Speaking…' : isWaiting ? '⏳ Waiting for answer' : isListening ? '👂 Listening…' : isEvaluating ? '⚙️ Analysing response' : isFeedback ? '🔊 Feedback' : isDone ? '✅ All questions done' : '…'}
            </div>
          </div>
          {aiSpeaking && (
            <div style={{ display:'flex', gap:3, marginTop:12, alignItems:'flex-end', height:20, zIndex:2 }}>
              {[4,7,11,8,5,10,7,4].map((h,i)=>(
                <div key={i} style={{ width:3, background:'var(--accent)', borderRadius:2, animation:`wave ${0.55+i*0.07}s ease-in-out ${i*0.05}s infinite alternate`, height:h+'px' }} />
              ))}
            </div>
          )}
          <div style={{ position:'absolute', bottom:10, left:12, fontSize:10, color:'rgba(255,255,255,0.35)' }}>US IT Gatekeeper · 15yr exp</div>
        </div>

        {/* CANDIDATE CAMERA */}
        <div style={{ position:'relative', background:'#050508', display:'flex', alignItems:'center', justifyContent:'center', minHeight:320, borderRight:'1px solid rgba(255,255,255,0.06)' }}>
          {cameraError ? (
            <div style={{ textAlign:'center', color:'rgba(255,255,255,0.4)' }}>
              <div style={{ fontSize:30, marginBottom:8 }}>📷</div>
              <div style={{ fontSize:11 }}>Camera unavailable</div>
            </div>
          ) : !camOn ? (
            <div style={{ textAlign:'center', color:'rgba(255,255,255,0.4)' }}>
              <div style={{ width:50, height:50, borderRadius:'50%', background:'rgba(255,255,255,0.08)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, margin:'0 auto 8px' }}>{activeCand?.initials}</div>
              <div style={{ fontSize:11 }}>Camera Off</div>
            </div>
          ) : (
            <video ref={videoRef} autoPlay muted playsInline style={{ width:'100%', height:'100%', objectFit:'cover', maxHeight:320, transform:'scaleX(-1)' }} />
          )}
          {/* Name tag */}
          <div style={{ position:'absolute', bottom:10, left:10, background:'rgba(0,0,0,0.65)', backdropFilter:'blur(5px)', borderRadius:6, padding:'4px 10px', display:'flex', alignItems:'center', gap:6 }}>
            {isListening && !muted && <div style={{ width:7, height:7, borderRadius:'50%', background:'#ef4444', animation:'pulse 0.7s infinite' }} />}
            <span style={{ fontSize:10, fontWeight:600, color:'#fff' }}>{activeCand?.name}</span>
            {muted && <span style={{ fontSize:9, color:'#f87171' }}>🔇</span>}
          </div>
          {/* REC badge */}
          {isListening && <div style={{ position:'absolute', top:10, right:10, background:'rgba(239,68,68,0.2)', border:'1px solid rgba(239,68,68,0.45)', borderRadius:5, padding:'3px 9px', display:'flex', alignItems:'center', gap:4 }}>
            <div style={{ width:6, height:6, borderRadius:'50%', background:'#ef4444', animation:'pulse 0.7s infinite' }} />
            <span style={{ fontSize:9, fontWeight:700, color:'#ef4444' }}>REC</span>
          </div>}
          {/* Live transcript overlay */}
          {(isListening || isEvaluating) && (transcript || interim) && (
            <div style={{ position:'absolute', bottom:40, left:6, right:6, background:'rgba(0,0,0,0.8)', backdropFilter:'blur(6px)', borderRadius:7, padding:'7px 10px', maxHeight:70, overflowY:'auto' }}>
              <div style={{ fontSize:9, color:'rgba(255,255,255,0.45)', marginBottom:3 }}>🎤 Live Transcript</div>
              <div style={{ fontSize:10, color:'#fff', lineHeight:1.5 }}>{transcript}<span style={{ color:'rgba(255,255,255,0.45)' }}>{interim}</span></div>
            </div>
          )}
        </div>

        {/* LIVE ANALYSIS PANEL */}
        <div style={{ background:'var(--bg2)', borderTop:'none', padding:'14px 14px', overflowY:'auto' }}>
          <div style={{ fontSize:11, fontWeight:700, color:'var(--text2)', marginBottom:10, display:'flex', alignItems:'center', gap:6 }}>
            📊 Live AI Analysis
            <div style={{ width:6, height:6, borderRadius:'50%', background:'var(--success)', animation:'pulse 1.5s infinite', marginLeft:'auto' }} />
          </div>

          <MiniMeter label="Eye Contact"   value={Math.round(liveMetrics.eyeContact)}  icon="👁"  />
          <MiniMeter label="Confidence"    value={Math.round(liveMetrics.confidence)}   icon="🗣"  />
          <MiniMeter label="Voice Clarity" value={Math.round(liveMetrics.voiceClarity)} icon="🔊" />

          <div style={{ margin:'10px 0 8px', fontSize:10, color:'var(--text3)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.5px' }}>Anti-Cheat</div>
          <div style={{ background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:7, padding:'8px 10px', marginBottom:10 }}>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
              <span style={{ fontSize:10, color:'var(--text3)' }}>⏱ Long Pauses</span>
              <span style={{ fontSize:11, fontWeight:700, color: liveMetrics.pauseCount===0?'var(--success)':liveMetrics.pauseCount<=2?'var(--warn)':'var(--danger)' }}>{liveMetrics.pauseCount}</span>
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
              <span style={{ fontSize:10, color:'var(--text3)' }}>🌍 Environment</span>
              <span style={{ fontSize:9, fontWeight:700, color: liveMetrics.envCheck.includes('✓')?'var(--success)':'var(--warn)' }}>{liveMetrics.envCheck}</span>
            </div>
            <div style={{ display:'flex', justifyContent:'space-between' }}>
              <span style={{ fontSize:10, color:'var(--text3)' }}>🚩 Flags</span>
              <span style={{ fontSize:11, fontWeight:700, color: liveMetrics.flags.length===0?'var(--success)':'var(--danger)' }}>{liveMetrics.flags.length}</span>
            </div>
          </div>

          {liveMetrics.flags.length > 0 && (
            <div style={{ marginBottom:10 }}>
              {liveMetrics.flags.map((f,i)=>(
                <div key={i} style={{ fontSize:9, color:'var(--danger)', background:'rgba(247,95,79,0.08)', border:'1px solid rgba(247,95,79,0.2)', borderRadius:5, padding:'5px 8px', marginBottom:5, lineHeight:1.4 }}>⚠ {f}</div>
              ))}
            </div>
          )}

          {/* Q Progress */}
          <div style={{ margin:'8px 0 6px', fontSize:10, color:'var(--text3)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.5px' }}>Q Progress</div>
          {questions.map((q,i)=>{
            const done   = i < responses.length
            const active = i === qIdx
            const r      = responses[i]
            return (
              <div key={i} style={{ display:'flex', alignItems:'center', gap:6, padding:'5px 0', borderBottom:'1px solid var(--border2)' }}>
                <div style={{ width:16, height:16, borderRadius:'50%', fontSize:8, fontWeight:700, flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center',
                  background: done?'rgba(34,211,165,0.12)':active?'rgba(79,142,247,0.12)':'var(--bg3)',
                  border:`1.5px solid ${done?'var(--success)':active?'var(--accent)':'var(--border2)'}`,
                  color: done?'var(--success)':active?'var(--accent)':'var(--text3)' }}>
                  {done?'✓':i+1}
                </div>
                <div style={{ flex:1, fontSize:9, color:'var(--text3)', lineHeight:1.3 }}>{q.typeLabel}</div>
                {r && <span style={{ fontSize:10, fontWeight:700, color:((r.techPts+r.commPts)/70>=0.75)?'var(--success)':((r.techPts+r.commPts)/70>=0.55)?'var(--warn)':'var(--danger)' }}>{r.techPts+r.commPts}</span>}
              </div>
            )
          })}

          {/* Running total */}
          {responses.length > 0 && (
            <div style={{ marginTop:10, textAlign:'center', padding:'8px', background:'var(--bg3)', borderRadius:7, border:'1px solid var(--border2)' }}>
              <div style={{ fontSize:10, color:'var(--text3)', marginBottom:2 }}>Running Total</div>
              <div style={{ fontFamily:'var(--font-d)', fontSize:20, fontWeight:800, color: avgScore>=55?'var(--success)':avgScore>=35?'var(--warn)':'var(--danger)' }}>{avgScore}</div>
            </div>
          )}
        </div>
      </div>

      {/* ── Controls + Question ────────────────────────── */}
      <div style={{ background:'var(--bg2)', border:'1px solid var(--border2)', borderTop:'none', padding:'14px 16px', borderRadius:'0 0 12px 12px' }}>
        {/* Question card */}
        {currentQ && !isDone && (
          <div style={{ marginBottom:12, padding:'11px 15px', background: currentQ.typeBg, borderRadius:9, border:`1px solid ${currentQ.typeColor}40` }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
              <span style={{ fontSize:10, fontWeight:700, color: currentQ.typeColor, textTransform:'uppercase', letterSpacing:'0.6px' }}>
                {isAiTalking ? '🔊 Eva is asking…' : isWaiting ? '❓' : isListening ? '🎤 Answering…' : isEvaluating ? '⚙️ Evaluating…' : isFeedback ? '✦ Feedback' : ''}
                &nbsp;{currentQ.typeLabel} — Q{qIdx+1}/{questions.length}
              </span>
            </div>
            <div style={{ fontSize:13, color:'var(--text)', fontWeight:500, lineHeight:1.6 }}>{currentQ.q}</div>
          </div>
        )}

        {/* Eval feedback card */}
        {(isFeedback || isDone) && evalResult && (
          <div style={{ marginBottom:12, padding:'11px 15px', background:'rgba(79,142,247,0.07)', borderRadius:9, border:'1px solid rgba(79,142,247,0.2)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:7 }}>
              <div style={{ fontSize:11, fontWeight:700, color:'var(--accent)' }}>✦ Eva's Evaluation — Q{qIdx+1}</div>
              <div style={{ display:'flex', gap:14 }}>
                <div style={{ textAlign:'center' }}>
                  <div style={{ fontFamily:'var(--font-d)', fontSize:16, fontWeight:800, color:'var(--accent)' }}>{evalResult.techPts}<span style={{ fontSize:11, color:'var(--text3)' }}>/40</span></div>
                  <div style={{ fontSize:9, color:'var(--text3)' }}>Technical</div>
                </div>
                <div style={{ textAlign:'center' }}>
                  <div style={{ fontFamily:'var(--font-d)', fontSize:16, fontWeight:800, color:'var(--accent2)' }}>{evalResult.commPts}<span style={{ fontSize:11, color:'var(--text3)' }}>/30</span></div>
                  <div style={{ fontSize:9, color:'var(--text3)' }}>Comm</div>
                </div>
              </div>
            </div>
            <div style={{ display:'flex', gap:5, flexWrap:'wrap', marginBottom:6 }}>
              {evalResult.matched.map(kw=><span key={kw} style={{ fontSize:10, background:'rgba(34,211,165,0.1)', color:'var(--success)', border:'1px solid rgba(34,211,165,0.25)', borderRadius:4, padding:'2px 8px', fontWeight:600 }}>✓ {kw}</span>)}
              {evalResult.missing.map(kw=><span key={kw} style={{ fontSize:10, background:'rgba(247,95,79,0.08)', color:'var(--danger)', border:'1px solid rgba(247,95,79,0.18)', borderRadius:4, padding:'2px 8px' }}>✗ {kw}</span>)}
            </div>
          </div>
        )}

        {/* Speech not supported */}
        {!speechSupport && (
          <div style={{ marginBottom:10, padding:'7px 12px', background:'rgba(247,149,79,0.1)', border:'1px solid rgba(247,149,79,0.3)', borderRadius:7, fontSize:11, color:'var(--warn)' }}>
            ⚠️ Speech recognition requires Chrome or Edge. You can type your answer below.
          </div>
        )}

        {/* Action buttons */}
        <div style={{ display:'flex', gap:10, alignItems:'center', flexWrap:'wrap' }}>
          {isWaiting && (
            <button onClick={()=>{ setTranscript(''); setInterim(''); startListening() }} className="btn-primary"
              style={{ fontSize:12, padding:'10px 22px', gap:8, display:'flex', alignItems:'center' }}>
              🎤 {speechSupport ? 'Speak My Answer' : 'Type Answer Below'}
            </button>
          )}
          {isListening && (
            <button onClick={handleDoneAnswering}
              style={{ fontSize:12, padding:'10px 22px', background:'var(--success)', color:'#fff', border:'none', borderRadius:9, cursor:'pointer', fontWeight:700, display:'flex', alignItems:'center', gap:8 }}>
              ✓ Done Answering
            </button>
          )}
          {isFeedback && qIdx < questions.length - 1 && (
            <button onClick={handleNextQuestion} className="btn-primary" style={{ fontSize:12, padding:'10px 22px' }}>
              Next Question →
            </button>
          )}
          {isDone && (
            <button onClick={handleEndAndReport} className="btn-primary"
              style={{ fontSize:12, padding:'10px 22px', background:'linear-gradient(135deg,var(--accent),#a855f7)', border:'none', display:'flex', alignItems:'center', gap:8 }}>
              📊 Generate Quality Report
            </button>
          )}
          <div style={{ flex:1 }} />
          <button onClick={toggleMute} style={{ width:36, height:36, borderRadius:'50%', border:'1px solid var(--border2)', background:muted?'rgba(247,95,79,0.15)':'var(--bg3)', color:muted?'var(--danger)':'var(--text3)', cursor:'pointer', fontSize:15, display:'flex', alignItems:'center', justifyContent:'center' }}>{muted?'🔇':'🎤'}</button>
          <button onClick={toggleCam}  style={{ width:36, height:36, borderRadius:'50%', border:'1px solid var(--border2)', background:!camOn?'rgba(247,95,79,0.15)':'var(--bg3)', color:!camOn?'var(--danger)':'var(--text3)', cursor:'pointer', fontSize:15, display:'flex', alignItems:'center', justifyContent:'center' }}>{camOn?'📹':'🚫'}</button>
          <button onClick={endCall}    style={{ padding:'8px 16px', borderRadius:8, border:'none', background:'var(--danger)', color:'#fff', cursor:'pointer', fontSize:12, fontWeight:700, display:'flex', alignItems:'center', gap:5 }}>📵 End Call</button>
        </div>

        {/* Text fallback */}
        {!speechSupport && isListening && (
          <div style={{ marginTop:10, display:'flex', gap:8 }}>
            <textarea value={transcript} onChange={e=>setTranscript(e.target.value)}
              placeholder="Type your answer here…"
              style={{ flex:1, background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:8, padding:'9px 12px', color:'var(--text)', fontSize:12, fontFamily:'var(--font)', resize:'none', outline:'none', height:72 }} />
          </div>
        )}

        {/* Question progress dots */}
        <div style={{ display:'flex', gap:5, marginTop:12, justifyContent:'center' }}>
          {questions.map((_,i)=>{
            const done = i < responses.length
            const active = i === qIdx
            return <div key={i} style={{ width:active?26:9, height:9, borderRadius:5, transition:'width 0.3s', background:done?'var(--success)':active?'var(--accent)':'var(--border2)' }} />
          })}
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  DASHBOARD TAB
// ─────────────────────────────────────────────────────────────────────────────
function Dashboard({ candidates }) {
  const scheduled  = candidates.filter(c=>c.status==='Scheduled').length
  const completed  = candidates.filter(c=>c.status==='Completed').length
  const selected   = candidates.filter(c=>c.outcome==='Selected').length
  const upcoming   = candidates.filter(c=>c.status==='Scheduled'||c.status==='Pending')
  const recentDone = candidates.filter(c=>c.status==='Completed')
  return (
    <div>
      <div className="stat-grid">
        <StatCard label="Total Candidates"     value={candidates.length} trend="This cycle"    color="blue" />
        <StatCard label="Interviews Scheduled" value={scheduled}         trend="↑ 2 this week" color="orange" />
        <StatCard label="Completed"            value={completed}         sub="Pending review"  color="green" />
        <StatCard label="Offers Extended"      value={selected}          sub="Awaiting sign"   color="purple" />
      </div>
      <div className="grid-2" style={{ marginBottom:14 }}>
        <div className="card">
          <div className="card-title">Upcoming Interviews</div>
          {upcoming.length===0 ? <div style={{ fontSize:12, color:'var(--text3)', padding:'12px 0' }}>No upcoming interviews.</div>
            : upcoming.map(c=>(
              <div key={c.id} style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 0', borderBottom:'1px solid var(--border2)' }}>
                <Avatar initials={c.initials} size={32} gradient="135deg, var(--accent2), var(--accent)" />
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:12, fontWeight:600 }}>{c.name}</div>
                  <div style={{ fontSize:11, color:'var(--text3)' }}>{c.role}</div>
                </div>
                <div style={{ textAlign:'right' }}>
                  {c.interviewDate ? <><div style={{ fontSize:11, fontWeight:600, color:'var(--accent)' }}>{c.interviewDate}</div><div style={{ fontSize:10, color:'var(--text3)' }}>{c.time} · {c.platform}</div></> : <span style={{ fontSize:11, color:'var(--text3)' }}>Not scheduled</span>}
                </div>
                <span className={`badge ${c.status==='Scheduled'?'blue':'orange'}`}>{c.status}</span>
              </div>
            ))}
        </div>
        <div className="card">
          <div className="card-title">Recently Completed</div>
          {recentDone.length===0 ? <div style={{ fontSize:12, color:'var(--text3)', padding:'12px 0' }}>No completed interviews.</div>
            : recentDone.map(c=>(
              <div key={c.id} style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 0', borderBottom:'1px solid var(--border2)' }}>
                <Avatar initials={c.initials} size={32} gradient="135deg, var(--accent), var(--accent3)" />
                <div style={{ flex:1 }}><div style={{ fontSize:12, fontWeight:600 }}>{c.name}</div><div style={{ fontSize:11, color:'var(--text3)' }}>{c.role} · {c.interviewDate}</div></div>
                <span className={`badge ${c.outcome==='Selected'?'green':c.outcome==='Rejected'?'red':c.outcome==='Waitlisted'?'orange':'blue'}`}>{c.outcome||'Pending'}</span>
              </div>
            ))}
          <div style={{ marginTop:14 }}>
            <AIInsight><strong>AI Summary:</strong> {selected} candidate{selected!==1?'s':''} selected. Avg score {Math.round(candidates.filter(c=>c.status==='Completed').reduce((a,c)=>a+c.score,0)/(completed||1))}/100. {candidates.filter(c=>c.status==='Completed'&&!c.emailSent).length} follow-up emails pending.</AIInsight>
          </div>
        </div>
      </div>
      <div className="card">
        <div className="card-title">Recent Activity</div>
        {[
          { time:'2h ago', icon:'🎯', text:'Priya Mehta selected for Product Manager. Offer letter triggered.' },
          { time:'5h ago', icon:'📧', text:'Interview invite sent to Ravi Kumar for Apr 12. Teams link shared.' },
          { time:'1d ago', icon:'🛡️', text:'AI Gatekeeper screening completed for Ananya Singh. No red flags.' },
          { time:'1d ago', icon:'📋', text:'Arjun Das interview completed. Outcome: Waitlisted. Follow-up queued.' },
          { time:'2d ago', icon:'🔗', text:"Zoom link generated for Vikram Nair. Invite pending candidate's schedule." },
        ].map((a,i)=>(
          <div key={i} style={{ display:'flex', gap:12, padding:'9px 0', borderBottom:'1px solid var(--border2)' }}>
            <span style={{ fontSize:15, flexShrink:0 }}>{a.icon}</span>
            <div style={{ flex:1, fontSize:12, color:'var(--text)', lineHeight:1.5 }}>{a.text}</div>
            <span style={{ fontSize:10, color:'var(--text3)', flexShrink:0, marginTop:2 }}>{a.time}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  SCHEDULE & LINKS TAB
// ─────────────────────────────────────────────────────────────────────────────
const INTERVIEW_TYPES = ['Technical','HR Round','Behavioral','System Design','Case Study','Culture Fit','Final Round']
const DURATIONS       = ['15 min','30 min','45 min','60 min','90 min','2 hours']

function buildInviteSubject(role) {
  return `Interview Invitation — ${role} at Eversoft`
}

function buildInviteBody({ name, role, date, time, platform, meetingLink, interviewer }) {
  return `Dear ${name},\n\n` +
    `We are pleased to invite you for an AI-screened interview for the ${role} position at Eversoft.\n\n` +
    `📅 Date: ${date}\n` +
    `⏰ Time: ${time}\n` +
    `💻 Platform: ${platform}\n` +
    `🔗 Join Link: ${meetingLink}\n\n` +
    `Please join 5 minutes early. Your interview will be conducted by ${interviewer || 'Eva AI'}.\n\n` +
    `Best regards,\nEversoft Talent Team`
}

function ScheduleLinks({ candidates, onUpdate, onToast, onSwitchTab }) {
  const [selectedCand, setSelectedCand] = useState(null)
  const [platform, setPlatform]         = useState('Microsoft Teams')
  const [date, setDate]                 = useState('')
  const [time, setTime]                 = useState('')
  const [generatedLink, setGeneratedLink] = useState('')
  const [showEmail, setShowEmail]       = useState(false)
  const [emailSending, setEmailSending] = useState(false)

  // ── Create Interview modal ──────────────────────────────────────────────────
  const blankForm = { name:'', email:'', phone:'', role:'', date:'', time:'',
    platform:'Microsoft Teams', interviewType:'Technical', interviewer:'', duration:'45 min', notes:'' }
  const [showCreate, setShowCreate]   = useState(false)
  const [createForm, setCreateForm]   = useState(blankForm)
  const [createSaving, setCreateSaving] = useState(false)

  function setField(k,v){ setCreateForm(p=>({...p,[k]:v})) }

  async function handleCreateInterview() {
  if (!createForm.name || !createForm.email || !createForm.role || !createForm.date || !createForm.time) return
  setCreateSaving(true)

  // ── If platform is AI Interview — send AI-specific email then redirect ──
  if (createForm.platform === AI_PLATFORM) {
    const initials = createForm.name.trim().split(/\s+/).map(w=>w[0]).join('').toUpperCase().slice(0,2)
    const newCand  = {
      id: Date.now(), name:createForm.name, initials, role:createForm.role,
      email:createForm.email, phone:createForm.phone||'—', score:0,
      status:'Scheduled', interviewDate:createForm.date, time:createForm.time,
      platform:AI_PLATFORM, link:null, outcome:null, emailSent:false,
      interviewType:createForm.interviewType, interviewer:createForm.interviewer,
      duration:createForm.duration, notes:createForm.notes,
    }

    // Build beautiful HTML email with CTA button. Encode email, name, and role for welcome screen pre-fill.
    const aiPortalUrl = `${window.location.origin}/recruit/interview?tab=ai-interviewer&candidateEmail=${encodeURIComponent(createForm.email)}&name=${encodeURIComponent(createForm.name)}&role=${encodeURIComponent(createForm.role)}`
    const aiSubject   = `Your AI interview is ready — click to start`
    const aiHtmlBody  = buildAIInviteHtml({
      toName:         createForm.name,
      role:           createForm.role,
      date:           createForm.date,
      time:           createForm.time,
      duration:       createForm.duration || '10–12 min',
      interviewer:    createForm.interviewer || '',
      hiringManager:  createForm.interviewer || 'Eversoft HR Team',
      portalUrl:      aiPortalUrl,
      notes:          createForm.notes || '',
    })

    try {
      const emailResult = await sendInterviewEmail({
        toName:      createForm.name,
        toEmail:     createForm.email,
        role:        createForm.role,
        date:        createForm.date,
        time:        createForm.time,
        platform:    'Eva AI Interview',
        meetingLink: aiPortalUrl,
        interviewer: createForm.interviewer || 'Eva AI',
        duration:    createForm.duration,
        notes:       createForm.notes,
        subject:     aiSubject,
        htmlBody:    aiHtmlBody,
      })
      newCand.emailSent = emailResult.ok
      if (emailResult.ok) {
        onToast('📧 AI interview invite sent to ' + createForm.email + '! Redirecting to AI Interviewer…')
      } else {
        onToast('🛡️ Interview created. ⚠️ Email failed: ' + emailResult.error)
      }
    } catch (emailErr) {
      console.error('[Email Send Error]', emailErr)
      onToast('🛡️ Interview created. ⚠️ Email error: ' + (emailErr?.message || String(emailErr)))
    }

    onUpdate(prev=>[newCand, ...prev])
    setShowCreate(false)
    setCreateForm(blankForm)
    setCreateSaving(false)
    onSwitchTab('AI Interviewer')
    return
  }

  const initials = createForm.name.trim().split(/\s+/).map(w=>w[0]).join('').toUpperCase().slice(0,2)
  const link     = genLink(createForm.platform, createForm.name)
  const newCand  = {
    name:createForm.name, initials, role:createForm.role,
    email:createForm.email, phone:createForm.phone||'—', score:0,
    status:'Scheduled', interviewDate:createForm.date, time:createForm.time,
    platform:createForm.platform, link, outcome:null, emailSent:false,
    interviewType:createForm.interviewType, interviewer:createForm.interviewer,
    duration:createForm.duration, notes:createForm.notes,
  }

  try {
    // Send email invite
    const inviteSubject = `Interview Invitation — ${createForm.role} at Eversoft`
    const inviteBody = `Dear ${createForm.name},\n\nWe are pleased to invite you for an AI-screened interview for the ${createForm.role} position at Eversoft.\n\n📅 Date: ${createForm.date}\n⏰ Time: ${createForm.time}\n💻 Platform: ${createForm.platform}\n🔗 Join Link: ${link}\n\nPlease join 5 minutes early. Your interview will be conducted by ${createForm.interviewer || 'HR Team'}.\n\nBest regards,\nEversoft Talent Team`


    const emailResult = await sendInterviewEmail({
      toName:      createForm.name,
      toEmail:     createForm.email,
      role:        createForm.role,
      date:        createForm.date,
      time:        createForm.time,
      platform:    createForm.platform,
      meetingLink: link,
      interviewer: createForm.interviewer || 'HR Team',
      duration:    createForm.duration,
      notes:       createForm.notes,
      subject:     inviteSubject,
      body:        inviteBody,
    })

    // Save to DB
    const savedInterview = await createInterview({ ...newCand, emailSent: emailResult.ok })
    onUpdate(prev=>[savedInterview, ...prev])
    setShowCreate(false)
    setCreateForm(blankForm)

    if (emailResult.ok) {
      onToast('✓ Interview created! Email invite sent to ' + createForm.email)
    } else {
      onToast('✓ Interview created in DB. ⚠️ Email failed: ' + emailResult.error)
    }
  } catch (error) {
    onToast('⚠️ Could not create interview: ' + (error?.message || 'Unknown error'))
  } finally {
    setCreateSaving(false)
  }
}

  function handleGenerate() {
    if (!selectedCand || !date || !time) return
    // ── If AI Interview platform, redirect to AI Interviewer tab ──
    if (platform === AI_PLATFORM) {
      onUpdate(prev => prev.map(c => c.id===selectedCand.id ? { ...c, platform:AI_PLATFORM, interviewDate:date, time, status:'Scheduled' } : c))
      onToast('🛡️ Redirecting to AI Interviewer for ' + selectedCand.name)
      onSwitchTab('AI Interviewer')
      return
    }
    const link = genLink(platform, selectedCand.name)
    setGeneratedLink(link)
    onUpdate(prev => prev.map(c => c.id===selectedCand.id ? { ...c, platform, interviewDate:date, time, link, status:'Scheduled' } : c))
    setSelectedCand(p => ({ ...p, platform, interviewDate:date, time, link, status:'Scheduled' }))
    onToast('✓ Meeting link generated!')
  }
  async function sendEmail() {
    setEmailSending(true)
    const inviteSubject = `Interview Invitation — ${selectedCand.role} at Eversoft`
    const inviteBody = `Dear ${selectedCand.name},\n\nWe are pleased to invite you for an AI-screened interview for the ${selectedCand.role} position at Eversoft.\n\n📅 Date: ${date}\n⏰ Time: ${time}\n💻 Platform: ${platform}\n🔗 Join Link: ${generatedLink}\n\nPlease join 5 minutes early. Your interview will be conducted by ${selectedCand.interviewer || 'Eva AI'}.\n\nBest regards,\nEversoft Talent Team`

    const result = await sendInterviewEmail({
      toName:      selectedCand.name,
      toEmail:     selectedCand.email,
      role:        selectedCand.role,
      date,
      time,
      platform,
      meetingLink: generatedLink,
      interviewer: selectedCand.interviewer || 'HR Team',
      duration:    selectedCand.duration    || '45 min',
      notes:       selectedCand.notes       || '',
      subject:     inviteSubject,
      body:        inviteBody,
    })
    setEmailSending(false)
    setShowEmail(false)
    onUpdate(p => p.map(c => c.id===selectedCand.id ? { ...c, emailSent:true } : c))
    if (result.ok) {
      onToast('📧 Interview invite sent to ' + selectedCand.email + '!')
    } else {
      onToast('⚠️ Email failed: ' + result.error)
    }
  }

  const emailBody = selectedCand && generatedLink
    ? `Subject: ${buildInviteSubject(selectedCand.role)}\n\n${buildInviteBody({
        name: selectedCand.name,
        role: selectedCand.role,
        date,
        time,
        platform,
        meetingLink: generatedLink,
        interviewer: selectedCand.interviewer,
      })}` : ''

  return (
    <div>
      {/* ── Section header with Create button ─────────────────────────────── */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
        <div>
          <div style={{ fontFamily:'var(--font-d)', fontSize:16, fontWeight:700 }}>Schedule & Links</div>
          <div style={{ fontSize:11, color:'var(--text3)', marginTop:2 }}>Manage interview schedules and meeting links</div>
        </div>
        <button onClick={()=>setShowCreate(true)} className="btn-primary" style={{ display:'flex', alignItems:'center', gap:7, fontSize:13, padding:'9px 18px' }}>
          <span style={{ fontSize:16, lineHeight:1 }}>+</span> Create Interview
        </button>
      </div>

      <div className="grid-2" style={{ marginBottom:14 }}>
        <div className="card">
          <div className="card-title">Schedule Interview & Generate Link</div>
          <div style={{ marginBottom:14 }}>
            <div style={{ fontSize:11, color:'var(--text3)', fontWeight:600, marginBottom:8 }}>Select Candidate</div>
            <div style={{ display:'flex', flexDirection:'column', gap:7 }}>
              {candidates.map(c=>(
                <div key={c.id} onClick={()=>{setSelectedCand(c);setGeneratedLink(c.link||'')}}
                  style={{ display:'flex', alignItems:'center', gap:10, padding:'9px 12px', borderRadius:8, cursor:'pointer',
                    background:selectedCand?.id===c.id?'rgba(79,142,247,0.12)':'var(--bg3)', border:`1px solid ${selectedCand?.id===c.id?'var(--accent)':'var(--border2)'}` }}>
                  <Avatar initials={c.initials} size={26} gradient="135deg, var(--accent2), var(--accent)" />
                  <div style={{ flex:1 }}><div style={{ fontSize:12, fontWeight:600 }}>{c.name}</div><div style={{ fontSize:10, color:'var(--text3)' }}>{c.email}</div></div>
                  {c.link && <span style={{ fontSize:10, color:'var(--success)', fontWeight:700 }}>✓ Ready</span>}
                </div>
              ))}
            </div>
          </div>
          {selectedCand && (<>
            <div style={{ display:'flex', gap:10, marginBottom:12 }}>
              <div style={{ flex:1 }}><div style={{ fontSize:11, color:'var(--text3)', fontWeight:600, marginBottom:5 }}>Date</div><input type="date" value={date} onChange={e=>setDate(e.target.value)} style={{ width:'100%', background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:8, padding:'8px 10px', color:'var(--text)', fontSize:12, outline:'none' }} /></div>
              <div style={{ flex:1 }}><div style={{ fontSize:11, color:'var(--text3)', fontWeight:600, marginBottom:5 }}>Time</div><input type="time" value={time} onChange={e=>setTime(e.target.value)} style={{ width:'100%', background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:8, padding:'8px 10px', color:'var(--text)', fontSize:12, outline:'none' }} /></div>
            </div>
            <div style={{ marginBottom:14 }}>
              <div style={{ fontSize:11, color:'var(--text3)', fontWeight:600, marginBottom:7 }}>Platform</div>
              <div style={{ display:'flex', gap:7, flexWrap:'wrap' }}>{PLATFORMS.map(p=>{
                const isAI = p === AI_PLATFORM
                const isSelected = platform === p
                return <button key={p} onClick={()=>setPlatform(p)} style={{ flex:'1 1 auto', padding:'7px 8px', borderRadius:7, cursor:'pointer', fontSize:11, fontWeight:700,
                  background: isSelected?(isAI?'rgba(168,85,247,0.2)':'rgba(79,142,247,0.15)'):'var(--bg3)',
                  border:`1px solid ${isSelected?(isAI?'#a855f7':'var(--accent)'):'var(--border2)'}`,
                  color: isSelected?(isAI?'#a855f7':'var(--accent)'):'var(--text3)' }}>{isAI?'🛡️ ':''}{p}</button>
              })}</div>
              {platform === AI_PLATFORM && <div style={{ marginTop:6, fontSize:10, color:'#a855f7', background:'rgba(168,85,247,0.08)', border:'1px solid rgba(168,85,247,0.25)', borderRadius:6, padding:'5px 10px' }}>🛡️ Eva AI will conduct the interview — candidate will be routed to the AI Interviewer tab.</div>}
            </div>
            <button onClick={handleGenerate} disabled={!date||!time} className="btn-primary" style={{ width:'100%', fontSize:12, opacity:(!date||!time)?0.5:1 }}>🔗 Generate Meeting Link</button>
          </>)}
        </div>
        <div className="card">
          <div className="card-title">Share Interview Link</div>
          {generatedLink && selectedCand ? (<>
            <div style={{ background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:8, padding:'11px 13px', marginBottom:13 }}>
              <div style={{ fontSize:10, color:'var(--text3)', fontWeight:600, marginBottom:5 }}>MEETING LINK</div>
              <div style={{ fontSize:11, color:'var(--accent)', wordBreak:'break-all', marginBottom:7 }}>{generatedLink}</div>
              <button onClick={()=>{navigator.clipboard?.writeText(generatedLink);onToast('🔗 Link copied!')}} style={{ background:'rgba(79,142,247,0.12)', color:'var(--accent)', border:'1px solid rgba(79,142,247,0.25)', borderRadius:6, padding:'4px 12px', fontSize:11, cursor:'pointer', fontWeight:600 }}>Copy</button>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:7 }}>
              <button onClick={()=>setShowEmail(true)} className="btn-primary" style={{ fontSize:12, padding:'10px', textAlign:'center' }}>📧 Send Interview Invite via Email</button>
              <button onClick={sendEmail} disabled={emailSending} style={{ background:'rgba(34,211,165,0.1)', color:'var(--success)', border:'1px solid rgba(34,211,165,0.25)', borderRadius:8, padding:'10px', fontSize:12, fontWeight:600, cursor:'pointer', opacity:emailSending?0.7:1 }}>{emailSending?'⟳ Sending…':'📤 Send Invite Now'}</button>
              <button onClick={()=>{navigator.clipboard?.writeText(emailBody);onToast('📋 Copied!')}} style={{ background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:8, padding:'10px', fontSize:12, color:'var(--text2)', cursor:'pointer' }}>📋 Copy Invite Text</button>
            </div>
            <div style={{ marginTop:13 }}><AIInsight><strong>Auto Follow-up:</strong> Reminder sent 24h and 1h before the interview.</AIInsight></div>
          </>) : (
            <div style={{ textAlign:'center', color:'var(--text3)', padding:'36px 0' }}>
              <div style={{ fontSize:26, marginBottom:10 }}>🔗</div>
              <div style={{ fontSize:13 }}>Select a candidate and generate a link to share here.</div>
            </div>
          )}
        </div>
      </div>
      <div className="card">
        <div className="card-title">All Interview Links</div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Candidate</th><th>Role</th><th>Date & Time</th><th>Platform</th><th>Link</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {candidates.map(c=>(
                <tr key={c.id}>
                  <td><div style={{ display:'flex', alignItems:'center', gap:7 }}><Avatar initials={c.initials} size={22} gradient="135deg, var(--accent2), var(--accent)" /><div><div style={{ fontSize:12, fontWeight:500 }}>{c.name}</div><div style={{ fontSize:10, color:'var(--text3)' }}>{c.email}</div></div></div></td>
                  <td style={{ fontSize:11, color:'var(--text3)' }}>{c.role}</td>
                  <td style={{ fontSize:11 }}>{c.interviewDate?<><strong>{c.interviewDate}</strong><br/><span style={{ color:'var(--text3)' }}>{c.time}</span></>:<span style={{ color:'var(--text3)' }}>—</span>}</td>
                  <td><span className="badge blue">{c.platform||'—'}</span></td>
                  <td>{c.link?<button onClick={()=>{navigator.clipboard?.writeText(c.link);onToast('🔗 Copied!')}} style={{ background:'rgba(79,142,247,0.1)', color:'var(--accent)', border:'none', borderRadius:5, padding:'3px 9px', fontSize:10, cursor:'pointer' }}>Copy</button>:<span style={{ fontSize:11, color:'var(--text3)' }}>Not generated</span>}</td>
                  <td><span className={`badge ${c.status==='Scheduled'?'blue':c.status==='Completed'?'green':'orange'}`}>{c.status}</span></td>
                  <td><button onClick={()=>{setSelectedCand(c);setGeneratedLink(c.link||'')}} style={{ background:'rgba(79,142,247,0.1)', color:'var(--accent)', border:'none', borderRadius:5, padding:'4px 9px', fontSize:11, cursor:'pointer' }}>Manage</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {/* ── Create Interview Modal ─────────────────────────────────────────── */}
      {showCreate && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.72)', zIndex:600, display:'flex', alignItems:'center', justifyContent:'center' }} onClick={e=>e.target===e.currentTarget&&setShowCreate(false)}>
          <div style={{ background:'var(--bg2)', border:'1px solid var(--border2)', borderRadius:18, width:640, maxWidth:'96vw', padding:28, maxHeight:'90vh', overflowY:'auto' }}>
            {/* Header */}
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
              <div>
                <div style={{ fontFamily:'var(--font-d)', fontSize:16, fontWeight:700 }}>📅 Create New Interview</div>
                <div style={{ fontSize:11, color:'var(--text3)', marginTop:3 }}>Fill in the details below — a meeting link will be auto-generated</div>
              </div>
              <button onClick={()=>setShowCreate(false)} style={{ background:'none', border:'none', color:'var(--text3)', cursor:'pointer', fontSize:22, lineHeight:1 }}>✕</button>
            </div>

            {/* Candidate Info */}
            <div style={{ fontSize:11, color:'var(--accent)', fontWeight:700, letterSpacing:1, marginBottom:10, textTransform:'uppercase' }}>Candidate Details</div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:14 }}>
              <div>
                <div style={{ fontSize:11, color:'var(--text3)', fontWeight:600, marginBottom:5 }}>Full Name <span style={{ color:'var(--danger)' }}>*</span></div>
                <input value={createForm.name} onChange={e=>setField('name',e.target.value)} placeholder="e.g. Ravi Kumar" style={{ width:'100%', background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:8, padding:'9px 11px', color:'var(--text)', fontSize:12, outline:'none', boxSizing:'border-box' }} />
              </div>
              <div>
                <div style={{ fontSize:11, color:'var(--text3)', fontWeight:600, marginBottom:5 }}>Email Address <span style={{ color:'var(--danger)' }}>*</span></div>
                <input value={createForm.email} onChange={e=>setField('email',e.target.value)} placeholder="e.g. ravi@email.com" type="email" style={{ width:'100%', background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:8, padding:'9px 11px', color:'var(--text)', fontSize:12, outline:'none', boxSizing:'border-box' }} />
              </div>
              <div>
                <div style={{ fontSize:11, color:'var(--text3)', fontWeight:600, marginBottom:5 }}>Phone / WhatsApp</div>
                <input value={createForm.phone} onChange={e=>setField('phone',e.target.value)} placeholder="e.g. +91 98765 43210" style={{ width:'100%', background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:8, padding:'9px 11px', color:'var(--text)', fontSize:12, outline:'none', boxSizing:'border-box' }} />
              </div>
              <div>
                <div style={{ fontSize:11, color:'var(--text3)', fontWeight:600, marginBottom:5 }}>Role / Position <span style={{ color:'var(--danger)' }}>*</span></div>
                <input value={createForm.role} onChange={e=>setField('role',e.target.value)} placeholder="e.g. Sr. Frontend Engineer" style={{ width:'100%', background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:8, padding:'9px 11px', color:'var(--text)', fontSize:12, outline:'none', boxSizing:'border-box' }} />
              </div>
            </div>

            {/* Schedule */}
            <div style={{ fontSize:11, color:'var(--accent)', fontWeight:700, letterSpacing:1, marginBottom:10, textTransform:'uppercase' }}>Schedule</div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:12, marginBottom:14 }}>
              <div>
                <div style={{ fontSize:11, color:'var(--text3)', fontWeight:600, marginBottom:5 }}>Date <span style={{ color:'var(--danger)' }}>*</span></div>
                <input type="date" value={createForm.date} onChange={e=>setField('date',e.target.value)} style={{ width:'100%', background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:8, padding:'9px 11px', color:'var(--text)', fontSize:12, outline:'none', boxSizing:'border-box' }} />
              </div>
              <div>
                <div style={{ fontSize:11, color:'var(--text3)', fontWeight:600, marginBottom:5 }}>Time <span style={{ color:'var(--danger)' }}>*</span></div>
                <input type="time" value={createForm.time} onChange={e=>setField('time',e.target.value)} style={{ width:'100%', background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:8, padding:'9px 11px', color:'var(--text)', fontSize:12, outline:'none', boxSizing:'border-box' }} />
              </div>
              <div>
                <div style={{ fontSize:11, color:'var(--text3)', fontWeight:600, marginBottom:5 }}>Duration</div>
                <select value={createForm.duration} onChange={e=>setField('duration',e.target.value)} style={{ width:'100%', background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:8, padding:'9px 11px', color:'var(--text)', fontSize:12, outline:'none', boxSizing:'border-box' }}>
                  {DURATIONS.map(d=><option key={d}>{d}</option>)}
                </select>
              </div>
            </div>

            {/* Platform */}
            <div style={{ marginBottom:14 }}>
              <div style={{ fontSize:11, color:'var(--text3)', fontWeight:600, marginBottom:7 }}>Platform</div>
              <div style={{ display:'flex', gap:7, flexWrap:'wrap' }}>
                {PLATFORMS.map(p=>{
                  const isAI = p === AI_PLATFORM
                  const isSelected = createForm.platform === p
                  return <button key={p} onClick={()=>setField('platform',p)} style={{ flex:'1 1 auto', padding:'8px 6px', borderRadius:7, cursor:'pointer', fontSize:11, fontWeight:700,
                    background: isSelected?(isAI?'rgba(168,85,247,0.2)':'rgba(79,142,247,0.15)'):'var(--bg3)',
                    border:`1px solid ${isSelected?(isAI?'#a855f7':'var(--accent)'):'var(--border2)'}`,
                    color: isSelected?(isAI?'#a855f7':'var(--accent)'):'var(--text3)' }}>{isAI?'🛡️ ':''}{p}</button>
                })}
              </div>
              {createForm.platform === AI_PLATFORM && <div style={{ marginTop:6, fontSize:10, color:'#a855f7', background:'rgba(168,85,247,0.08)', border:'1px solid rgba(168,85,247,0.25)', borderRadius:6, padding:'5px 10px' }}>🛡️ Eva AI will conduct this interview — clicking "Create Interview" will open the AI Interviewer tab.</div>}
            </div>

            {/* Interview Details */}
            <div style={{ fontSize:11, color:'var(--accent)', fontWeight:700, letterSpacing:1, marginBottom:10, textTransform:'uppercase' }}>Interview Details</div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:14 }}>
              <div>
                <div style={{ fontSize:11, color:'var(--text3)', fontWeight:600, marginBottom:5 }}>Interview Type</div>
                <select value={createForm.interviewType} onChange={e=>setField('interviewType',e.target.value)} style={{ width:'100%', background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:8, padding:'9px 11px', color:'var(--text)', fontSize:12, outline:'none', boxSizing:'border-box' }}>
                  {INTERVIEW_TYPES.map(t=><option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <div style={{ fontSize:11, color:'var(--text3)', fontWeight:600, marginBottom:5 }}>Interviewer Name</div>
                <input value={createForm.interviewer} onChange={e=>setField('interviewer',e.target.value)} placeholder="e.g. Ananya Sharma" style={{ width:'100%', background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:8, padding:'9px 11px', color:'var(--text)', fontSize:12, outline:'none', boxSizing:'border-box' }} />
              </div>
            </div>
            <div style={{ marginBottom:20 }}>
              <div style={{ fontSize:11, color:'var(--text3)', fontWeight:600, marginBottom:5 }}>Notes / Instructions for Candidate</div>
              <textarea value={createForm.notes} onChange={e=>setField('notes',e.target.value)} rows={3} placeholder="e.g. Please bring your portfolio. Interview will focus on React and system design..." style={{ width:'100%', background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:8, padding:'9px 11px', color:'var(--text)', fontSize:12, outline:'none', resize:'vertical', fontFamily:'var(--font)', boxSizing:'border-box' }} />
            </div>

            <AIInsight style={{ marginBottom:16 }}>✦ A unique meeting link will be auto-generated for the selected platform and an invite email can be sent immediately after creation.</AIInsight>

            {/* Required fields note */}
            <div style={{ fontSize:10, color:'var(--text3)', marginBottom:14 }}><span style={{ color:'var(--danger)' }}>*</span> Required fields</div>

            {/* Actions */}
            <div style={{ display:'flex', gap:10 }}>
              <button onClick={handleCreateInterview} disabled={createSaving||!createForm.name||!createForm.email||!createForm.role||!createForm.date||!createForm.time} className="btn-primary" style={{ flex:1, fontSize:13, padding:'11px', opacity:(createSaving||!createForm.name||!createForm.email||!createForm.role||!createForm.date||!createForm.time)?0.55:1 }}>
                {createSaving ? '⟳ Creating…' : '📅 Create Interview & Generate Link'}
              </button>
              <button onClick={()=>setShowCreate(false)} style={{ background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:8, padding:'11px 20px', fontSize:13, color:'var(--text2)', cursor:'pointer' }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {showEmail && selectedCand && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', zIndex:500, display:'flex', alignItems:'center', justifyContent:'center' }} onClick={e=>e.target===e.currentTarget&&setShowEmail(false)}>
          <div style={{ background:'var(--bg2)', border:'1px solid var(--border2)', borderRadius:16, width:600, maxWidth:'95vw', padding:26, maxHeight:'85vh', overflowY:'auto' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:18 }}><div style={{ fontFamily:'var(--font-d)', fontSize:15, fontWeight:700 }}>📧 Interview Invite Preview</div><button onClick={()=>setShowEmail(false)} style={{ background:'none', border:'none', color:'var(--text3)', cursor:'pointer', fontSize:20 }}>✕</button></div>
            <div style={{ marginBottom:10 }}><div style={{ fontSize:11, color:'var(--text3)', fontWeight:600, marginBottom:4 }}>TO</div><div style={{ fontSize:12, background:'var(--bg3)', padding:'8px 12px', borderRadius:8, border:'1px solid var(--border2)' }}>{selectedCand.email}</div></div>
            <pre style={{ fontSize:12, background:'var(--bg3)', padding:'13px', borderRadius:8, border:'1px solid var(--border2)', whiteSpace:'pre-wrap', fontFamily:'var(--font)', color:'var(--text)', lineHeight:1.8, marginBottom:16 }}>{emailBody}</pre>
            <div style={{ display:'flex', gap:10 }}><button onClick={sendEmail} disabled={emailSending} className="btn-primary" style={{ flex:1, fontSize:13, padding:'11px', opacity:emailSending?0.7:1 }}>{emailSending?'⟳ Sending…':'📧 Send Now'}</button><button onClick={()=>setShowEmail(false)} style={{ background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:8, padding:'11px 18px', fontSize:13, color:'var(--text2)', cursor:'pointer' }}>Cancel</button></div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  FOLLOW-UP EMAILS TAB
// ─────────────────────────────────────────────────────────────────────────────
function FollowUpEmails({ candidates, onUpdate, onToast }) {
  const [outcomes, setOutcomes]   = useState(()=>Object.fromEntries(candidates.map(c=>[c.id,c.outcome||''])))
  const [preview, setPreview]     = useState(null)
  const [previewOut, setPreviewOut] = useState(null)
  const [sending, setSending]     = useState({})
  const [sent, setSent]           = useState(()=>Object.fromEntries(candidates.map(c=>[c.id,!!c.emailSent])))

  function setOutcome(id,v){ setOutcomes(p=>({...p,[id]:v})); onUpdate(p=>p.map(c=>c.id===id?{...c,outcome:v}:c)) }
  function sendFollowUp(cand,outcome){
    setSending(p=>({...p,[cand.id]:true}))
    setTimeout(()=>{ setSending(p=>({...p,[cand.id]:false})); setSent(p=>({...p,[cand.id]:true})); onUpdate(p=>p.map(c=>c.id===cand.id?{...c,outcome,emailSent:true}:c)); onToast(`📧 Follow-up sent to ${cand.name}!`) },1400)
  }
  function sendAll(){ candidates.filter(c=>outcomes[c.id]&&!sent[c.id]).forEach((c,i)=>setTimeout(()=>sendFollowUp(c,outcomes[c.id]),i*600)) }
  const pendingCount = candidates.filter(c=>outcomes[c.id]&&!sent[c.id]).length
  const tpl = preview && previewOut ? EMAIL_TEMPLATES[previewOut]?.(preview.name,preview.role,'May 1, 2025') : null

  return (
    <div>
      <AIInsight style={{ marginBottom:14 }}><strong>✦ Auto Follow-up:</strong> Personalised emails generated by Eva AI — Selected, Waitlisted, or Rejected — with role-specific, empathetic messaging.</AIInsight>
      {pendingCount>0 && <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:12 }}><button onClick={sendAll} className="btn-primary" style={{ fontSize:12, padding:'8px 20px' }}>📧 Send All Pending ({pendingCount})</button></div>}
      <div className="card" style={{ marginBottom:14 }}>
        <div className="card-title">Candidate Follow-up Status</div>
        {candidates.map(c=>(
          <div key={c.id} style={{ display:'flex', alignItems:'center', gap:12, padding:'13px 0', borderBottom:'1px solid var(--border2)' }}>
            <Avatar initials={c.initials} size={34} gradient="135deg, var(--accent2), var(--accent)" />
            <div style={{ flex:1 }}><div style={{ fontSize:13, fontWeight:600 }}>{c.name}</div><div style={{ fontSize:11, color:'var(--text3)' }}>{c.role} · {c.email}</div></div>
            <div style={{ display:'flex', gap:5 }}>
              {['Selected','Waitlisted','Rejected'].map(o=>(
                <button key={o} onClick={()=>setOutcome(c.id,o)} style={{ padding:'5px 11px', borderRadius:6, cursor:'pointer', fontSize:11, fontWeight:600,
                  background:outcomes[c.id]===o?(o==='Selected'?'rgba(34,211,165,0.18)':o==='Rejected'?'rgba(247,95,79,0.18)':'rgba(247,149,79,0.18)'):'var(--bg3)',
                  border:`1px solid ${outcomes[c.id]===o?(o==='Selected'?'var(--success)':o==='Rejected'?'var(--danger)':'var(--warn)'):'var(--border2)'}`,
                  color:outcomes[c.id]===o?(o==='Selected'?'var(--success)':o==='Rejected'?'var(--danger)':'var(--warn)'):'var(--text3)' }}>
                  {o==='Selected'?'✓':o==='Rejected'?'✗':'⏸'} {o}
                </button>
              ))}
            </div>
            <div style={{ display:'flex', gap:7, alignItems:'center' }}>
              {outcomes[c.id] && <button onClick={()=>{setPreview(c);setPreviewOut(outcomes[c.id])}} style={{ background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:6, padding:'5px 11px', fontSize:11, color:'var(--text2)', cursor:'pointer' }}>👁 Preview</button>}
              {sent[c.id] ? <span style={{ fontSize:11, color:'var(--success)', fontWeight:700 }}>✓ Sent</span>
                : <button onClick={()=>outcomes[c.id]&&sendFollowUp(c,outcomes[c.id])} disabled={!outcomes[c.id]||sending[c.id]} className="btn-primary" style={{ fontSize:11, padding:'5px 13px', opacity:(!outcomes[c.id]||sending[c.id])?0.5:1 }}>{sending[c.id]?'⟳…':'📧 Send'}</button>}
            </div>
          </div>
        ))}
      </div>
      {preview && tpl && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', zIndex:500, display:'flex', alignItems:'center', justifyContent:'center' }} onClick={e=>e.target===e.currentTarget&&setPreview(null)}>
          <div style={{ background:'var(--bg2)', border:'1px solid var(--border2)', borderRadius:16, width:600, maxWidth:'95vw', padding:26, maxHeight:'85vh', overflowY:'auto' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:18 }}><div style={{ fontFamily:'var(--font-d)', fontSize:15, fontWeight:700 }}>📧 Email Preview — {previewOut}</div><button onClick={()=>setPreview(null)} style={{ background:'none', border:'none', color:'var(--text3)', cursor:'pointer', fontSize:20 }}>✕</button></div>
            <div style={{ marginBottom:8 }}><span style={{ fontSize:11, color:'var(--text3)', fontWeight:600 }}>TO: </span><span style={{ fontSize:12 }}>{preview.email}</span></div>
            <div style={{ marginBottom:14 }}><span style={{ fontSize:11, color:'var(--text3)', fontWeight:600 }}>SUBJECT: </span><span style={{ fontSize:12, fontWeight:600 }}>{tpl.subject}</span></div>
            <pre style={{ fontSize:12, background:'var(--bg3)', padding:'14px', borderRadius:8, border:'1px solid var(--border2)', whiteSpace:'pre-wrap', fontFamily:'var(--font)', color:'var(--text)', lineHeight:1.9, marginBottom:16 }}>{tpl.body}</pre>
            <div style={{ display:'flex', gap:10 }}><button onClick={()=>{sendFollowUp(preview,previewOut);setPreview(null)}} className="btn-primary" style={{ flex:1, fontSize:13, padding:'11px' }}>📧 Send This Email</button><button onClick={()=>setPreview(null)} style={{ background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:8, padding:'11px 18px', fontSize:13, color:'var(--text2)', cursor:'pointer' }}>Close</button></div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  MAIN PAGE
// ─────────────────────────────────────────────────────────────────────────────
const TABS = ['Dashboard','AI Interviewer','Schedule & Links','Follow-up Emails']

export default function FaceToFaceInterview() {
  const [searchParams] = useSearchParams()
  const [tab, setTab]               = useState(() => {
    // Auto-switch to AI Interviewer tab if candidate arrives via email link
    const tabParam = searchParams.get('tab')
    if (tabParam === 'ai-interviewer') return 'AI Interviewer'
    return 'Dashboard'
  })
  const [autoCandidateKey, setAutoCandidateKey] = useState(() => {
    return searchParams.get('candidateId') || searchParams.get('candidateEmail') || searchParams.get('email') || null
  })
  const [autoName] = useState(() => searchParams.get('name') || null)
  const [autoRole] = useState(() => searchParams.get('role') || null)
  const [candidates, setCandidates] = useState(CANDIDATES)
  const [toast, setToast]           = useState(null)

  useEffect(() => {
    let active = true

    const loadInterviews = async () => {
      try {
        const rows = await fetchInterviews()
        if (!active) return
        // Only replace if API returned real data
        if (Array.isArray(rows) && rows.length > 0) {
          setCandidates(rows)
        }
      } catch (_error) {
        if (!active) return
        // API unavailable — keep using the default CANDIDATES data silently
        // setCandidates stays as CANDIDATES (already set as initial state)
      }
    }

    loadInterviews()

    return () => {
      active = false
    }
  }, [])

  return (
    <div>
      <div className="stat-grid">
        <StatCard label="Total Interviews"  value={candidates.length}                                   trend="This cycle"    color="blue" />
        <StatCard label="Links Shared"      value={candidates.filter(c=>c.link).length}                 sub="of 5 candidates" color="green" />
        <StatCard label="Follow-ups Sent"   value={candidates.filter(c=>c.emailSent).length}            sub="Auto-generated"  color="orange" />
        <StatCard label="Offers Extended"   value={candidates.filter(c=>c.outcome==='Selected').length} sub="Awaiting sign"   color="purple" />
      </div>
      <div style={{ display:'flex', gap:4, marginBottom:16, background:'var(--bg2)', padding:4, borderRadius:10, border:'1px solid var(--border2)', width:'fit-content' }}>
        {TABS.map(t=>(
          <button key={t} onClick={()=>setTab(t)} style={{ padding:'7px 18px', borderRadius:7, border:'none', cursor:'pointer', fontSize:12, fontWeight:600, transition:'all 0.15s', background:tab===t?'var(--accent)':'transparent', color:tab===t?'#fff':'var(--text3)' }}>{t}</button>
        ))}
      </div>
      {tab==='Dashboard'        && <Dashboard    candidates={candidates} />}
      {tab==='AI Interviewer'   && <AIInterviewer candidates={candidates} autoCandidateKey={autoCandidateKey} autoName={autoName} autoRole={autoRole} />}
      {tab==='Schedule & Links' && <ScheduleLinks candidates={candidates} onUpdate={setCandidates} onToast={msg=>setToast(msg)} onSwitchTab={setTab} />}
      {tab==='Follow-up Emails' && <FollowUpEmails candidates={candidates} onUpdate={setCandidates} onToast={msg=>setToast(msg)} />}
      {toast && <Toast msg={toast} onDone={()=>setToast(null)} />}
      <style>{`
        @keyframes slideUp   { from{transform:translateY(20px);opacity:0} to{transform:translateY(0);opacity:1} }
        @keyframes pulse     { 0%,100%{opacity:1} 50%{opacity:0.3} }
        @keyframes speakRing { 0%{transform:scale(0.85);opacity:0.6} 100%{transform:scale(1.45);opacity:0} }
        @keyframes wave      { from{transform:scaleY(1)} to{transform:scaleY(2.4)} }
      `}</style>
    </div>
  )
}
