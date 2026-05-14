const RESUME_SCORES_ENDPOINT = '/api/resume-scores'

async function parseResponse(response) {
  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    const message = payload?.message || 'Request failed'
    throw new Error(message)
  }

  return payload
}

export async function fetchResumeScores() {
  const response = await fetch(RESUME_SCORES_ENDPOINT)
  return parseResponse(response)
}

export async function createResumeScore(candidate) {
  const response = await fetch(RESUME_SCORES_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(candidate),
  })

  return parseResponse(response)
}
