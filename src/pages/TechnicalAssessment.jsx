import { useState, useRef, useEffect, useCallback } from 'react'
import { StatCard, AIInsight, ProgressBar, Avatar } from '../components/ui'

// ── Mock data ─────────────────────────────────────────────────────────────────
const PRESCREENING_CHAT = [
  { role: 'ai',   text: 'Hi Ravi! I\'m Eva, your AI pre-screener from Eversoft. I\'ll ask a few quick questions — this takes about 3 minutes. Ready?' },
  { role: 'user', text: 'Yes, ready!' },
  { role: 'ai',   text: 'Great. First — do you currently hold a valid work authorisation for India? (Visa / citizenship / OCI)' },
  { role: 'user', text: 'Yes, Indian citizen.' },
  { role: 'ai',   text: 'Perfect. Are you open to Bangalore Hybrid (2 days in-office)? Your profile listed "Remote preferred."' },
  { role: 'user', text: 'Yes, Bangalore hybrid is fine.' },
  { role: 'ai',   text: 'What\'s your current CTC and expected CTC? (You can share a range if preferred)' },
  { role: 'user', text: 'Current 28L, expecting 38–42L.' },
  { role: 'ai',   text: 'Noted. Last one — what\'s your earliest join date if selected?' },
  { role: 'user', text: 'Notice period is 45 days, so around June 1st.' },
  { role: 'ai',   text: '✓ All checks passed. No dealbreakers detected. Forwarding your profile to the hiring team. You\'ll hear back within 2 business days. Thanks, Ravi!' },
]

const CHALLENGES = [
  {
    id: 1, title: 'Async Rate Limiter', difficulty: 'Hard',
    role: 'Sr. Frontend Engineer', timeLimit: '45 min',
    description: `Implement a rate limiter function in JavaScript that:
• Limits a given async function to N calls per window (e.g. 5 req / 10s)
• Queues excess calls and resolves them as capacity opens
• Returns a wrapped function with the same signature as the original
• Must handle concurrent calls correctly

Example:
  const limited = rateLimiter(fetchData, { maxCalls: 3, windowMs: 1000 })`,
    starterCode: `/**
 * @param {Function} fn  - The async function to rate-limit
 * @param {object}   opts - { maxCalls: number, windowMs: number }
 * @returns {Function} wrapped function with identical signature
 */
function rateLimiter(fn, opts) {
  // Your implementation here

}

module.exports = { rateLimiter }`,
  },
  {
    id: 2, title: 'Flatten Nested Object', difficulty: 'Medium',
    role: 'Full-Stack Engineer', timeLimit: '30 min',
    description: `Write a function flattenObject(obj, delimiter) that:
• Flattens a nested JS object to a single level
• Uses the given delimiter to join key paths
• Handles arrays by using index as key segment
• Input: { a: { b: { c: 1 } }, d: [2, 3] }
  Output (delimiter "."): { "a.b.c": 1, "d.0": 2, "d.1": 3 }`,
    starterCode: `function flattenObject(obj, delimiter = '.') {
  // Your implementation here

}

module.exports = { flattenObject }`,
  },
]

// Role-specific interview questions
const INTERVIEW_QUESTIONS = {
  'Sr. Frontend':   [
    'Walk me through how you optimised a significant performance bottleneck in a React application. What metrics did you target and how did you measure success?',
    'How do you design state management for a large-scale SPA with complex async data flows and multiple teams contributing?',
    'Explain the browser event loop in depth and describe how it has influenced architectural decisions you have made.',
    'What is your approach to micro-frontend architecture and when would — or would not — you recommend it?',
  ],
  'Data Scientist': [
    'Describe a machine learning project where you faced significant data quality issues. How did you identify and resolve them?',
    'How do you approach model selection and validation when solving a new business problem with limited labelled data?',
    'Walk me through how you would design an end-to-end ML pipeline ready for production, including monitoring.',
    'Tell me about a time your model performed well in testing but poorly in production. What caused it and how did you fix it?',
  ],
  'DevOps':         [
    'Walk me through how you handled a critical production outage. What was your incident response process?',
    'How do you design a CI/CD pipeline for a microservices architecture with 20+ independent services?',
    'Explain your approach to Kubernetes resource management, autoscaling, and cost optimisation.',
    'How do you implement zero-downtime deployments in a high-traffic system and what rollback strategy do you use?',
  ],
  'Product Mgr':    [
    'Describe a product decision where quantitative data and qualitative user feedback pointed in opposite directions. What did you decide?',
    'How do you prioritise a backlog when you have competing requests from multiple high-priority stakeholders?',
    'Walk me through how you would define and instrument success metrics for a brand new product feature.',
    'Tell me about a time you had to say no to a senior stakeholder\'s feature request. How did you handle it?',
  ],
}

const INITIAL_CANDIDATES = [
  { name: 'Ravi Kumar',   initials: 'RK', role: 'Sr. Frontend',   status: 'Completed', commScore: 91, faceMatch: true,  proxy: false, duration: '14:22' },
  { name: 'Ananya Singh', initials: 'AS', role: 'Data Scientist', status: 'Pending',   commScore: null, faceMatch: null, proxy: false, duration: null },
  { name: 'Vikram Nair',  initials: 'VN', role: 'DevOps',         status: 'Pending',   commScore: null, faceMatch: null, proxy: false, duration: null },
  { name: 'Priya Mehta',  initials: 'PM', role: 'Product Mgr',    status: 'Flagged',   commScore: 62,  faceMatch: false, proxy: true,  duration: '11:30' },
]

const SLOTS = [
  { date: 'Tue Apr 8',  time: '10:00 AM', selected: false },
  { date: 'Tue Apr 8',  time: '2:00 PM',  selected: true  },
  { date: 'Wed Apr 9',  time: '11:00 AM', selected: false },
  { date: 'Thu Apr 10', time: '3:00 PM',  selected: false },
  { date: 'Fri Apr 11', time: '9:30 AM',  selected: false },
]

const TABS = ['Pre-Screening', 'Coding Challenge', 'Video Interview', 'Scheduling']

// ── Helpers ───────────────────────────────────────────────────────────────────
function fmtTime(s) {
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

// ── AI Video Interview Component ──────────────────────────────────────────────
// Stages: list → lobby → camera → interview → analysing → results
function VideoInterview() {
  const [candidates, setCandidates] = useState(INITIAL_CANDIDATES)
  const [stage, setStage]           = useState('list')
  const [activeCand, setActiveCand] = useState(null)
  const [qIdx, setQIdx]             = useState(0)
  const [recording, setRecording]   = useState(false)
  const [timer, setTimer]           = useState(90)
  const [elapsed, setElapsed]       = useState(0)
  const [cameraErr, setCameraErr]   = useState('')
  const [recordings, setRecordings] = useState([])  // { qIdx, url, secs }
  const [analysisResult, setAnalysisResult] = useState(null)
  const [analysingStep, setAnalysingStep]   = useState(0)

  const videoRef   = useRef(null)
  const streamRef  = useRef(null)
  const recRef     = useRef(null)
  const chunksRef  = useRef([])
  const timerRef   = useRef(null)
  const elapsedRef = useRef(null)

  const questions = activeCand ? (INTERVIEW_QUESTIONS[activeCand.role] || INTERVIEW_QUESTIONS['Sr. Frontend']) : []

  // ── Camera helpers ─────────────────────────────────────────────────────────
  const startCamera = useCallback(async () => {
    setCameraErr('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play().catch(() => {})
      }
      setStage('interview')
    } catch {
      setCameraErr('Camera or microphone access was denied. Please allow access in your browser and try again.')
    }
  }, [])

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach(t => t.stop())
    streamRef.current = null
    clearInterval(timerRef.current)
    clearInterval(elapsedRef.current)
  }, [])

  // Attach stream to video element when entering interview stage
  useEffect(() => {
    if (stage === 'interview' && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current
      videoRef.current.play().catch(() => {})
    }
  }, [stage, qIdx])

  // Cleanup on unmount
  useEffect(() => () => stopCamera(), [stopCamera])

  // ── Recording helpers ──────────────────────────────────────────────────────
  function startRecording() {
    if (!streamRef.current) return
    chunksRef.current = []
    const rec = new MediaRecorder(streamRef.current, { mimeType: 'video/webm;codecs=vp8,opus' })
    rec.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data) }
    rec.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' })
      const url  = URL.createObjectURL(blob)
      const secs = 90 - timer
      setRecordings(prev => {
        const next = prev.filter(r => r.qIdx !== qIdx)
        return [...next, { qIdx, url, secs }]
      })
    }
    rec.start()
    recRef.current = rec
    setRecording(true)
    setTimer(90)
    // Countdown
    timerRef.current = setInterval(() => {
      setTimer(t => {
        if (t <= 1) { stopRecording(); return 90 }
        return t - 1
      })
    }, 1000)
    // Elapsed
    setElapsed(0)
    elapsedRef.current = setInterval(() => setElapsed(e => e + 1), 1000)
  }

  function stopRecording() {
    clearInterval(timerRef.current)
    clearInterval(elapsedRef.current)
    if (recRef.current?.state !== 'inactive') recRef.current?.stop()
    setRecording(false)
  }

  function nextQuestion() {
    if (qIdx < questions.length - 1) {
      setQIdx(q => q + 1)
      setTimer(90)
      setElapsed(0)
    } else {
      runAnalysis()
    }
  }

  // ── AI analysis simulation ─────────────────────────────────────────────────
  function runAnalysis() {
    stopCamera()
    setStage('analysing')
    setAnalysingStep(0)
    const steps = [
      'Transcribing audio responses…',
      'Analysing communication clarity…',
      'Running facial recognition check…',
      'Scoring technical depth…',
      'Detecting proxy / anti-fraud signals…',
      'Generating final report…',
    ]
    let i = 0
    const iv = setInterval(() => {
      i++
      setAnalysingStep(i)
      if (i >= steps.length) {
        clearInterval(iv)
        const commScore  = Math.round(72 + Math.random() * 24)
        const clarity    = Math.round(68 + Math.random() * 28)
        const confidence = Math.round(65 + Math.random() * 30)
        const techDepth  = Math.round(70 + Math.random() * 25)
        const eyeContact = Math.round(75 + Math.random() * 20)
        const faceMatch  = Math.random() > 0.15
        const proxy      = !faceMatch && Math.random() > 0.4
        const totalSecs  = recordings.reduce((a, r) => a + r.secs, 0)
        const result = { commScore, clarity, confidence, techDepth, eyeContact, faceMatch, proxy, totalSecs, steps }
        setAnalysisResult(result)
        setCandidates(prev => prev.map(c =>
          c.name === activeCand.name
            ? { ...c, status: proxy ? 'Flagged' : 'Completed', commScore, faceMatch, proxy, duration: fmtTime(totalSecs) }
            : c
        ))
        setStage('results')
      }
    }, 700)
  }

  function exitInterview() {
    stopCamera()
    setStage('list')
    setActiveCand(null)
    setQIdx(0)
    setRecordings([])
    setAnalysisResult(null)
    setTimer(90)
    setElapsed(0)
    setCameraErr('')
  }

  function launchInterview(cand) {
    setActiveCand(cand)
    setQIdx(0)
    setRecordings([])
    setAnalysisResult(null)
    setCameraErr('')
    setStage('lobby')
  }

  // ── STAGE: list ────────────────────────────────────────────────────────────
  if (stage === 'list') {
    const verified = candidates.filter(c => c.status === 'Completed' && c.faceMatch).length
    const flagged  = candidates.filter(c => c.status === 'Flagged' || c.proxy).length
    const pending  = candidates.filter(c => c.status === 'Pending').length

    return (
      <div>
        <div className="grid-2" style={{ marginBottom: 14 }}>
          <div className="card">
            <div className="card-title">AI-Generated Interview Questions</div>
            {[
              'Walk me through a significant performance optimisation you led.',
              'How do you approach state management in a large-scale React application?',
              'Explain the browser event loop and its architectural implications.',
              'Describe your strategy for code-splitting a React app with 50+ routes.',
            ].map((q, i) => (
              <div key={i} style={{ padding: '10px 0', borderBottom: '1px solid var(--border2)', fontSize: 12, color: 'var(--text2)', lineHeight: 1.6 }}>
                <span style={{ color: 'var(--accent)', fontWeight: 700, marginRight: 8 }}>Q{i + 1}.</span>{q}
              </div>
            ))}
          </div>
          <div className="card">
            <div className="card-title">Proxy Detection & Facial Recognition</div>
            <AIInsight style={{ marginBottom: 14 }}>
              <strong>AI Facial Recognition:</strong> Identity verified for {verified} of {candidates.length} candidates.
              {flagged > 0 && ` ${candidates.find(c => c.proxy)?.name || 'A candidate'} flagged — face mismatch detected.`}
            </AIInsight>
            <div style={{ display: 'flex', gap: 10 }}>
              {[['Verified', verified, 'var(--success)'], ['Flagged', flagged, 'var(--danger)'], ['Pending', pending, 'var(--text3)']].map(([l, v, c]) => (
                <div key={l} style={{ flex: 1, background: 'var(--bg3)', borderRadius: 8, padding: '12px', border: '1px solid var(--border2)', textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-d)', fontSize: 26, fontWeight: 800, color: c }}>{v}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-title">Candidate Video Results</div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Candidate</th><th>Role</th><th>Status</th><th>Duration</th><th>Communication Score</th><th>Face Match</th><th>Proxy Risk</th><th></th></tr>
              </thead>
              <tbody>
                {candidates.map(c => (
                  <tr key={c.name}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Avatar initials={c.initials} size={26} gradient="135deg, var(--accent2), var(--accent)" />
                        <span style={{ fontSize: 12, fontWeight: 500 }}>{c.name}</span>
                      </div>
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--text3)' }}>{c.role}</td>
                    <td>
                      <span className={`badge ${c.status === 'Completed' ? 'green' : c.status === 'Flagged' ? 'red' : 'orange'}`}>{c.status}</span>
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--text3)' }}>{c.duration || '—'}</td>
                    <td>
                      {c.commScore != null
                        ? <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <div style={{ width: 60, height: 4, background: 'var(--border2)', borderRadius: 2 }}>
                              <div style={{ width: `${c.commScore}%`, height: '100%', background: c.commScore >= 80 ? 'var(--success)' : 'var(--warn)', borderRadius: 2 }} />
                            </div>
                            <span style={{ fontSize: 12, fontWeight: 600, color: c.commScore >= 80 ? 'var(--success)' : 'var(--warn)' }}>{c.commScore}</span>
                          </div>
                        : <span style={{ fontSize: 11, color: 'var(--text3)' }}>—</span>
                      }
                    </td>
                    <td style={{ fontSize: 12, fontWeight: 600, color: c.faceMatch == null ? 'var(--text3)' : c.faceMatch ? 'var(--success)' : 'var(--danger)' }}>
                      {c.faceMatch == null ? '—' : c.faceMatch ? '✓ Verified' : '✗ Mismatch'}
                    </td>
                    <td>
                      {c.proxy
                        ? <span className="badge red">High Risk</span>
                        : c.status === 'Pending' ? <span style={{ fontSize: 11, color: 'var(--text3)' }}>—</span>
                        : <span className="badge green">Clean</span>
                      }
                    </td>
                    <td>
                      {c.status === 'Pending'
                        ? <button
                            onClick={() => launchInterview(c)}
                            className="btn-primary"
                            style={{ fontSize: 11, padding: '5px 12px' }}>
                            ▶ Start Interview
                          </button>
                        : <button style={{ background: 'rgba(79,142,247,0.1)', color: 'var(--accent)', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 11, cursor: 'pointer' }}>
                            Review
                          </button>
                      }
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    )
  }

  // ── STAGE: lobby ───────────────────────────────────────────────────────────
  if (stage === 'lobby') {
    return (
      <div style={{ maxWidth: 700, margin: '0 auto' }}>
        <div className="card" style={{ textAlign: 'center', padding: '36px 40px' }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>🎥</div>
          <h2 style={{ fontFamily: 'var(--font-d)', fontSize: 22, marginBottom: 6 }}>AI Video Interview</h2>
          <div style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 24 }}>
            Candidate: <strong style={{ color: 'var(--text)' }}>{activeCand.name}</strong> — {activeCand.role}
          </div>

          <div className="card" style={{ background: 'var(--bg3)', textAlign: 'left', marginBottom: 24 }}>
            <div className="card-title">Interview Format</div>
            {[
              [`${questions.length} role-specific questions`, 'Generated from the job description'],
              ['90 seconds per answer', 'Timer starts when you click Record'],
              ['AI communication analysis', 'Clarity, confidence, and technical depth scored'],
              ['Facial recognition active', 'Identity verified throughout the session'],
            ].map(([title, desc]) => (
              <div key={title} style={{ display: 'flex', gap: 12, padding: '9px 0', borderBottom: '1px solid var(--border2)' }}>
                <span style={{ color: 'var(--success)', fontSize: 13, flexShrink: 0 }}>✓</span>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>{title}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 24 }}>
            We will request access to your <strong style={{ color: 'var(--text)' }}>camera and microphone</strong>. Please allow access when prompted.
          </div>

          {cameraErr && (
            <div style={{ marginBottom: 16, padding: '10px 14px', background: 'rgba(247,95,79,0.1)', border: '1px solid rgba(247,95,79,0.2)', borderRadius: 8, fontSize: 12, color: 'var(--danger)' }}>
              ⚠ {cameraErr}
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            <button onClick={exitInterview} style={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, padding: '10px 22px', fontSize: 13, color: 'var(--text2)', cursor: 'pointer' }}>
              Cancel
            </button>
            <button onClick={startCamera} className="btn-primary" style={{ fontSize: 13, padding: '10px 28px' }}>
              Enable Camera & Begin →
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ── STAGE: interview ───────────────────────────────────────────────────────
  if (stage === 'interview') {
    const answered = recordings.filter(r => r.qIdx < qIdx).length
    const currentRecording = recordings.find(r => r.qIdx === qIdx)
    const timerColor = timer <= 15 ? 'var(--danger)' : timer <= 30 ? 'var(--warn)' : 'var(--success)'

    return (
      <div>
        {/* Progress bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
          <div style={{ fontSize: 12, color: 'var(--text3)', flexShrink: 0 }}>
            Question {qIdx + 1} of {questions.length}
          </div>
          <div style={{ flex: 1, height: 4, background: 'var(--border2)', borderRadius: 2 }}>
            <div style={{ width: `${((qIdx + (currentRecording ? 1 : 0)) / questions.length) * 100}%`, height: '100%', background: 'var(--accent)', borderRadius: 2, transition: 'width 0.3s' }} />
          </div>
          <div style={{ fontSize: 12, color: 'var(--text3)', flexShrink: 0 }}>{activeCand.name}</div>
        </div>

        <div className="grid-2">
          {/* Left — camera feed */}
          <div className="card" style={{ padding: 0, overflow: 'hidden', position: 'relative' }}>
            <video
              ref={videoRef}
              muted
              playsInline
              style={{ width: '100%', display: 'block', background: '#000', minHeight: 280, objectFit: 'cover' }}
            />

            {/* Recording indicator */}
            {recording && (
              <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', alignItems: 'center', gap: 7,
                background: 'rgba(0,0,0,0.7)', borderRadius: 20, padding: '5px 12px' }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--danger)',
                  animation: 'pulse 1s infinite' }} />
                <span style={{ fontSize: 11, color: '#fff', fontWeight: 700 }}>REC {fmtTime(elapsed)}</span>
              </div>
            )}

            {/* Timer */}
            {recording && (
              <div style={{ position: 'absolute', top: 12, right: 12,
                background: 'rgba(0,0,0,0.7)', borderRadius: 8, padding: '5px 11px',
                fontFamily: 'var(--font-d)', fontSize: 15, fontWeight: 700, color: timerColor }}>
                {fmtTime(timer)}
              </div>
            )}

            {/* Face detection overlay */}
            <div style={{ position: 'absolute', bottom: 12, left: 12, display: 'flex', alignItems: 'center', gap: 6,
              background: 'rgba(0,0,0,0.65)', borderRadius: 6, padding: '4px 10px' }}>
              <div style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--success)' }} />
              <span style={{ fontSize: 10, color: '#fff', fontWeight: 600 }}>Face Detected · AI Active</span>
            </div>
          </div>

          {/* Right — question + controls */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="card" style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div className="card-title" style={{ margin: 0 }}>Question {qIdx + 1}</div>
                <span style={{ fontSize: 10, background: 'rgba(79,142,247,0.12)', color: 'var(--accent)',
                  border: '1px solid rgba(79,142,247,0.2)', borderRadius: 20, padding: '3px 10px', fontWeight: 700 }}>
                  {activeCand.role}
                </span>
              </div>
              <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--text)', marginBottom: 16 }}>
                {questions[qIdx]}
              </p>
              <div style={{ fontSize: 11, color: 'var(--text3)', padding: '8px 12px', background: 'var(--bg3)', borderRadius: 7 }}>
                ✦ Tip: Speak clearly, maintain eye contact with the camera, and structure your answer with a specific example.
              </div>
            </div>

            {/* Answer status */}
            {currentRecording && !recording && (
              <div style={{ padding: '10px 14px', background: 'rgba(34,211,165,0.08)',
                border: '1px solid rgba(34,211,165,0.2)', borderRadius: 8,
                display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 16 }}>✓</span>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--success)' }}>Answer recorded ({fmtTime(currentRecording.secs)})</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>You can re-record or proceed to the next question</div>
                </div>
              </div>
            )}

            {/* Controls */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {!recording ? (
                <button
                  onClick={startRecording}
                  style={{
                    background: 'linear-gradient(135deg, #e53935, #c62828)',
                    border: 'none', borderRadius: 10, padding: '14px',
                    fontSize: 13, fontWeight: 700, color: '#fff', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    boxShadow: '0 4px 16px rgba(229,57,53,0.35)',
                  }}>
                  ● {currentRecording ? 'Re-record Answer' : 'Start Recording'}
                </button>
              ) : (
                <button
                  onClick={stopRecording}
                  style={{
                    background: 'var(--bg3)', border: '2px solid var(--danger)',
                    borderRadius: 10, padding: '14px', fontSize: 13, fontWeight: 700,
                    color: 'var(--danger)', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  }}>
                  ■ Stop Recording
                </button>
              )}

              {currentRecording && !recording && (
                <button
                  onClick={nextQuestion}
                  className="btn-primary"
                  style={{ fontSize: 13, padding: '12px' }}>
                  {qIdx < questions.length - 1 ? `Next Question (${qIdx + 2}/${questions.length}) →` : '✦ Submit for AI Analysis'}
                </button>
              )}

              <button onClick={exitInterview} style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', fontSize: 11, padding: '4px' }}>
                Exit Interview
              </button>
            </div>

            {/* Question dots */}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
              {questions.map((_, i) => {
                const done = recordings.find(r => r.qIdx === i)
                return (
                  <div key={i} style={{
                    width: 28, height: 28, borderRadius: '50%', fontSize: 11, fontWeight: 700,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: done ? 'rgba(34,211,165,0.15)' : i === qIdx ? 'rgba(79,142,247,0.15)' : 'var(--bg3)',
                    border: `2px solid ${done ? 'var(--success)' : i === qIdx ? 'var(--accent)' : 'var(--border2)'}`,
                    color: done ? 'var(--success)' : i === qIdx ? 'var(--accent)' : 'var(--text3)',
                  }}>
                    {done ? '✓' : i + 1}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── STAGE: analysing ───────────────────────────────────────────────────────
  if (stage === 'analysing') {
    const steps = [
      'Transcribing audio responses…',
      'Analysing communication clarity…',
      'Running facial recognition check…',
      'Scoring technical depth…',
      'Detecting proxy / anti-fraud signals…',
      'Generating final report…',
    ]
    return (
      <div style={{ maxWidth: 560, margin: '0 auto' }}>
        <div className="card" style={{ padding: '40px 36px', textAlign: 'center' }}>
          <div style={{ fontSize: 36, marginBottom: 16 }}>✦</div>
          <h2 style={{ fontFamily: 'var(--font-d)', fontSize: 20, marginBottom: 6 }}>AI is Analysing the Interview</h2>
          <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 32 }}>
            {activeCand.name} — {questions.length} answers submitted
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, textAlign: 'left' }}>
            {steps.map((s, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '9px 14px',
                background: 'var(--bg3)', borderRadius: 8, border: '1px solid var(--border2)',
                opacity: i <= analysingStep ? 1 : 0.3, transition: 'opacity 0.4s' }}>
                <span style={{ fontSize: 13, color: i < analysingStep ? 'var(--success)' : i === analysingStep ? 'var(--accent)' : 'var(--text3)' }}>
                  {i < analysingStep ? '✓' : i === analysingStep ? '⟳' : '○'}
                </span>
                <span style={{ fontSize: 12, color: i <= analysingStep ? 'var(--text)' : 'var(--text3)' }}>{s}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  // ── STAGE: results ─────────────────────────────────────────────────────────
  if (stage === 'results' && analysisResult) {
    const { commScore, clarity, confidence, techDepth, eyeContact, faceMatch, proxy, totalSecs } = analysisResult

    return (
      <div>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Avatar initials={activeCand.initials} size={38} gradient="135deg, var(--accent2), var(--accent)" />
            <div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{activeCand.name}</div>
              <div style={{ fontSize: 12, color: 'var(--text3)' }}>{activeCand.role} · {questions.length} questions · {fmtTime(totalSecs)} total</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <span className={`badge ${proxy ? 'red' : faceMatch ? 'green' : 'orange'}`}>
              {proxy ? '⚠ Proxy Risk Detected' : faceMatch ? '✓ Identity Verified' : '⚠ Face Mismatch'}
            </span>
            <button onClick={exitInterview} style={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, padding: '7px 14px', fontSize: 12, color: 'var(--text2)', cursor: 'pointer' }}>
              ← Back to List
            </button>
          </div>
        </div>

        <div className="grid-2" style={{ marginBottom: 14 }}>
          {/* Communication scores */}
          <div className="card">
            <div className="card-title">AI Communication Analysis</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 20 }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'var(--font-d)', fontSize: 52, fontWeight: 800, lineHeight: 1,
                  color: commScore >= 80 ? 'var(--success)' : commScore >= 65 ? 'var(--warn)' : 'var(--danger)' }}>
                  {commScore}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text3)' }}>Overall Score</div>
              </div>
              <div style={{ flex: 1 }}>
                <ProgressBar label="Communication Clarity"  pct={clarity}    color="var(--accent)" />
                <ProgressBar label="Confidence & Tone"      pct={confidence} color="var(--accent2)" />
                <ProgressBar label="Technical Depth"        pct={techDepth}  color="var(--accent3)" />
                <ProgressBar label="Eye Contact"            pct={eyeContact} color="var(--accent4)" />
              </div>
            </div>
            <AIInsight>
              <strong>AI Summary:</strong> {activeCand.name} demonstrated {commScore >= 80 ? 'strong' : commScore >= 65 ? 'moderate' : 'limited'} communication
              clarity with {confidence >= 75 ? 'high' : 'moderate'} confidence throughout.
              Technical depth was {techDepth >= 80 ? 'well above' : techDepth >= 65 ? 'at' : 'below'} expectations for the {activeCand.role} role.
            </AIInsight>
          </div>

          {/* Anti-fraud / facial recognition */}
          <div className="card">
            <div className="card-title">Integrity & Facial Recognition</div>
            {[
              ['Identity Match',       faceMatch ? '✓ Verified'        : '✗ Mismatch Detected', faceMatch],
              ['Proxy Interview Risk', proxy     ? '⚠ High Risk'        : '✓ Clean',              !proxy],
              ['Live Person Detected', '✓ Confirmed throughout',  true],
              ['Multiple Faces',       '✓ None detected',         true],
              ['Screen Sharing',       '✓ Not detected',          true],
              ['Audio Authenticity',   '✓ No synthetic signals',  true],
            ].map(([label, val, ok]) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid var(--border2)' }}>
                <span style={{ fontSize: 12, color: 'var(--text2)' }}>{label}</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: ok ? 'var(--success)' : 'var(--danger)' }}>{val}</span>
              </div>
            ))}
            {proxy && (
              <div style={{ marginTop: 12, padding: '10px 14px', background: 'rgba(247,95,79,0.1)', border: '1px solid rgba(247,95,79,0.2)', borderRadius: 8, fontSize: 12, color: 'var(--danger)' }}>
                ⚠ <strong>Action Required:</strong> Face mismatch and proxy signals detected. This interview has been flagged for manual review.
              </div>
            )}
          </div>
        </div>

        {/* Per-question breakdown */}
        <div className="card">
          <div className="card-title">Per-Question Breakdown</div>
          {questions.map((q, i) => {
            const rec = recordings.find(r => r.qIdx === i)
            const qScore = Math.round(commScore * (0.85 + Math.random() * 0.3))
            return (
              <div key={i} style={{ padding: '12px 0', borderBottom: '1px solid var(--border2)', display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(79,142,247,0.12)',
                  border: '2px solid var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, fontWeight: 700, color: 'var(--accent)', flexShrink: 0 }}>
                  {i + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 6 }}>{q}</div>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    {rec
                      ? <><span style={{ fontSize: 11, color: 'var(--success)' }}>✓ Answered · {fmtTime(rec.secs)}</span>
                          <span style={{ fontSize: 11, color: 'var(--text3)' }}>Score: <strong style={{ color: Math.min(100,qScore) >= 75 ? 'var(--success)' : 'var(--warn)' }}>{Math.min(100, qScore)}</strong></span>
                        </>
                      : <span style={{ fontSize: 11, color: 'var(--text3)' }}>Not answered</span>
                    }
                  </div>
                </div>
              </div>
            )
          })}

          <div style={{ marginTop: 16, display: 'flex', gap: 10 }}>
            <button className="btn-primary" style={{ fontSize: 12, padding: '9px 20px' }}>
              → Proceed to Scheduling
            </button>
            <button onClick={exitInterview} style={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, padding: '9px 16px', fontSize: 12, color: 'var(--text2)', cursor: 'pointer' }}>
              ← Back to Candidate List
            </button>
          </div>
        </div>
      </div>
    )
  }

  return null
}

// ── Anti-fraud indicator bar ──────────────────────────────────────────────────
function TrustBar({ label, value, good = true }) {
  const color = good ? 'var(--success)' : 'var(--danger)'
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0', borderBottom: '1px solid var(--border2)' }}>
      <span style={{ fontSize: 12, color: 'var(--text2)' }}>{label}</span>
      <span style={{ fontSize: 12, fontWeight: 600, color }}>{value}</span>
    </div>
  )
}

// ── Code Editor ───────────────────────────────────────────────────────────────
function CodeEditor({ value, onChange }) {
  return (
    <textarea
      value={value}
      onChange={e => onChange(e.target.value)}
      spellCheck={false}
      style={{
        width: '100%', height: 260,
        background: '#0d1117', color: '#e6edf3',
        border: '1px solid var(--border2)', borderRadius: 8,
        padding: '14px 16px', fontSize: 12.5,
        fontFamily: '"JetBrains Mono", "Fira Code", "Cascadia Code", monospace',
        lineHeight: 1.7, resize: 'none', outline: 'none',
        letterSpacing: '0.01em',
      }}
    />
  )
}

// ── Slot Picker ───────────────────────────────────────────────────────────────
function SlotPicker({ slots, onToggle }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
      {slots.map((s, i) => (
        <div key={i} onClick={() => onToggle(i)} style={{
          padding: '10px 12px', borderRadius: 8, cursor: 'pointer', textAlign: 'center',
          background: s.selected ? 'rgba(79,142,247,0.15)' : 'var(--bg3)',
          border: `1px solid ${s.selected ? 'var(--accent)' : 'var(--border2)'}`,
          transition: 'all 0.15s',
        }}>
          <div style={{ fontSize: 11, color: s.selected ? 'var(--accent)' : 'var(--text3)', fontWeight: 600 }}>{s.date}</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: s.selected ? 'var(--accent)' : 'var(--text)', marginTop: 2 }}>{s.time}</div>
        </div>
      ))}
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function TechnicalAssessment() {
  const [tab, setTab]               = useState('Pre-Screening')
  const [challenge, setChallenge]   = useState(CHALLENGES[0])
  const [code, setCode]             = useState(CHALLENGES[0].starterCode)
  const [running, setRunning]       = useState(false)
  const [codeResult, setCodeResult] = useState(null)
  const [chatInput, setChatInput]   = useState('')
  const [slots, setSlots]           = useState(SLOTS)
  const [inviteSent, setInviteSent] = useState(false)
  const [generating, setGenerating] = useState(false)

  function runCode() {
    setRunning(true); setCodeResult(null)
    setTimeout(() => {
      setRunning(false)
      setCodeResult({ passed: 8, total: 10, quality: 84, complexity: { time: 'O(n log n)', space: 'O(n)' },
        issues: ['Unused variable `i` on line 12', 'No error boundary for empty input'],
        plagiarism: 3, keystrokes: 214, copyPaste: 0 })
    }, 2000)
  }

  function generateChallenge() {
    setGenerating(true)
    setTimeout(() => { setChallenge(CHALLENGES[1]); setCode(CHALLENGES[1].starterCode); setCodeResult(null); setGenerating(false) }, 1400)
  }

  return (
    <div>
      {/* Stats */}
      <div className="stat-grid">
        <StatCard label="Active Assessments" value="38"   trend="↑ 6 today"   color="blue" />
        <StatCard label="Avg Code Score"      value="76.2" sub="out of 100"    color="green" />
        <StatCard label="Interviews Sched."   value="12"   trend="This week"   color="orange" />
        <StatCard label="Pass Rate"           value="61%"  sub="to next round" color="purple" />
      </div>

      {/* Tab bar */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 16, background: 'var(--bg2)', padding: 4, borderRadius: 10, border: '1px solid var(--border2)', width: 'fit-content' }}>
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: '7px 18px', borderRadius: 7, border: 'none', cursor: 'pointer',
            fontSize: 12, fontWeight: 600, transition: 'all 0.15s',
            background: tab === t ? 'var(--accent)' : 'transparent',
            color: tab === t ? '#fff' : 'var(--text3)',
          }}>{t}</button>
        ))}
      </div>

      {/* ── TAB: Pre-Screening ──────────────────────────────────────────────── */}
      {tab === 'Pre-Screening' && (
        <div className="grid-2">
          <div className="card" style={{ display: 'flex', flexDirection: 'column', height: 460 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div>
                <div className="card-title" style={{ margin: 0 }}>Conversational AI Pre-Screening</div>
                <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>Candidate: Ravi Kumar — Sr. Frontend Engineer</div>
              </div>
              <span style={{ fontSize: 10, fontWeight: 700, background: 'rgba(34,211,165,0.12)', color: 'var(--success)', padding: '3px 9px', borderRadius: 20, border: '1px solid rgba(34,211,165,0.2)' }}>✓ All Passed</span>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, paddingRight: 4 }}>
              {PRESCREENING_CHAT.map((m, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
                  <div style={{ maxWidth: '80%', padding: '9px 13px', borderRadius: m.role === 'user' ? '12px 12px 4px 12px' : '12px 12px 12px 4px',
                    background: m.role === 'user' ? 'rgba(79,142,247,0.18)' : 'var(--bg3)',
                    border: `1px solid ${m.role === 'user' ? 'rgba(79,142,247,0.25)' : 'var(--border2)'}`,
                    fontSize: 12, color: 'var(--text)', lineHeight: 1.5 }}>
                    {m.role === 'ai' && <span style={{ fontSize: 10, color: 'var(--accent)', fontWeight: 700, display: 'block', marginBottom: 3 }}>✦ Eva AI</span>}
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <input className="input-field" style={{ flex: 1, fontSize: 12 }} placeholder="Type a response…" value={chatInput} onChange={e => setChatInput(e.target.value)} />
              <button className="btn-primary" style={{ fontSize: 12, padding: '8px 16px' }}>Send</button>
            </div>
          </div>

          <div className="card">
            <div className="card-title">Dealbreaker Checklist</div>
            {[['Work Authorization','✓ Indian Citizen',true],['Location Flexibility','✓ Bangalore Hybrid OK',true],['Expected CTC','₹38–42L (within band)',true],['Availability','June 1st (45-day notice)',true]].map(([label,val,ok])=>(
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border2)' }}>
                <span style={{ fontSize: 12, color: 'var(--text2)' }}>{label}</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: ok ? 'var(--success)' : 'var(--danger)' }}>{val}</span>
              </div>
            ))}
            <div style={{ marginTop: 16 }}>
              <AIInsight><strong>AI Summary:</strong> No dealbreakers detected for Ravi Kumar. CTC expectation is within the approved band. Recommend proceeding to technical assessment immediately.</AIInsight>
            </div>
            <div style={{ marginTop: 16 }}>
              <div className="card-title">Pending Pre-Screens</div>
              {[['Ananya Singh','AS','Data Scientist','Scheduled','Apr 8, 10:00 AM'],['Vikram Nair','VN','DevOps','Pending','Awaiting reply']].map(([n,init,r,status,time])=>(
                <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--border2)' }}>
                  <Avatar initials={init} size={28} gradient="135deg, var(--accent), var(--accent2)" />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 500 }}>{n}</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)' }}>{r} · {time}</div>
                  </div>
                  <span className={`badge ${status === 'Scheduled' ? 'blue' : 'orange'}`}>{status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── TAB: Coding Challenge ────────────────────────────────────────────── */}
      {tab === 'Coding Challenge' && (
        <div className="grid-2">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div>
                  <div className="card-title" style={{ margin: 0 }}>Challenge</div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 6, alignItems: 'center' }}>
                    <span style={{ fontSize: 14, fontWeight: 700 }}>{challenge.title}</span>
                    <span className={`badge ${challenge.difficulty === 'Hard' ? 'red' : 'orange'}`}>{challenge.difficulty}</span>
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 3 }}>{challenge.role} · {challenge.timeLimit}</div>
                </div>
                <button onClick={generateChallenge} disabled={generating} style={{ background: 'rgba(124,92,252,0.12)', color: 'var(--accent2)', border: '1px solid rgba(124,92,252,0.25)', borderRadius: 8, padding: '7px 13px', fontSize: 11, cursor: 'pointer', fontWeight: 600, opacity: generating ? 0.7 : 1 }}>
                  {generating ? '⟳ Generating…' : '✦ New Challenge'}
                </button>
              </div>
              <pre style={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, padding: '12px 14px', fontSize: 11.5, color: 'var(--text2)', lineHeight: 1.7, whiteSpace: 'pre-wrap', fontFamily: 'var(--font)', marginBottom: 0 }}>
                {challenge.description}
              </pre>
            </div>
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div className="card-title" style={{ margin: 0 }}>In-Browser IDE</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <span style={{ fontSize: 11, color: 'var(--text3)', padding: '4px 0' }}>JavaScript</span>
                  <button onClick={runCode} disabled={running} className="btn-primary" style={{ fontSize: 11, padding: '6px 14px', opacity: running ? 0.7 : 1 }}>
                    {running ? '⟳ Running…' : '▶ Run & Analyse'}
                  </button>
                </div>
              </div>
              <CodeEditor value={code} onChange={setCode} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {codeResult ? (
              <>
                <div className="card">
                  <div className="card-title">Code Quality Score</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 16 }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontFamily: 'var(--font-d)', fontSize: 48, fontWeight: 800, lineHeight: 1, color: codeResult.quality >= 80 ? 'var(--success)' : codeResult.quality >= 60 ? 'var(--warn)' : 'var(--danger)' }}>{codeResult.quality}</div>
                      <div style={{ fontSize: 11, color: 'var(--text3)' }}>/ 100</div>
                    </div>
                    <div style={{ flex: 1 }}>
                      <ProgressBar label="Test Cases Passed" pct={(codeResult.passed/codeResult.total)*100} value={`${codeResult.passed}/${codeResult.total}`} color="var(--success)" />
                      <ProgressBar label="Code Quality" pct={codeResult.quality} color="var(--accent)" />
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
                    {[['Time Complexity',codeResult.complexity.time,'var(--accent3)'],['Space Complexity',codeResult.complexity.space,'var(--accent2)']].map(([l,v,c])=>(
                      <div key={l} style={{ flex: 1, background: 'var(--bg3)', borderRadius: 8, padding: '10px 12px', border: '1px solid var(--border2)' }}>
                        <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>{l}</div>
                        <div style={{ fontFamily: 'var(--font-d)', fontSize: 18, fontWeight: 700, color: c }}>{v}</div>
                      </div>
                    ))}
                  </div>
                  {codeResult.issues.map(issue => (
                    <div key={issue} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '6px 0', borderBottom: '1px solid var(--border2)', fontSize: 12, color: 'var(--warn)' }}>
                      <span style={{ flexShrink: 0 }}>⚠</span>{issue}
                    </div>
                  ))}
                </div>
                <div className="card">
                  <div className="card-title">Anti-Fraud & Integrity</div>
                  <TrustBar label="Keystrokes recorded"  value={`${codeResult.keystrokes} keystrokes`} good={true} />
                  <TrustBar label="Copy-paste events"    value={`${codeResult.copyPaste} events`}     good={codeResult.copyPaste === 0} />
                  <TrustBar label="Plagiarism similarity" value={`${codeResult.plagiarism}% match`}   good={codeResult.plagiarism < 20} />
                  <TrustBar label="External LLM usage"   value="Not detected"  good={true} />
                  <TrustBar label="Tab-switch events"    value="0 detected"    good={true} />
                  <div style={{ marginTop: 12 }}>
                    <AIInsight><strong>Integrity Score: High.</strong> No copy-paste patterns or plagiarism signals detected. Solution was authored organically over 28 min.</AIInsight>
                  </div>
                </div>
                <div className="card">
                  <div className="card-title">AI Follow-up Questions</div>
                  {['Walk me through why you chose a Map over a plain object for the queue.','What happens to your solution if windowMs is set to 0?','How would you extend this to support per-user rate limiting?'].map((q,i)=>(
                    <div key={i} style={{ padding: '9px 0', borderBottom: '1px solid var(--border2)', fontSize: 12, color: 'var(--text2)' }}>
                      <span style={{ color: 'var(--accent)', marginRight: 8, fontWeight: 700 }}>Q{i+1}.</span>{q}
                    </div>
                  ))}
                  <button className="btn-primary" style={{ marginTop: 14, fontSize: 12, width: '100%' }}>Start AI Follow-up Session →</button>
                </div>
              </>
            ) : (
              <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 340 }}>
                <div style={{ textAlign: 'center', color: 'var(--text3)' }}>
                  {running ? <><div style={{ fontSize: 28, marginBottom: 12 }}>⟳</div><div style={{ fontSize: 13 }}>Analysing code…</div></>
                           : <><div style={{ fontSize: 28, marginBottom: 12 }}>▶</div><div style={{ fontSize: 13 }}>Write your solution then click Run & Analyse</div></>}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── TAB: Video Interview ─────────────────────────────────────────────── */}
      {tab === 'Video Interview' && <VideoInterview />}

      {/* ── TAB: Scheduling ──────────────────────────────────────────────────── */}
      {tab === 'Scheduling' && (
        <div className="grid-2">
          <div className="card">
            <div className="card-title">Recruiter Availability Slots</div>
            <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 14 }}>Select slots to share with the candidate. They'll pick one and a calendar invite is auto-generated.</div>
            <SlotPicker slots={slots} onToggle={i => setSlots(s => s.map((sl, idx) => ({ ...sl, selected: idx === i })))} />
            <div style={{ marginTop: 16 }}>
              <div className="card-title">Meeting Platform</div>
              <div style={{ display: 'flex', gap: 8 }}>
                {['Microsoft Teams','Zoom','Google Meet'].map(p=>(
                  <button key={p} style={{ flex: 1, padding: '9px 8px', borderRadius: 8, cursor: 'pointer', fontSize: 11, fontWeight: 600,
                    background: p==='Microsoft Teams'?'rgba(79,142,247,0.15)':'var(--bg3)', border: `1px solid ${p==='Microsoft Teams'?'var(--accent)':'var(--border2)'}`, color: p==='Microsoft Teams'?'var(--accent)':'var(--text3)' }}>{p}</button>
                ))}
              </div>
            </div>
            <button className="btn-primary" style={{ marginTop: 16, width: '100%', fontSize: 12 }} onClick={() => setInviteSent(true)} disabled={inviteSent}>
              {inviteSent ? '✓ Invite Sent to All Parties' : '→ Send Availability & Generate Link'}
            </button>
          </div>
          <div className="card">
            <div className="card-title">Scheduled Interviews</div>
            {[{name:'Ravi Kumar',initials:'RK',role:'Sr. Frontend',date:'Apr 8, 2:00 PM',platform:'Teams',status:'Confirmed'},{name:'Ananya Singh',initials:'AS',role:'Data Scientist',date:'Apr 9, 11:00 AM',platform:'Zoom',status:'Pending'},{name:'Vikram Nair',initials:'VN',role:'DevOps',date:'Apr 10, 3:00 PM',platform:'Teams',status:'Pending'}].map(s=>(
              <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 0', borderBottom: '1px solid var(--border2)' }}>
                <Avatar initials={s.initials} size={30} gradient="135deg, var(--accent), var(--accent2)" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>{s.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>{s.role} · {s.date}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span className={`badge ${s.status==='Confirmed'?'green':'orange'}`}>{s.status}</span>
                  <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 3 }}>{s.platform}</div>
                </div>
              </div>
            ))}
            <div style={{ marginTop: 16 }}>
              <AIInsight><strong>AI Scheduler:</strong> Bi-directional calendar sync active. Teams links auto-generated on slot confirmation. All parties notified via email + calendar invite.</AIInsight>
            </div>
            <div style={{ marginTop: 14 }}>
              <div className="card-title">Sync Status</div>
              {[['Google Calendar','✓ Connected'],['Microsoft Outlook','✓ Connected'],['Microsoft Teams','✓ Active'],['Zoom','✓ Active']].map(([l,v])=>(
                <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--border2)' }}>
                  <span style={{ fontSize: 12, color: 'var(--text2)' }}>{l}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--success)' }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
