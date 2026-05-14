import { useState } from 'react'
import { StatCard, AIInsight, ProgressBar, Avatar, SectionHeader, Badge } from '../components/ui'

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
    id: 1,
    title: 'Async Rate Limiter',
    difficulty: 'Hard',
    role: 'Sr. Frontend Engineer',
    timeLimit: '45 min',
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
    id: 2,
    title: 'Flatten Nested Object',
    difficulty: 'Medium',
    role: 'Full-Stack Engineer',
    timeLimit: '30 min',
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

const VIDEO_CANDIDATES = [
  { name: 'Ravi Kumar',   initials: 'RK', role: 'Sr. Frontend',   status: 'Completed', commScore: 91, faceMatch: true,  proxy: false, duration: '14:22' },
  { name: 'Ananya Singh', initials: 'AS', role: 'Data Scientist', status: 'Completed', commScore: 87, faceMatch: true,  proxy: false, duration: '12:05' },
  { name: 'Vikram Nair',  initials: 'VN', role: 'DevOps',         status: 'In Review', commScore: 74, faceMatch: true,  proxy: false, duration: '09:48' },
  { name: 'Priya Mehta',  initials: 'PM', role: 'Product Mgr',    status: 'Flagged',   commScore: 62, faceMatch: false, proxy: true,  duration: '11:30' },
]

const SLOTS = [
  { date: 'Tue Apr 8',  time: '10:00 AM', selected: false },
  { date: 'Tue Apr 8',  time: '2:00 PM',  selected: true  },
  { date: 'Wed Apr 9',  time: '11:00 AM', selected: false },
  { date: 'Thu Apr 10', time: '3:00 PM',  selected: false },
  { date: 'Fri Apr 11', time: '9:30 AM',  selected: false },
]

const TABS = ['Pre-Screening', 'Coding Challenge', 'Video Interview', 'Scheduling']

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

// ── Slot picker ───────────────────────────────────────────────────────────────
function SlotPicker({ slots, onToggle }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
      {slots.map((s, i) => (
        <div
          key={i}
          onClick={() => onToggle(i)}
          style={{
            padding: '10px 12px', borderRadius: 8, cursor: 'pointer', textAlign: 'center',
            background: s.selected ? 'rgba(79,142,247,0.15)' : 'var(--bg3)',
            border: `1px solid ${s.selected ? 'var(--accent)' : 'var(--border2)'}`,
            transition: 'all 0.15s',
          }}
        >
          <div style={{ fontSize: 11, color: s.selected ? 'var(--accent)' : 'var(--text3)', fontWeight: 600 }}>{s.date}</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: s.selected ? 'var(--accent)' : 'var(--text)', marginTop: 2 }}>{s.time}</div>
        </div>
      ))}
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function TechnicalAssessment() {
  const [tab, setTab] = useState('Pre-Screening')
  const [challenge, setChallenge] = useState(CHALLENGES[0])
  const [code, setCode] = useState(CHALLENGES[0].starterCode)
  const [running, setRunning] = useState(false)
  const [codeResult, setCodeResult] = useState(null)
  const [chatInput, setChatInput] = useState('')
  const [slots, setSlots] = useState(SLOTS)
  const [inviteSent, setInviteSent] = useState(false)
  const [generating, setGenerating] = useState(false)

  function runCode() {
    setRunning(true)
    setCodeResult(null)
    setTimeout(() => {
      setRunning(false)
      setCodeResult({
        passed: 8, total: 10,
        quality: 84,
        complexity: { time: 'O(n log n)', space: 'O(n)' },
        issues: ['Unused variable `i` on line 12', 'No error boundary for empty input'],
        plagiarism: 3,
        keystrokes: 214,
        copyPaste: 0,
      })
    }, 2000)
  }

  function generateChallenge() {
    setGenerating(true)
    setTimeout(() => {
      setChallenge(CHALLENGES[1])
      setCode(CHALLENGES[1].starterCode)
      setCodeResult(null)
      setGenerating(false)
    }, 1400)
  }

  function toggleSlot(i) {
    setSlots(s => s.map((sl, idx) => ({ ...sl, selected: idx === i })))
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
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              padding: '7px 18px', borderRadius: 7, border: 'none', cursor: 'pointer',
              fontSize: 12, fontWeight: 600, transition: 'all 0.15s',
              background: tab === t ? 'var(--accent)' : 'transparent',
              color: tab === t ? '#fff' : 'var(--text3)',
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* ── TAB: Pre-Screening ─────────────────────────────────────────────── */}
      {tab === 'Pre-Screening' && (
        <div className="grid-2">
          <div className="card" style={{ display: 'flex', flexDirection: 'column', height: 460 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div>
                <div className="card-title" style={{ margin: 0 }}>Conversational AI Pre-Screening</div>
                <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>Candidate: Ravi Kumar — Sr. Frontend Engineer</div>
              </div>
              <span style={{ fontSize: 10, fontWeight: 700, background: 'rgba(34,211,165,0.12)', color: 'var(--success)', padding: '3px 9px', borderRadius: 20, border: '1px solid rgba(34,211,165,0.2)' }}>
                ✓ All Passed
              </span>
            </div>

            {/* Chat messages */}
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, paddingRight: 4 }}>
              {PRESCREENING_CHAT.map((m, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
                  <div style={{
                    maxWidth: '80%', padding: '9px 13px', borderRadius: m.role === 'user' ? '12px 12px 4px 12px' : '12px 12px 12px 4px',
                    background: m.role === 'user' ? 'rgba(79,142,247,0.18)' : 'var(--bg3)',
                    border: `1px solid ${m.role === 'user' ? 'rgba(79,142,247,0.25)' : 'var(--border2)'}`,
                    fontSize: 12, color: 'var(--text)', lineHeight: 1.5,
                  }}>
                    {m.role === 'ai' && <span style={{ fontSize: 10, color: 'var(--accent)', fontWeight: 700, display: 'block', marginBottom: 3 }}>✦ Eva AI</span>}
                    {m.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Input row */}
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <input
                className="input-field"
                style={{ flex: 1, fontSize: 12 }}
                placeholder="Type a response…"
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
              />
              <button className="btn-primary" style={{ fontSize: 12, padding: '8px 16px' }}>Send</button>
            </div>
          </div>

          {/* Dealbreaker summary */}
          <div className="card">
            <div className="card-title">Dealbreaker Checklist</div>
            {[
              ['Work Authorization', '✓ Indian Citizen', true],
              ['Location Flexibility', '✓ Bangalore Hybrid OK', true],
              ['Expected CTC', '₹38–42L (within band)', true],
              ['Availability', 'June 1st (45-day notice)', true],
            ].map(([label, val, ok]) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border2)' }}>
                <span style={{ fontSize: 12, color: 'var(--text2)' }}>{label}</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: ok ? 'var(--success)' : 'var(--danger)' }}>{val}</span>
              </div>
            ))}

            <div style={{ marginTop: 16 }}>
              <AIInsight>
                <strong>AI Summary:</strong> No dealbreakers detected for Ravi Kumar. CTC expectation is within the approved band. Recommend proceeding to technical assessment immediately.
              </AIInsight>
            </div>

            <div style={{ marginTop: 16 }}>
              <div className="card-title">Pending Pre-Screens</div>
              {[
                ['Ananya Singh', 'AS', 'Data Scientist', 'Scheduled', 'Apr 8, 10:00 AM'],
                ['Vikram Nair',  'VN', 'DevOps',         'Pending',   'Awaiting reply'],
              ].map(([n, init, r, status, time]) => (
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

      {/* ── TAB: Coding Challenge ──────────────────────────────────────────── */}
      {tab === 'Coding Challenge' && (
        <div className="grid-2">
          {/* Left — challenge + editor */}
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
                <button
                  onClick={generateChallenge}
                  disabled={generating}
                  style={{
                    background: 'rgba(124,92,252,0.12)', color: 'var(--accent2)',
                    border: '1px solid rgba(124,92,252,0.25)', borderRadius: 8,
                    padding: '7px 13px', fontSize: 11, cursor: 'pointer', fontWeight: 600,
                    opacity: generating ? 0.7 : 1,
                  }}
                >
                  {generating ? '⟳ Generating…' : '✦ New Challenge'}
                </button>
              </div>
              <pre style={{
                background: 'var(--bg3)', border: '1px solid var(--border2)',
                borderRadius: 8, padding: '12px 14px', fontSize: 11.5,
                color: 'var(--text2)', lineHeight: 1.7, whiteSpace: 'pre-wrap',
                fontFamily: 'var(--font)', marginBottom: 0,
              }}>
                {challenge.description}
              </pre>
            </div>

            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div className="card-title" style={{ margin: 0 }}>In-Browser IDE</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <span style={{ fontSize: 11, color: 'var(--text3)', padding: '4px 0' }}>JavaScript</span>
                  <button
                    onClick={runCode}
                    disabled={running}
                    className="btn-primary"
                    style={{ fontSize: 11, padding: '6px 14px', opacity: running ? 0.7 : 1 }}
                  >
                    {running ? '⟳ Running…' : '▶ Run & Analyse'}
                  </button>
                </div>
              </div>
              <CodeEditor value={code} onChange={setCode} />
            </div>
          </div>

          {/* Right — results */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {codeResult ? (
              <>
                {/* Score */}
                <div className="card">
                  <div className="card-title">Code Quality Score</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 16 }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{
                        fontFamily: 'var(--font-d)', fontSize: 48, fontWeight: 800, lineHeight: 1,
                        color: codeResult.quality >= 80 ? 'var(--success)' : codeResult.quality >= 60 ? 'var(--warn)' : 'var(--danger)',
                      }}>
                        {codeResult.quality}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text3)' }}>/ 100</div>
                    </div>
                    <div style={{ flex: 1 }}>
                      <ProgressBar label="Test Cases Passed" pct={(codeResult.passed / codeResult.total) * 100} value={`${codeResult.passed}/${codeResult.total}`} color="var(--success)" />
                      <ProgressBar label="Code Quality" pct={codeResult.quality} color="var(--accent)" />
                    </div>
                  </div>

                  {/* Big-O */}
                  <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
                    {[['Time Complexity', codeResult.complexity.time, 'var(--accent3)'], ['Space Complexity', codeResult.complexity.space, 'var(--accent2)']].map(([l, v, c]) => (
                      <div key={l} style={{ flex: 1, background: 'var(--bg3)', borderRadius: 8, padding: '10px 12px', border: '1px solid var(--border2)' }}>
                        <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>{l}</div>
                        <div style={{ fontFamily: 'var(--font-d)', fontSize: 18, fontWeight: 700, color: c }}>{v}</div>
                      </div>
                    ))}
                  </div>

                  {/* Issues */}
                  {codeResult.issues.length > 0 && (
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>Code Issues</div>
                      {codeResult.issues.map(issue => (
                        <div key={issue} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '6px 0', borderBottom: '1px solid var(--border2)', fontSize: 12, color: 'var(--warn)' }}>
                          <span style={{ flexShrink: 0 }}>⚠</span>
                          {issue}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Anti-fraud */}
                <div className="card">
                  <div className="card-title">Anti-Fraud & Integrity</div>
                  <TrustBar label="Keystrokes recorded" value={`${codeResult.keystrokes} keystrokes`} good={true} />
                  <TrustBar label="Copy-paste events" value={`${codeResult.copyPaste} events`} good={codeResult.copyPaste === 0} />
                  <TrustBar label="Plagiarism similarity" value={`${codeResult.plagiarism}% match`} good={codeResult.plagiarism < 20} />
                  <TrustBar label="External LLM usage" value="Not detected" good={true} />
                  <TrustBar label="Tab-switch events" value="0 detected" good={true} />
                  <div style={{ marginTop: 12 }}>
                    <AIInsight>
                      <strong>Integrity Score: High.</strong> No copy-paste patterns or plagiarism signals detected. Solution was authored organically over 28 min.
                    </AIInsight>
                  </div>
                </div>

                {/* Follow-up questions */}
                <div className="card">
                  <div className="card-title">AI Follow-up Questions</div>
                  {[
                    'Walk me through why you chose a Map over a plain object for the queue.',
                    'What happens to your solution if windowMs is set to 0?',
                    'How would you extend this to support per-user rate limiting?',
                  ].map((q, i) => (
                    <div key={i} style={{ padding: '9px 0', borderBottom: '1px solid var(--border2)', fontSize: 12, color: 'var(--text2)' }}>
                      <span style={{ color: 'var(--accent)', marginRight: 8, fontWeight: 700 }}>Q{i + 1}.</span>{q}
                    </div>
                  ))}
                  <button className="btn-primary" style={{ marginTop: 14, fontSize: 12, width: '100%' }}>
                    Start AI Follow-up Session →
                  </button>
                </div>
              </>
            ) : (
              <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 340 }}>
                <div style={{ textAlign: 'center', color: 'var(--text3)' }}>
                  {running
                    ? <><div style={{ fontSize: 28, marginBottom: 12 }}>⟳</div><div style={{ fontSize: 13 }}>Analysing code — running test suite…</div></>
                    : <><div style={{ fontSize: 28, marginBottom: 12 }}>▶</div><div style={{ fontSize: 13 }}>Write your solution then click Run & Analyse</div></>
                  }
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── TAB: Video Interview ───────────────────────────────────────────── */}
      {tab === 'Video Interview' && (
        <div>
          <div className="grid-2" style={{ marginBottom: 14 }}>
            <div className="card">
              <div className="card-title">Interview Questions (AI-generated)</div>
              {[
                ['Q1', 'Describe a time you improved frontend performance significantly. What metrics did you target?'],
                ['Q2', 'How do you approach state management in a large React app with many async operations?'],
                ['Q3', 'Explain how the browser\'s event loop works and how it affects your code architecture.'],
                ['Q4', 'What\'s your strategy for code-splitting a React app with 50+ routes?'],
              ].map(([q, text]) => (
                <div key={q} style={{ padding: '10px 0', borderBottom: '1px solid var(--border2)', fontSize: 12, color: 'var(--text2)', lineHeight: 1.6 }}>
                  <span style={{ color: 'var(--accent)', fontWeight: 700, marginRight: 8 }}>{q}</span>{text}
                </div>
              ))}
            </div>
            <div className="card">
              <div className="card-title">Proxy Detection & Facial Recognition</div>
              <AIInsight style={{ marginBottom: 14 }}>
                <strong>AI Facial Recognition:</strong> Identity verified for 3 of 4 candidates. Priya Mehta flagged — face mismatch detected at 4:12 into the video.
              </AIInsight>
              <div style={{ display: 'flex', gap: 10 }}>
                {[['Identity Verified', '3', 'var(--success)'], ['Flagged', '1', 'var(--danger)'], ['Pending', '0', 'var(--text3)']].map(([l, v, c]) => (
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
                  <tr>
                    <th>Candidate</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Duration</th>
                    <th>Communication Score</th>
                    <th>Face Match</th>
                    <th>Proxy Risk</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {VIDEO_CANDIDATES.map(c => (
                    <tr key={c.name}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Avatar initials={c.initials} size={26} gradient="135deg, var(--accent2), var(--accent)" />
                          <span style={{ fontSize: 12, fontWeight: 500 }}>{c.name}</span>
                        </div>
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text3)' }}>{c.role}</td>
                      <td>
                        <span className={`badge ${c.status === 'Completed' ? 'green' : c.status === 'Flagged' ? 'red' : 'blue'}`}>
                          {c.status}
                        </span>
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text3)' }}>{c.duration}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <div style={{ width: 60, height: 4, background: 'var(--border2)', borderRadius: 2 }}>
                            <div style={{ width: `${c.commScore}%`, height: '100%', background: c.commScore >= 80 ? 'var(--success)' : 'var(--warn)', borderRadius: 2 }} />
                          </div>
                          <span style={{ fontSize: 12, fontWeight: 600, color: c.commScore >= 80 ? 'var(--success)' : 'var(--warn)' }}>{c.commScore}</span>
                        </div>
                      </td>
                      <td style={{ fontSize: 12, color: c.faceMatch ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>
                        {c.faceMatch ? '✓ Verified' : '✗ Mismatch'}
                      </td>
                      <td>
                        <span className={`badge ${c.proxy ? 'red' : 'green'}`}>{c.proxy ? 'High Risk' : 'Clean'}</span>
                      </td>
                      <td>
                        <button style={{ background: 'rgba(79,142,247,0.1)', color: 'var(--accent)', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 11, cursor: 'pointer' }}>
                          Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB: Scheduling ───────────────────────────────────────────────── */}
      {tab === 'Scheduling' && (
        <div className="grid-2">
          <div className="card">
            <div className="card-title">Recruiter Availability Slots</div>
            <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 14 }}>
              Select slots to share with the candidate. They'll pick one and a calendar invite is auto-generated.
            </div>
            <SlotPicker slots={slots} onToggle={toggleSlot} />
            <div style={{ marginTop: 16 }}>
              <div className="card-title">Meeting Platform</div>
              <div style={{ display: 'flex', gap: 8 }}>
                {['Microsoft Teams', 'Zoom', 'Google Meet'].map(p => (
                  <button
                    key={p}
                    style={{
                      flex: 1, padding: '9px 8px', borderRadius: 8, cursor: 'pointer', fontSize: 11, fontWeight: 600,
                      background: p === 'Microsoft Teams' ? 'rgba(79,142,247,0.15)' : 'var(--bg3)',
                      border: `1px solid ${p === 'Microsoft Teams' ? 'var(--accent)' : 'var(--border2)'}`,
                      color: p === 'Microsoft Teams' ? 'var(--accent)' : 'var(--text3)',
                    }}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <button
              className="btn-primary"
              style={{ marginTop: 16, width: '100%', fontSize: 12 }}
              onClick={() => setInviteSent(true)}
              disabled={inviteSent}
            >
              {inviteSent ? '✓ Invite Sent to All Parties' : '→ Send Availability & Generate Link'}
            </button>
          </div>

          <div className="card">
            <div className="card-title">Scheduled Interviews</div>
            {[
              { name: 'Ravi Kumar',   initials: 'RK', role: 'Sr. Frontend',   date: 'Apr 8, 2:00 PM',  platform: 'Teams',  status: 'Confirmed' },
              { name: 'Ananya Singh', initials: 'AS', role: 'Data Scientist', date: 'Apr 9, 11:00 AM', platform: 'Zoom',   status: 'Pending' },
              { name: 'Vikram Nair',  initials: 'VN', role: 'DevOps',         date: 'Apr 10, 3:00 PM', platform: 'Teams',  status: 'Pending' },
            ].map(s => (
              <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 0', borderBottom: '1px solid var(--border2)' }}>
                <Avatar initials={s.initials} size={30} gradient="135deg, var(--accent), var(--accent2)" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>{s.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>{s.role} · {s.date}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span className={`badge ${s.status === 'Confirmed' ? 'green' : 'orange'}`}>{s.status}</span>
                  <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 3 }}>{s.platform}</div>
                </div>
              </div>
            ))}

            <div style={{ marginTop: 16 }}>
              <AIInsight>
                <strong>AI Scheduler:</strong> Bi-directional calendar sync active. Teams links auto-generated on slot confirmation. All parties notified via email + calendar invite.
              </AIInsight>
            </div>

            <div style={{ marginTop: 14 }}>
              <div className="card-title">Sync Status</div>
              {[
                ['Google Calendar', '✓ Connected', 'var(--success)'],
                ['Microsoft Outlook', '✓ Connected', 'var(--success)'],
                ['Microsoft Teams', '✓ Active', 'var(--success)'],
                ['Zoom', '✓ Active', 'var(--success)'],
              ].map(([l, v, c]) => (
                <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--border2)' }}>
                  <span style={{ fontSize: 12, color: 'var(--text2)' }}>{l}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: c }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
