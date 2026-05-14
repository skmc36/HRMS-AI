import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })
dotenv.config()

const app = express()
const apiPort = Number(process.env.API_PORT || 4000)

// In-memory storage (replaces MySQL)
let jobsDb = []
let interviewsDb = []
let resumeScoresDb = []
let nextJobId = 1
let nextInterviewId = 1
let nextResumeId = 1

const seedJobs = [
  { title: 'Senior Software Engineer', dept: 'Engineering', location: 'Bengaluru / Remote', type: 'Full-time', salary: 'INR 30-45 LPA', applicants: 42, color: 'blue' },
  { title: 'Product Manager - Growth', dept: 'Product', location: 'Bengaluru', type: 'Full-time', salary: 'INR 28-38 LPA', applicants: 31, color: 'purple' },
  { title: 'Data Scientist', dept: 'Data & Analytics', location: 'Remote', type: 'Full-time', salary: 'INR 25-35 LPA', applicants: 58, color: 'green' },
  { title: 'Sales Account Executive', dept: 'Sales', location: 'Mumbai', type: 'Full-time', salary: 'INR 18-26 LPA + OTE', applicants: 24, color: 'orange' },
  { title: 'UX Designer', dept: 'Design', location: 'Bengaluru', type: 'Full-time', salary: 'INR 20-28 LPA', applicants: 19, color: 'blue' },
  { title: 'DevOps Engineer', dept: 'Engineering', location: 'Remote', type: 'Contract', salary: 'INR 8000-12000/hr', applicants: 15, color: 'purple' },
]

const seedInterviews = [
  {
    name: 'Ravi Kumar', initials: 'RK', role: 'Sr. Frontend Engineer', email: 'ravi.kumar@email.com', phone: '+91 98765 43210',
    score: 94, status: 'Scheduled', interviewDate: 'Apr 12, 2025', time: '10:00 AM', platform: 'Teams',
    link: 'https://teams.microsoft.com/l/meetup-join/eversoft-rk', outcome: null, emailSent: 0, interviewType: 'Technical', interviewer: 'Eva AI', duration: '45 min', notes: '',
  },
  {
    name: 'Ananya Singh', initials: 'AS', role: 'Data Scientist', email: 'ananya.singh@email.com', phone: '+91 87654 32109',
    score: 88, status: 'Pending', interviewDate: 'Apr 14, 2025', time: '11:30 AM', platform: 'Zoom',
    link: null, outcome: null, emailSent: 0, interviewType: 'Technical', interviewer: 'Eva AI', duration: '45 min', notes: '',
  },
  {
    name: 'Vikram Nair', initials: 'VN', role: 'DevOps Engineer', email: 'vikram.nair@email.com', phone: '+91 76543 21098',
    score: 82, status: 'Pending', interviewDate: null, time: null, platform: null,
    link: null, outcome: null, emailSent: 0, interviewType: 'Technical', interviewer: 'Eva AI', duration: '45 min', notes: '',
  },
  {
    name: 'Priya Mehta', initials: 'PM', role: 'Product Manager', email: 'priya.mehta@email.com', phone: '+91 65432 10987',
    score: 71, status: 'Completed', interviewDate: 'Apr 9, 2025', time: '2:00 PM', platform: 'Teams',
    link: 'https://teams.microsoft.com/l/meetup-join/eversoft-pm', outcome: 'Selected', emailSent: 0, interviewType: 'Technical', interviewer: 'Eva AI', duration: '45 min', notes: '',
  },
  {
    name: 'Arjun Das', initials: 'AD', role: 'Backend Engineer', email: 'arjun.das@email.com', phone: '+91 54321 09876',
    score: 79, status: 'Completed', interviewDate: 'Apr 10, 2025', time: '3:30 PM', platform: 'Zoom',
    link: 'https://teams.microsoft.com/l/meetup-join/eversoft-ad', outcome: 'Waitlisted', emailSent: 0, interviewType: 'Technical', interviewer: 'Eva AI', duration: '45 min', notes: '',
  },
]

function resolveColor(type) {
  const value = String(type || '').toLowerCase()
  if (value.includes('contract')) return 'purple'
  if (value.includes('intern')) return 'orange'
  if (value.includes('part')) return 'green'
  return 'blue'
}

function mapInterviewRow(row) {
  return {
    id: row.id,
    name: row.name,
    initials: row.initials,
    role: row.role,
    email: row.email,
    phone: row.phone,
    score: row.score,
    status: row.status,
    interviewDate: row.interviewDate,
    time: row.time,
    platform: row.platform,
    link: row.link,
    outcome: row.outcome,
    emailSent: Boolean(row.emailSent),
    interviewType: row.interviewType,
    interviewer: row.interviewer,
    duration: row.duration,
    notes: row.notes,
  }
}

function safeParseJsonArray(value) {
  if (!value) return []
  if (Array.isArray(value)) return value
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function mapResumeScoreRow(row) {
  return {
    id: row.id,
    name: row.name,
    initials: row.initials,
    role: row.role,
    score: Number(row.score) || 0,
    technical: Number(row.technical) || 0,
    experience: Number(row.experience) || 0,
    domain: Number(row.domain) || 0,
    gap: row.gap,
    skills: safeParseJsonArray(row.skills),
    missing: safeParseJsonArray(row.missing),
    formatted: Boolean(row.formatted),
    source: row.source || 'Upload',
    uploaded: Boolean(row.uploaded),
    fileName: row.fileName,
    resumeText: row.resumeText,
    jdText: row.jdText,
  }
}

// Initialize in-memory database with seed data
function initializeDatabase() {
  // Load seed jobs
  seedJobs.forEach((job) => {
    jobsDb.push({
      id: nextJobId++,
      ...job,
      description: '',
      openings: 1,
      remote: false,
    })
  })

  // Load seed interviews
  seedInterviews.forEach((interview) => {
    interviewsDb.push({
      id: nextInterviewId++,
      ...interview,
    })
  })
}

app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, mode: 'in-memory', jobs: jobsDb.length, interviews: interviewsDb.length, resumeScores: resumeScoresDb.length })
})

app.get('/api/jobs', (_req, res) => {
  const jobs = jobsDb.map((job) => ({
    ...job,
    remote: Boolean(job.remote),
  }))
  res.json(jobs)
})

app.post('/api/jobs', (req, res) => {
  const { title, dept, location = '', type = 'Full-time', salary = '', description = '', openings = 1, remote = false } = req.body || {}

  if (!title || !dept) {
    return res.status(400).json({ message: 'title and dept are required' })
  }

  const newJob = {
    id: nextJobId++,
    title,
    dept,
    location,
    type,
    salary,
    applicants: 0,
    color: resolveColor(type),
    description,
    openings: Number(openings) > 0 ? Number(openings) : 1,
    remote: Boolean(remote),
  }

  jobsDb.push(newJob)
  res.status(201).json(newJob)
})

app.get('/api/interviews', (_req, res) => {
  res.json(interviewsDb.map(mapInterviewRow))
})

app.post('/api/interviews', (req, res) => {
  const {
    name,
    initials,
    role,
    email,
    phone = '',
    score = 0,
    status = 'Scheduled',
    interviewDate,
    time,
    platform = 'Microsoft Teams',
    link = null,
    outcome = null,
    emailSent = false,
    interviewType = 'Technical',
    interviewer = '',
    duration = '45 min',
    notes = '',
  } = req.body || {}

  if (!name || !email || !role || !interviewDate || !time) {
    return res.status(400).json({ message: 'name, email, role, interviewDate and time are required' })
  }

  const newInterview = {
    id: nextInterviewId++,
    name,
    initials: initials || name.trim().split(/\s+/).map((part) => part[0]).join('').toUpperCase().slice(0, 2),
    role,
    email,
    phone,
    score: Number(score) || 0,
    status,
    interviewDate,
    time,
    platform,
    link,
    outcome,
    emailSent: Boolean(emailSent),
    interviewType,
    interviewer,
    duration,
    notes,
  }

  interviewsDb.push(newInterview)
  res.status(201).json(mapInterviewRow(newInterview))
})

app.get('/api/resume-scores', (_req, res) => {
  res.json(resumeScoresDb.map(mapResumeScoreRow))
})

app.post('/api/resume-scores', (req, res) => {
  const {
    name,
    initials,
    role = 'Software Professional',
    score = 0,
    technical = 0,
    experience = 0,
    domain = 0,
    gap = '',
    skills = [],
    missing = [],
    source = 'Upload',
    formatted = false,
    uploaded = true,
    fileName = null,
    resumeText = '',
    jdText = '',
  } = req.body || {}

  if (!name) {
    return res.status(400).json({ message: 'name is required' })
  }

  const newScore = {
    id: nextResumeId++,
    name,
    initials: initials || name.trim().split(/\s+/).map((part) => part[0]).join('').toUpperCase().slice(0, 2),
    role,
    score: Number(score) || 0,
    technical: Number(technical) || 0,
    experience: Number(experience) || 0,
    domain: Number(domain) || 0,
    gap,
    skills: Array.isArray(skills) ? skills : [],
    missing: Array.isArray(missing) ? missing : [],
    formatted: Boolean(formatted),
    source,
    uploaded: Boolean(uploaded),
    fileName,
    resumeText,
    jdText,
  }

  resumeScoresDb.push(newScore)
  res.status(201).json(mapResumeScoreRow(newScore))
})

// Start the server
initializeDatabase()
app.listen(apiPort, () => {
  console.log(`✓ HRMS API running on http://localhost:${apiPort}`)
  console.log(`✓ Using in-memory storage (no database required)`)
  console.log(`✓ Loaded ${jobsDb.length} jobs and ${interviewsDb.length} interviews`)
})
