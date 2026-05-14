const JOBS_ENDPOINT = '/api/jobs'

async function parseResponse(response) {
  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    const message = payload?.message || 'Request failed'
    throw new Error(message)
  }

  return payload
}

export async function fetchJobs() {
  const response = await fetch(JOBS_ENDPOINT)
  return parseResponse(response)
}

export async function createJob(job) {
  const response = await fetch(JOBS_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(job),
  })

  return parseResponse(response)
}
