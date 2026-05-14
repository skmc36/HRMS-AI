import emailjs from '@emailjs/browser'

// ─── EmailJS config ───────────────────────────────────────────────────────────
const SERVICE_ID      = (import.meta.env.VITE_EMAILJS_SERVICE_ID  || 'service_glmwmuj').trim()
const TEMPLATE_ID     = (import.meta.env.VITE_EMAILJS_TEMPLATE_ID || 'template_anc9lxh').trim()
const PUBLIC_KEY      = (import.meta.env.VITE_EMAILJS_PUBLIC_KEY  || 'Xf5ViOMh1QOxitnjQ').trim()
const COMPANY_EMAIL   = (import.meta.env.VITE_COMPANY_EMAIL       || 'Hr@eversoftit.com').trim()
const COMPANY_NAME    = (import.meta.env.VITE_COMPANY_NAME        || 'Eversoft').trim()
const COMPANY_LOGO_URL = (import.meta.env.VITE_COMPANY_LOGO_URL   || '').trim()

try { emailjs.init({ publicKey: PUBLIC_KEY }) } catch(e) { console.warn('[EmailJS] init:', e) }

/**
 * Build the HTML button snippet to embed inside the EmailJS template.
 * The template must have {{{meeting_link}}} (triple-brace) for the button to render.
 */
function buildButtonHtml(portalUrl) {
  return `<div style="text-align:center;margin:28px 0 16px;">
  <a href="${portalUrl}" target="_blank" rel="noreferrer noopener"
     style="display:inline-block;background:linear-gradient(135deg,#4f8ef7,#a855f7);color:#ffffff;font-size:16px;font-weight:800;text-decoration:none;padding:18px 52px;border-radius:12px;letter-spacing:0.2px;font-family:Arial,sans-serif;">
    🛡️&nbsp;&nbsp;Start My AI Interview
  </a>
</div>
<div style="text-align:center;margin:0 0 8px;">
  <a href="${portalUrl}"
     style="color:#94a3b8;font-size:12px;font-family:Arial,sans-serif;word-break:break-all;text-decoration:none;">
    ${portalUrl}
  </a>
</div>`
}

/**
 * Build a standalone HTML email for AI interview invite.
 * Single prominent CTA, 2-column checklist, hiring manager details, "how it works" blurb.
 */
export function buildAIInviteHtml({ toName, role, date, time, duration, interviewer, hiringManager, portalUrl, notes }) {
  const hmName = hiringManager || interviewer || 'Eversoft HR Team'
  return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:'Segoe UI',Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:32px 16px;">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;max-width:600px;width:100%;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

  <!-- Header -->
  <tr>
    <td style="background:linear-gradient(135deg,#4f8ef7 0%,#a855f7 100%);padding:32px 40px 24px;text-align:center;">
      ${COMPANY_LOGO_URL ? `<img src="${COMPANY_LOGO_URL}" alt="${COMPANY_NAME} logo" width="120" style="display:block;margin:0 auto 14px;max-width:100%;height:auto;" />` : ''}
      <div style="font-size:40px;line-height:1;margin-bottom:12px;">🛡️</div>
      <div style="color:#ffffff;font-size:24px;font-weight:800;letter-spacing:-0.5px;margin-bottom:6px;">Your AI Interview is Ready</div>
      <div style="color:rgba(255,255,255,0.85);font-size:13px;">Powered by Eva · ${COMPANY_NAME} AI Technical Recruiter</div>
    </td>
  </tr>

  <!-- Body -->
  <tr>
    <td style="padding:36px 40px 0;">
      <p style="color:#1e293b;font-size:16px;margin:0 0 6px;font-weight:700;">Hello ${toName}! 👋</p>
      <p style="color:#475569;font-size:14px;line-height:1.7;margin:0 0 28px;">
        Your AI interview is ready — click the button below to start your screening for the
        <strong style="color:#1e293b;">${role}</strong> role at ${COMPANY_NAME}.
      </p>

      <!-- Single CTA button -->
      <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:32px;">
        <tr><td align="center" style="padding-bottom:14px;">
          <a href="${portalUrl}" target="_blank" rel="noreferrer noopener"
             style="display:inline-block;background:linear-gradient(135deg,#4f8ef7,#a855f7);color:#ffffff;font-size:17px;font-weight:800;text-decoration:none;padding:18px 56px;border-radius:12px;letter-spacing:0.2px;font-family:Arial,sans-serif;">
            🛡️ &nbsp;Start My AI Interview
          </a>
        </td></tr>
        <tr><td align="center">
          <a href="${portalUrl}" style="font-size:12px;color:#94a3b8;word-break:break-all;text-decoration:none;">${portalUrl}</a>
        </td></tr>
      </table>

      <!-- Before you begin checklist (2-column) -->
      <div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;padding:18px 22px;margin-bottom:24px;">
        <div style="font-size:13px;font-weight:700;color:#0369a1;margin-bottom:12px;">✅ Before you begin</div>
        <table cellpadding="0" cellspacing="0" style="width:100%;">
          <tr>
            <td style="padding:6px 0;width:50%;vertical-align:top;"><span style="color:#475569;font-size:13px;">🤫 &nbsp;<strong>Quiet</strong>, well-lit space</span></td>
            <td style="padding:6px 0;width:50%;vertical-align:top;"><span style="color:#475569;font-size:13px;">📷 &nbsp;Working <strong>webcam</strong></span></td>
          </tr>
          <tr>
            <td style="padding:6px 0;vertical-align:top;"><span style="color:#475569;font-size:13px;">🎤 &nbsp;Working <strong>microphone</strong></span></td>
            <td style="padding:6px 0;vertical-align:top;"><span style="color:#475569;font-size:13px;">🌐 &nbsp;<strong>Chrome</strong> or <strong>Edge</strong> browser</span></td>
          </tr>
          <tr>
            <td style="padding:6px 0;vertical-align:top;" colspan="2"><span style="color:#475569;font-size:13px;">📶 &nbsp;Stable <strong>internet connection</strong> (avoid VPN)</span></td>
          </tr>
        </table>
      </div>

      <!-- Interview details -->
      <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;margin-bottom:24px;">
        <tr><td style="padding:20px 24px;">
          <table width="100%" cellpadding="6" cellspacing="0">
            ${date ? `<tr>
              <td style="color:#64748b;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.6px;width:110px;">📅 Date</td>
              <td style="color:#1e293b;font-size:14px;font-weight:600;">${date}</td>
            </tr>` : ''}
            ${time ? `<tr>
              <td style="color:#64748b;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.6px;">⏰ Time</td>
              <td style="color:#1e293b;font-size:14px;font-weight:600;">${time}</td>
            </tr>` : ''}
            <tr>
              <td style="color:#64748b;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.6px;">⏱ Duration</td>
              <td style="color:#1e293b;font-size:14px;font-weight:600;">${duration || '10–12 minutes'}</td>
            </tr>
            <tr>
              <td style="color:#64748b;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.6px;">🛡️ Platform</td>
              <td style="color:#a855f7;font-size:14px;font-weight:700;">Eva AI Interview</td>
            </tr>
            <tr>
              <td style="color:#64748b;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.6px;">👤 Managed by</td>
              <td style="color:#1e293b;font-size:14px;font-weight:600;">${hmName}</td>
            </tr>
          </table>
        </td></tr>
      </table>

      <!-- How it works -->
      <div style="background:#faf5ff;border:1px solid #e9d5ff;border-radius:10px;padding:16px 20px;margin-bottom:24px;">
        <div style="font-size:12px;font-weight:700;color:#7c3aed;margin-bottom:8px;text-transform:uppercase;letter-spacing:0.5px;">💡 How it works</div>
        <div style="color:#475569;font-size:13px;line-height:1.9;">
          Eva will ask you <strong>5 questions</strong> in voice — Icebreaker → Technical → Problem Solving → Behavioral → Screening Check.<br/>
          Speak clearly and in your own words.
          <strong style="color:#059669;">Candidates scoring 80+ are recommended for client submittal.</strong>
        </div>
      </div>

      ${notes ? `<div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:8px;padding:14px 18px;margin-bottom:24px;color:#92400e;font-size:13px;line-height:1.6;"><strong>📝 Note:</strong> ${notes}</div>` : ''}
    </td>
  </tr>

  <!-- Footer -->
  <tr>
    <td style="background:#f8fafc;padding:24px 40px;border-top:1px solid #e2e8f0;text-align:center;">
      <div style="color:#64748b;font-size:12px;line-height:1.8;">
        <strong style="color:#1e293b;">${hmName}</strong><br>
        talent@eversoft.io &nbsp;·&nbsp; eversoftit.com<br>
        <span style="font-size:11px;color:#94a3b8;">If you have questions, reply to this email.</span>
      </div>
    </td>
  </tr>

</table>
</td></tr>
</table>
</body>
</html>`
}

/**
 * Send interview invite using EmailJS.
 */
function stripHtml(html) {
  return html.replace(/<style[\s\S]*?<\/style>/gi, '')
             .replace(/<[^>]+>/g, ' ')
             .replace(/\s+/g, ' ')
             .trim()
}

export async function sendInterviewEmail({
  toName, toEmail, role, date, time, platform,
  meetingLink, interviewer, hiringManager, duration, notes, subject, body, htmlBody
}) {
  if (!SERVICE_ID || !TEMPLATE_ID || !PUBLIC_KEY) {
    return { ok: false, error: 'EmailJS credentials not configured in .env.local' }
  }
  if (!toEmail) {
    return { ok: false, error: 'Recipient email is missing' }
  }

  const isAI        = platform === 'Eva AI Interview' || !!htmlBody
  const buttonHtml  = meetingLink ? buildButtonHtml(meetingLink) : ''
  const finalHtml   = htmlBody || body || ''
  const finalText   = htmlBody ? stripHtml(htmlBody) : (body || '')

  const templateParams = {
    to_name:          toName       || 'Candidate',
    to_email:         toEmail.trim(),
    subject:          subject      || 'Interview Invitation',
    message:          finalText,
    body:             finalText,
    email_body:       finalText,
    invite_body:      finalText,
    plain_message:    finalText,
    message_html:     finalHtml,
    html_message:     finalHtml,
    html_body:        finalHtml,
    invite_html:      finalHtml,
    html:             finalHtml,
    meeting_link:     meetingLink || '',
    meeting_link_html: buttonHtml,
    button_html:      buttonHtml,
    cta_button:       buttonHtml,
    role:             role         || '',
    interview_date:   date         || '',
    interview_time:   time         || '',
    platform:         isAI ? 'Eva AI Interview' : (platform || ''),
    interviewer:      interviewer  || 'HR Team',
    hiring_manager:   hiringManager || interviewer || 'HR Team',
    duration:         duration     || '10–12 min',
    notes:            notes        || '',
    company:          COMPANY_NAME,
    company_name:     COMPANY_NAME,
    company_logo_url: COMPANY_LOGO_URL,
    logo_url:         COMPANY_LOGO_URL,
    reply_to:         COMPANY_EMAIL,
  }

  console.log('[EmailJS] Sending to:', toEmail, '| Platform:', platform)

  try {
    const response = await emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY)
    console.log('[EmailJS] Success:', response.status, response.text)
    return { ok: true }
  } catch (err) {
    const errMsg = err?.text || err?.message || JSON.stringify(err) || 'Unknown'
    console.error('[EmailJS] Failed:', err?.status, errMsg, err)
    return { ok: false, error: `EmailJS ${err?.status || ''}: ${errMsg}` }
  }
}
