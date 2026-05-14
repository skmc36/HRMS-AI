import { useEffect, useRef, useState } from 'react'
import { StatCard, AIInsight, ProgressBar, Avatar } from '../components/ui'
import { createResumeScore, fetchResumeScores } from '../services/resumeScoresApi'

// PDF.js is loaded lazily only when a PDF is uploaded
let pdfjsLib = null
async function getPdfjs() {
  if (!pdfjsLib) {
    pdfjsLib = await import('pdfjs-dist')
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.mjs',
      import.meta.url
    ).href
  }
  return pdfjsLib
}

// ── Static pipeline candidates (pre-loaded) ───────────────────────────────────
const PIPELINE_CANDIDATES = [
  {
    id: 'seed-1', name: 'Ravi Kumar', initials: 'RK', role: 'Sr. Frontend Engineer',
    score: 94, technical: 96, experience: 91, domain: 95,
    gap: 'Strong React/Redux depth and 6 yrs experience align tightly with the JD. Missing: GraphQL (listed as preferred) and AWS Amplify exposure.',
    skills: ['React', 'Redux', 'TypeScript', 'Node.js', 'REST APIs'],
    missing: ['GraphQL', 'AWS Amplify'],
    formatted: true, source: 'LinkedIn',
  },
  {
    id: 'seed-2', name: 'Ananya Singh', initials: 'AS', role: 'Data Scientist',
    score: 88, technical: 85, experience: 90, domain: 89,
    gap: 'Solid ML/Python foundation with relevant domain experience in fintech. Gap: No production MLOps (Kubeflow/MLflow) history; NLP projects are academic only.',
    skills: ['Python', 'TensorFlow', 'SQL', 'Pandas', 'Statistics'],
    missing: ['Kubeflow', 'MLflow', 'NLP (production)'],
    formatted: true, source: 'Referral',
  },
  {
    id: 'seed-3', name: 'Vikram Nair', initials: 'VN', role: 'DevOps Engineer',
    score: 82, technical: 88, experience: 76, domain: 82,
    gap: 'Kubernetes and Terraform proficiency matches requirements. Experience gap: only 3 yrs vs. 5 required. Missing mandatory skill: Istio service mesh.',
    skills: ['Kubernetes', 'Terraform', 'Docker', 'CI/CD', 'Linux'],
    missing: ['Istio', 'ArgoCD'],
    formatted: false, source: 'GitHub',
  },
  {
    id: 'seed-4', name: 'Priya Mehta', initials: 'PM', role: 'Product Manager',
    score: 71, technical: 62, experience: 78, domain: 73,
    gap: 'Good domain knowledge in SaaS products and stakeholder management. Technical depth is below the bar — limited engineering background limits ability to drive technical specs.',
    skills: ['Roadmapping', 'Agile', 'Figma', 'SQL (basic)', 'Jira'],
    missing: ['Technical spec writing', 'API familiarity', 'Data analysis'],
    formatted: false, source: 'Job Board',
  },
]

const JD_SAMPLE = `Position: Senior Frontend Engineer
Department: Engineering — Platform Team
Location: Remote / Hybrid (Bangalore)

Required Skills:
• React 18+ with hooks & context patterns
• Redux Toolkit / Zustand for state management
• TypeScript (strict mode preferred)
• REST APIs & GraphQL integration
• Node.js (BFF layer)
• AWS Amplify or similar cloud frontend services

Experience: 5+ years in product-focused frontend roles
Domain: B2B SaaS or fintech preferred
Nice to have: Micro-frontends, Web Performance optimization`

const RESUME_SAMPLE = `Ravi Kumar — ravi.kumar@email.com | LinkedIn
6 years of experience building scalable frontend applications.

Skills: React, Redux Toolkit, TypeScript, Node.js, REST APIs, Webpack, Jest, Git
Experience:
• Flipkart (2021–present): Led frontend for payments dashboard, React + Redux
• Razorpay (2019–2021): Built merchant onboarding flow, TypeScript + React hooks
• Startup (2018–2019): Full-stack, Node.js + React

Education: B.Tech Computer Science, IIT Bombay 2018`

// ── Known tech skills pool for extraction ─────────────────────────────────────
const SKILL_POOL = [
  'React','Redux','TypeScript','JavaScript','Node.js','Vue','Angular','Next.js',
  'Svelte','HTML','CSS','Sass','Tailwind','GraphQL','REST APIs','WebSockets',
  'Python','Django','FastAPI','Flask','Java','Spring Boot','Go','Rust','C++','C#',
  '.NET','PHP','Laravel','Ruby','Rails','Kotlin','Swift',
  'SQL','PostgreSQL','MySQL','MongoDB','Redis','Elasticsearch','DynamoDB','SQLite',
  'Cassandra','Firebase','Supabase',
  'AWS','GCP','Azure','Docker','Kubernetes','Terraform','Ansible','Jenkins',
  'CI/CD','GitHub Actions','Linux','Nginx','ArgoCD','Istio','Helm',
  'TensorFlow','PyTorch','Scikit-learn','Pandas','NumPy','Hugging Face',
  'Kubeflow','MLflow','LangChain','OpenAI API',
  'Figma','Sketch','Adobe XD','Jira','Confluence','Agile','Scrum','Kanban',
  'Webpack','Vite','Babel','ESLint','Jest','Playwright','Cypress','Vitest',
  'Git','GitHub','GitLab','Bitbucket',
]

// ── AI-style resume analyser ───────────────────────────────────────────────────
function analyseResume(resumeText, jdText, filename) {
  const lines = resumeText.split('\n').map(l => l.trim()).filter(Boolean)
  const resumeLower = resumeText.toLowerCase()
  const jdLower = jdText.toLowerCase()

  // ── Extract candidate name ──────────────────────────────────────────────────
  // Try common patterns: first line, "Name: ...", filename stem
  let name = ''
  const namePatterns = [
    /^name\s*[:\-]\s*(.+)/im,
    /^([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,3})\s*(?:[-–|]|$)/m,
  ]
  for (const pat of namePatterns) {
    const m = resumeText.match(pat)
    if (m) { name = m[1].trim(); break }
  }
  if (!name && lines.length > 0) {
    // First line heuristic: short + mostly alpha + title-case
    const first = lines[0].replace(/[^a-zA-Z\s]/g, '').trim()
    if (first.length > 2 && first.length < 50 && /^[A-Z]/.test(first)) name = first
  }
  if (!name && filename) {
    // Derive from filename: "john_doe_resume.pdf" → "John Doe"
    name = filename
      .replace(/\.(pdf)$/i, '')
      .replace(/[_\-\.]/g, ' ')
      .replace(/\b\w/g, c => c.toUpperCase())
      .replace(/\b(resume|cv|curriculum|vitae)\b/gi, '')
      .trim()
  }
  if (!name) name = 'Uploaded Candidate'

  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('')

  // ── Extract role hint from resume ───────────────────────────────────────────
  const roleMatch = resumeText.match(/(?:role|position|title|designation)\s*[:\-]\s*([^\n]+)/i)
    || resumeText.match(/\b((?:Senior|Lead|Principal|Staff|Junior)?\s*(?:Frontend|Backend|Full.?Stack|DevOps|Data|ML|Product|UX|Mobile|iOS|Android|Cloud|Platform)\s*(?:Engineer|Developer|Architect|Scientist|Manager|Designer|Analyst))\b/i)
  const role = roleMatch ? roleMatch[1].trim() : 'Software Professional'

  // ── Skill extraction ────────────────────────────────────────────────────────
  const resumeSkills = SKILL_POOL.filter(s => resumeLower.includes(s.toLowerCase()))
  const jdSkills     = SKILL_POOL.filter(s => jdLower.includes(s.toLowerCase()))

  const matched = jdSkills.filter(s => resumeSkills.includes(s))
  const missing = jdSkills.filter(s => !resumeSkills.includes(s))

  // ── Experience years ────────────────────────────────────────────────────────
  const expMatches = [...resumeText.matchAll(/(\d+)\+?\s*(?:years?|yrs?)/gi)]
  const years = expMatches.length > 0 ? Math.max(...expMatches.map(m => parseInt(m[1]))) : 2
  const reqMatch = jdText.match(/(\d+)\+?\s*(?:years?|yrs?)/i)
  const reqYears = reqMatch ? parseInt(reqMatch[1]) : 5

  // ── Score calculation ───────────────────────────────────────────────────────
  const skillCoverage = jdSkills.length > 0 ? matched.length / jdSkills.length : 0.5
  const technical  = Math.min(100, Math.max(10, Math.round(skillCoverage * 100)))
  const expRatio   = Math.min(1, years / Math.max(reqYears, 1))
  const experience = Math.min(100, Math.max(10, Math.round(expRatio * 100)))
  const domain     = Math.min(100, Math.max(10, Math.round((technical * 0.55 + experience * 0.45))))
  const score      = Math.min(100, Math.max(10, Math.round(technical * 0.4 + experience * 0.3 + domain * 0.3)))

  // ── Gap analysis sentence ───────────────────────────────────────────────────
  const matchPct = jdSkills.length > 0 ? Math.round((matched.length / jdSkills.length) * 100) : 0
  const expNote  = years >= reqYears
    ? `${years} yrs experience meets the ${reqYears}-yr requirement.`
    : `Experience gap: ${years} yr${years !== 1 ? 's' : ''} found vs ${reqYears} required.`
  const missingNote = missing.length > 0
    ? ` Missing ${missing.length > 1 ? 'skills' : 'skill'}: ${missing.slice(0, 3).join(', ')}${missing.length > 3 ? '…' : ''}.`
    : ' All required skills are present.'
  const gap = `${matchPct}% JD skill coverage (${matched.length}/${jdSkills.length} matched). ${expNote}${missingNote}`

  return {
    id: Date.now(),
    name,
    initials: initials || '??',
    role,
    score,
    technical,
    experience,
    domain,
    gap,
    skills: matched.length > 0 ? matched : resumeSkills.slice(0, 6),
    missing,
    formatted: false,
    source: 'Upload',
    uploaded: true,
  }
}

// ── Score Donut ───────────────────────────────────────────────────────────────
function ScoreDonut({ score, label, size = 80 }) {
  const r = (size - 10) / 2
  const circ = 2 * Math.PI * r
  const dash = (score / 100) * circ
  const color = score >= 85 ? 'var(--success)' : score >= 70 ? 'var(--warn)' : 'var(--danger)'
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border2)" strokeWidth={8} />
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={8}
            strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" />
        </svg>
        <div style={{
          position: 'absolute', inset: 0, display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 15, color,
        }}>{score}</div>
      </div>
      <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
    </div>
  )
}

// ── Score Bar ─────────────────────────────────────────────────────────────────
function ScoreBar({ val }) {
  const color = val >= 85 ? 'var(--success)' : val >= 70 ? 'var(--warn)' : 'var(--danger)'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <div style={{ flex: 1, height: 4, background: 'var(--border2)', borderRadius: 2, minWidth: 50 }}>
        <div style={{ width: `${val}%`, height: '100%', background: color, borderRadius: 2 }} />
      </div>
      <span style={{ fontSize: 11, color, fontWeight: 600, minWidth: 24 }}>{val}</span>
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function ResumeScoring() {
  const [jdText, setJdText]       = useState(JD_SAMPLE)
  const [resumeText, setResumeText] = useState(RESUME_SAMPLE)
  const [selected, setSelected]   = useState(null)
  const [candidates, setCandidates] = useState([])
  const [scoring, setScoring]     = useState(false)
  const [scored, setScored]       = useState(false)
  const [pdfFile, setPdfFile]     = useState(null)
  const [pdfError, setPdfError]   = useState('')
  const [dragOver, setDragOver]   = useState(false)
  const [analysing, setAnalysing] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [saveError, setSaveError] = useState('')
  const fileInputRef = useRef(null)

  function upsertCandidate(candidate) {
    setCandidates(prev => [candidate, ...prev.filter(item => item.id !== candidate.id)])
    setSelected(candidate)
    setScored(true)
  }

  async function persistCandidateScore(result, fileName = null) {
    const payload = {
      ...result,
      fileName,
      resumeText,
      jdText,
    }

    try {
      const saved = await createResumeScore(payload)
      upsertCandidate(saved)
      setSaveError('')
      return saved
    } catch (error) {
      setSaveError('Could not save to database. UI list was not changed to keep DB and UI in sync.')
      return null
    }
  }

  useEffect(() => {
    let cancelled = false

    async function loadSavedScores() {
      try {
        const savedScores = await fetchResumeScores()
        if (cancelled || !Array.isArray(savedScores)) return

        setCandidates(savedScores)
        setSelected(savedScores[0] ?? null)
        setScored(savedScores.length > 0)
      } catch (error) {
        if (!cancelled) {
          setCandidates([])
          setSelected(null)
          setScored(false)
          setLoadError('Could not load resume scores from database. Start API to sync UI with DB.')
        }
      }
    }

    loadSavedScores()
    return () => { cancelled = true }
  }, [])

  // ── Extract text from PDF using pdf.js ──────────────────────────────────────
  async function extractPdfText(file) {
    const lib = await getPdfjs()
    const arrayBuffer = await file.arrayBuffer()
    const pdf = await lib.getDocument({ data: arrayBuffer }).promise
    let text = ''
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i)
      const content = await page.getTextContent()
      // Reconstruct lines by grouping items with similar Y positions
      const items = content.items
      let lastY = null
      for (const item of items) {
        if (lastY !== null && Math.abs(item.transform[5] - lastY) > 2) text += '\n'
        text += item.str + ' '
        lastY = item.transform[5]
      }
      text += '\n'
    }
    return text.trim()
  }

  // ── Handle file selection (button + drag-and-drop) ─────────────────────────
  async function handleFileSelect(file) {
    setPdfError('')
    setLoadError('')
    if (!file) return
    if (file.type !== 'application/pdf') { setPdfError('Only PDF files are supported.'); return }
    if (file.size > 10 * 1024 * 1024) { setPdfError('File must be under 10 MB.'); return }

    setPdfFile(file)
    setAnalysing(true)
    setScored(false)

    try {
      const text = await extractPdfText(file)
      setResumeText(text)
      const result = analyseResume(text, jdText, file.name)
      await persistCandidateScore(result, file.name)
    } catch (err) {
      setPdfError('Could not read this PDF. Try a text-based PDF or paste the content manually.')
      setScored(false)
    } finally {
      setAnalysing(false)
    }
  }

  function onFileInputChange(e) {
    handleFileSelect(e.target.files[0])
    e.target.value = ''
  }

  function onDrop(e) {
    e.preventDefault()
    setDragOver(false)
    handleFileSelect(e.dataTransfer.files[0])
  }

  // ── Manual score (paste) ───────────────────────────────────────────────────
  async function runScoring() {
    setScoring(true)
    setScored(false)
    setSaveError('')
    setLoadError('')

    try {
      await new Promise(resolve => setTimeout(resolve, 900))
      const result = analyseResume(resumeText, jdText, null)
      await persistCandidateScore(result)
    } finally {
      setScoring(false)
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  const totalCandidates = candidates.length
  const avgMatchScore = totalCandidates > 0
    ? (candidates.reduce((sum, c) => sum + (Number(c.score) || 0), 0) / totalCandidates).toFixed(1)
    : '0.0'
  const topCandidate = totalCandidates > 0
    ? candidates.reduce((best, current) => ((Number(best.score) || 0) > (Number(current.score) || 0) ? best : current))
    : null

  return (
    <div>
      {/* Stats */}
      <div className="stat-grid">
        <StatCard label="Resumes Scored"  value={String(totalCandidates)} trend="DB rows"      color="blue" />
        <StatCard label="Avg Match Score" value={avgMatchScore}           sub="out of 100"    color="green" />
        <StatCard label="JDs Parsed"      value="1"                      trend="Current JD"   color="orange" />
        <StatCard label="Top Candidate"   value={topCandidate ? `${topCandidate.score}%` : '—'} sub={topCandidate ? topCandidate.name : 'No DB rows'} color="purple" />
      </div>

      <div className="grid-2" style={{ marginBottom: 14 }}>
        {/* Left — inputs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

          {/* JD card */}
          <div className="card">
            <div className="card-title">Job Description</div>
            <textarea
              value={jdText}
              onChange={e => setJdText(e.target.value)}
              style={{
                width: '100%', height: 180, background: 'var(--bg3)',
                border: '1px solid var(--border2)', borderRadius: 8,
                padding: '10px 12px', color: 'var(--text)', fontSize: 12,
                fontFamily: 'var(--font)', resize: 'vertical', lineHeight: 1.6,
              }}
              placeholder="Paste job description here…"
            />
            <div style={{ marginTop: 8 }}>
              <span style={{ fontSize: 11, color: 'var(--text3)' }}>
                ✦ AI parsed: <strong style={{ color: 'var(--accent)' }}>{SKILL_POOL.filter(s => jdText.toLowerCase().includes(s.toLowerCase())).length} skills</strong> detected in JD
              </span>
            </div>
          </div>

          {/* Resume input card */}
          <div className="card">
            <div className="card-title">Resume Input</div>

            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              style={{ display: 'none' }}
              onChange={onFileInputChange}
            />

            {/* Drag-and-drop + textarea zone */}
            <div
              onDragOver={e => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
              style={{
                border: `2px dashed ${dragOver ? 'var(--accent)' : pdfFile ? 'var(--success)' : 'var(--border2)'}`,
                borderRadius: 8, padding: '10px 12px', marginBottom: 8,
                background: dragOver ? 'rgba(79,142,247,0.06)' : pdfFile ? 'rgba(34,211,165,0.04)' : 'transparent',
                transition: 'all 0.15s',
              }}
            >
              <textarea
                value={resumeText}
                onChange={e => { setResumeText(e.target.value); setPdfFile(null) }}
                style={{
                  width: '100%', height: 140, background: 'transparent',
                  border: 'none', outline: 'none', color: 'var(--text)', fontSize: 12,
                  fontFamily: 'var(--font)', resize: 'none', lineHeight: 1.6,
                }}
                placeholder="Paste resume text here, or drag & drop / upload a PDF…"
              />
              {dragOver && (
                <div style={{ textAlign: 'center', fontSize: 12, color: 'var(--accent)', paddingBottom: 4 }}>
                  Drop PDF here
                </div>
              )}
            </div>

            {/* PDF file badge */}
            {pdfFile && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8,
                padding: '6px 10px', background: 'rgba(34,211,165,0.08)',
                border: '1px solid rgba(34,211,165,0.2)', borderRadius: 7,
              }}>
                <span style={{ fontSize: 14 }}>📄</span>
                <span style={{ fontSize: 11, color: 'var(--success)', fontWeight: 600, flex: 1 }}>
                  {pdfFile.name} — {(pdfFile.size / 1024).toFixed(1)} KB
                </span>
                <button onClick={() => { setPdfFile(null); setResumeText('') }}
                  style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', fontSize: 14 }}>✕</button>
              </div>
            )}

            {/* Error */}
            {pdfError && <div style={{ fontSize: 11, color: 'var(--danger)', marginBottom: 8 }}>⚠ {pdfError}</div>}
            {saveError && <div style={{ fontSize: 11, color: 'var(--warn)', marginBottom: 8 }}>⚠ {saveError}</div>}

            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn-primary" onClick={runScoring} disabled={scoring || analysing}
                style={{ fontSize: 12, padding: '8px 20px', opacity: (scoring || analysing) ? 0.7 : 1 }}>
                {scoring ? '⟳ Scoring…' : '✦ Score Resume'}
              </button>
              <button onClick={() => fileInputRef.current.click()} disabled={analysing}
                style={{
                  background: 'var(--bg3)', border: '1px solid var(--border2)',
                  borderRadius: 8, padding: '8px 14px', fontSize: 12,
                  color: analysing ? 'var(--text3)' : 'var(--text2)', cursor: analysing ? 'not-allowed' : 'pointer',
                }}>
                {analysing ? '⟳ Reading PDF…' : '↑ Upload PDF'}
              </button>
            </div>
          </div>
        </div>

        {/* Right — Score panel */}
        {scored && selected ? (
          <div className="card">
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <div className="card-title">Match Score</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Avatar initials={selected.initials} size={34} gradient="135deg, var(--accent2), var(--accent)" />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{selected.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)' }}>{selected.role}</div>
                  </div>
                  {selected.uploaded && (
                    <span style={{ fontSize: 10, background: 'rgba(124,92,252,0.15)', color: 'var(--accent2)',
                      border: '1px solid rgba(124,92,252,0.25)', borderRadius: 20, padding: '2px 8px', fontWeight: 700 }}>
                      Uploaded
                    </span>
                  )}
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  fontFamily: 'var(--font-d)', fontSize: 42, fontWeight: 800, lineHeight: 1,
                  color: selected.score >= 85 ? 'var(--success)' : selected.score >= 70 ? 'var(--warn)' : 'var(--danger)',
                }}>
                  {selected.score}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>/ 100</div>
              </div>
            </div>

            {/* Sub-score donuts */}
            <div style={{
              display: 'flex', justifyContent: 'space-around', padding: '12px 0',
              borderTop: '1px solid var(--border2)', borderBottom: '1px solid var(--border2)', marginBottom: 16,
            }}>
              <ScoreDonut score={selected.technical}  label="Technical" />
              <ScoreDonut score={selected.experience} label="Experience" />
              <ScoreDonut score={selected.domain}     label="Domain" />
            </div>

            {/* Matched skills */}
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>
                Matched Skills ({selected.skills.length})
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {selected.skills.length > 0 ? selected.skills.map(s => (
                  <span key={s} style={{
                    background: 'rgba(34,211,165,0.1)', color: 'var(--success)',
                    border: '1px solid rgba(34,211,165,0.2)',
                    borderRadius: 6, padding: '3px 9px', fontSize: 11, fontWeight: 500,
                  }}>{s}</span>
                )) : <span style={{ fontSize: 11, color: 'var(--text3)' }}>No matched skills found</span>}
              </div>
            </div>

            {/* Missing skills */}
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>
                Missing Skills ({selected.missing.length})
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {selected.missing.length > 0 ? selected.missing.map(s => (
                  <span key={s} style={{
                    background: 'rgba(247,95,79,0.1)', color: 'var(--danger)',
                    border: '1px solid rgba(247,95,79,0.2)',
                    borderRadius: 6, padding: '3px 9px', fontSize: 11, fontWeight: 500,
                  }}>{s}</span>
                )) : <span style={{ fontSize: 11, color: 'var(--success)', fontWeight: 600 }}>✓ All required skills present</span>}
              </div>
            </div>

            {/* Gap Analysis */}
            <AIInsight>
              <strong>Gap Analysis:</strong> {selected.gap}
            </AIInsight>

            {/* Format standardization */}
            <div style={{
              marginTop: 12, display: 'flex', alignItems: 'center', gap: 8,
              padding: '8px 12px', background: 'var(--bg3)',
              borderRadius: 8, border: '1px solid var(--border2)',
            }}>
              <span style={{ fontSize: 11, color: 'var(--text3)' }}>Format Standardized:</span>
              {selected.formatted
                ? <span style={{ fontSize: 11, color: 'var(--success)', fontWeight: 600 }}>✓ Converted to Eversoft template</span>
                : <button
                    onClick={() => setSelected(s => ({ ...s, formatted: true }))}
                    style={{
                      background: 'rgba(79,142,247,0.12)', color: 'var(--accent)',
                      border: '1px solid rgba(79,142,247,0.25)', borderRadius: 6,
                      padding: '3px 10px', fontSize: 11, cursor: 'pointer', fontWeight: 600,
                    }}>Convert →</button>
              }
            </div>
          </div>
        ) : (
          <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 340 }}>
            <div style={{ textAlign: 'center', color: 'var(--text3)' }}>
              {(scoring || analysing)
                ? <><div style={{ fontSize: 28, marginBottom: 12, animation: 'spin 1s linear infinite' }}>⟳</div>
                    <div style={{ fontSize: 13 }}>{analysing ? 'AI reading PDF…' : 'AI scoring resume…'}</div></>
                : <><div style={{ fontSize: 28, marginBottom: 12 }}>✦</div>
                    <div style={{ fontSize: 13 }}>Upload a PDF or paste a resume, then click Score Resume</div></>
              }
            </div>
          </div>
        )}
      </div>

      {/* Candidate comparison table */}
      <div className="card">
        {loadError && (
          <div style={{
            marginBottom: 12,
            padding: '8px 10px',
            borderRadius: 8,
            border: '1px solid rgba(255,184,0,0.25)',
            background: 'rgba(255,184,0,0.08)',
            color: 'var(--warn)',
            fontSize: 11,
          }}>
            ⚠ {loadError}
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div className="card-title" style={{ margin: 0 }}>Candidate Comparison</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button style={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8,
              padding: '6px 12px', fontSize: 11, color: 'var(--text2)', cursor: 'pointer' }}>↓ Export CSV</button>
            <button className="btn-primary" style={{ fontSize: 11, padding: '6px 14px' }}>Standardize All</button>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Candidate</th><th>Role</th><th>Overall</th><th>Technical</th><th>Experience</th><th>Domain</th><th>Source</th><th>Format</th><th></th></tr>
            </thead>
            <tbody>
              {candidates.map(c => (
                <tr key={c.id}
                  style={{ cursor: 'pointer', background: selected?.id === c.id ? 'rgba(79,142,247,0.05)' : undefined }}
                  onClick={() => { setSelected(c); setScored(true) }}
                >
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Avatar initials={c.initials} size={26} gradient="135deg, var(--accent2), var(--accent)" />
                      <div>
                        <span style={{ fontSize: 12, fontWeight: 500 }}>{c.name}</span>
                        {c.uploaded && <span style={{ fontSize: 9, color: 'var(--accent2)', marginLeft: 6, fontWeight: 700 }}>NEW</span>}
                      </div>
                    </div>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text3)' }}>{c.role}</td>
                  <td>
                    <span style={{ fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 14,
                      color: c.score >= 85 ? 'var(--success)' : c.score >= 70 ? 'var(--warn)' : 'var(--danger)' }}>{c.score}</span>
                  </td>
                  <td><ScoreBar val={c.technical} /></td>
                  <td><ScoreBar val={c.experience} /></td>
                  <td><ScoreBar val={c.domain} /></td>
                  <td><span className={`badge ${c.source === 'Upload' ? 'purple' : 'blue'}`}>{c.source}</span></td>
                  <td>{c.formatted
                    ? <span style={{ fontSize: 11, color: 'var(--success)' }}>✓ Done</span>
                    : <span style={{ fontSize: 11, color: 'var(--text3)' }}>Pending</span>}
                  </td>
                  <td>
                    <button style={{ background: 'rgba(79,142,247,0.1)', color: 'var(--accent)', border: 'none',
                      borderRadius: 6, padding: '4px 10px', fontSize: 11, cursor: 'pointer' }}>View</button>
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
