const INTERVIEWS_ENDPOINT = '/api/interviews'

async function parseResponse(response) {
  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    const message = payload?.message || 'Request failed'
    throw new Error(message)
  }

  return payload
}

export async function fetchInterviews() {
  const response = await fetch(INTERVIEWS_ENDPOINT)
  return parseResponse(response)
}

export async function createInterview(interview) {
  const response = await fetch(INTERVIEWS_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(interview),
  })

  return parseResponse(response)
}
