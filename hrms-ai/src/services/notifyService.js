import emailjs from '@emailjs/browser'

// ─── EmailJS config (set in .env.local) ────────────────────────────────────
const SERVICE_ID  = import.meta.env.VITE_EMAILJS_SERVICE_ID || 'service_glmwmuj'
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || 'template_anc9lxh'
const PUBLIC_KEY  = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || 'Xf5ViOMh1QOxitnjQ'
const PRIVATE_KEY = import.meta.env.VITE_EMAILJS_PRIVATE_KEY || 'uc1Vf3k1bTa9BuajtQEa6' // Not used in client-side code, but defined for completeness
const COMPANY_EMAIL = import.meta.env.VITE_COMPANY_EMAIL || 'Hr@eversoftit.com'

/**
 * Send interview invite email via EmailJS.
 * Returns { ok: true } on success, { ok: false, error } on failure.
 */
export async function sendInterviewEmail({ toName, toEmail, role, date, time, platform, meetingLink, interviewer, duration, notes, subject, body, message }) {
  if (!SERVICE_ID || !TEMPLATE_ID || !PUBLIC_KEY) {
    return { ok: false, error: 'EmailJS credentials not configured in .env.local' }
  }

  const templateParams = {
    to_name:      toName,
    to_email:     toEmail,
    subject,
    message:       message || body,
    body,
    invite_subject: subject,
    invite_body:    body,
    email_subject:  subject,
    email_body:     body,
    role,
    interview_date: date,
    interview_time: time,
    platform,
    meeting_link:   meetingLink,
    interviewer:    interviewer || 'HR Team',
    duration:       duration    || '45 min',
    notes:          notes       || 'Please join 5 minutes early.',
    company:        'Eversoft',
    reply_to:       COMPANY_EMAIL,
  }

  try {
    await emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY)
    return { ok: true }
  } catch (err) {
    console.error('EmailJS error:', err)
    return { ok: false, error: err?.text || err?.message || 'Unknown error' }
  }
}

