const WHATSAPP_CONTACT_URL = 'https://wa.me/919016546909?text=Hello%20Akshar%20Academy%2C%20I%20would%20like%20to%20enquire%20about%20admissions%20and%20a%20free%20demo%20class.';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function phoneHref(phone) {
  const digits = String(phone ?? '').replace(/\D/g, '');
  if (!digits) return '';
  return `tel:${digits.startsWith('91') && digits.length === 12 ? `+${digits}` : digits.length === 10 ? `+91${digits}` : `+${digits}`}`;
}

function whatsappReplyUrl(phone, name, referenceId) {
  const digits = String(phone ?? '').replace(/\D/g, '');
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  if (normalized.length < 10) return '';
  const text = encodeURIComponent(`Hello ${name}, thank you for your Akshar Academy enquiry (${referenceId}). When is a good time to confirm your demo class?`);
  return `https://wa.me/${normalized}?text=${text}`;
}

function renderEmailShell({title, headerTag, headerTitle, headerSubtitle, bodyHtml, footerHtml}) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#F8F7FA;font-family:'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#16102B;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F8F7FA;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#FFFFFF;border:1px solid #E5E3EE;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="background-color:#16102B;padding:28px 32px;border-bottom:3px solid #D1211A;">
              <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#FF8A84;">${escapeHtml(headerTag)}</p>
              <h1 style="margin:8px 0 0;font-size:24px;line-height:1.25;font-weight:700;color:#FFFFFF;">${escapeHtml(headerTitle)}</h1>
              ${headerSubtitle ? `<p style="margin:8px 0 0;font-size:13px;line-height:1.5;color:#CBD5E1;">${escapeHtml(headerSubtitle)}</p>` : ''}
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="background-color:#F3EFFB;padding:20px 32px;border-top:1px solid #E5E3EE;">
              ${footerHtml}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildAdminNotificationEmail(enquiry, env) {
  const received = new Date(enquiry.createdAt).toLocaleString('en-IN', {timeZone: 'Asia/Kolkata'});
  const subject = `New admission enquiry — ${enquiry.referenceId}`;
  const text = [
    'New admission enquiry',
    `Reference: ${enquiry.referenceId}`,
    `Received (IST): ${received}`,
    '',
    `Name: ${enquiry.name}`,
    `Mobile: ${enquiry.phone}`,
    `Email: ${enquiry.email || 'Not provided'}`,
    `Class: ${enquiry.selectedClass}`,
    `Preferred demo slot: ${enquiry.demoSlot}`,
    '',
    'Message:',
    enquiry.message || 'No message provided',
    '',
    env.APP_ORIGIN ? `Manage enquiries: ${env.APP_ORIGIN}/admin` : 'Manage this enquiry in the admin panel.',
  ].join('\n');

  const safeName = escapeHtml(enquiry.name);
  const safeRef = escapeHtml(enquiry.referenceId);
  const safeClass = escapeHtml(enquiry.selectedClass);
  const safeSlot = escapeHtml(enquiry.demoSlot);
  const safePhone = escapeHtml(enquiry.phone);
  const safeEmail = enquiry.email ? escapeHtml(enquiry.email) : '';
  const safeMessage = enquiry.message ? escapeHtml(enquiry.message) : '';
  const telLink = phoneHref(enquiry.phone);
  const waLink = whatsappReplyUrl(enquiry.phone, enquiry.name, enquiry.referenceId);
  const adminUrl = env.APP_ORIGIN ? `${env.APP_ORIGIN}/admin` : '';

  const bodyHtml = `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F8F7FA;border:1px solid #E5E3EE;border-radius:12px;">
      <tr>
        <td style="padding:20px 22px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
            <tr>
              <td>
                <p style="margin:0;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.08em;color:#64748B;">Reference ID</p>
                <p style="margin:4px 0 0;font-family:'IBM Plex Mono',ui-monospace,SFMono-Regular,Menlo,monospace;font-size:18px;font-weight:700;color:#462B87;">${safeRef}</p>
              </td>
              <td align="right" style="vertical-align:top;">
                <span style="display:inline-block;padding:5px 10px;border-radius:999px;background-color:#F3EFFB;border:1px solid #D6C7FF;font-size:11px;font-weight:700;color:#462B87;">${safeClass}</span>
              </td>
            </tr>
          </table>

          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top:16px;border-top:1px solid #E5E3EE;padding-top:14px;">
            <tr>
              <td width="50%" style="padding:8px 8px 8px 0;vertical-align:top;">
                <p style="margin:0;font-size:11px;color:#64748B;">Student / Parent</p>
                <p style="margin:4px 0 0;font-size:15px;font-weight:700;color:#16102B;">${safeName}</p>
              </td>
              <td width="50%" style="padding:8px 0 8px 8px;vertical-align:top;">
                <p style="margin:0;font-size:11px;color:#64748B;">Preferred Demo Slot</p>
                <p style="margin:4px 0 0;font-size:14px;font-weight:600;color:#D1211A;">${safeSlot}</p>
              </td>
            </tr>
            <tr>
              <td width="50%" style="padding:8px 8px 8px 0;vertical-align:top;">
                <p style="margin:0;font-size:11px;color:#64748B;">Mobile Number</p>
                <p style="margin:4px 0 0;font-family:'IBM Plex Mono',ui-monospace,SFMono-Regular,Menlo,monospace;font-size:14px;font-weight:600;color:#16102B;">
                  ${telLink ? `<a href="${escapeHtml(telLink)}" style="color:#462B87;text-decoration:none;">${safePhone}</a>` : safePhone}
                </p>
              </td>
              <td width="50%" style="padding:8px 0 8px 8px;vertical-align:top;">
                <p style="margin:0;font-size:11px;color:#64748B;">Email Address</p>
                <p style="margin:4px 0 0;font-size:14px;font-weight:600;color:#16102B;">
                  ${safeEmail ? `<a href="mailto:${safeEmail}" style="color:#462B87;text-decoration:none;">${safeEmail}</a>` : '<span style="color:#94A3B8;font-weight:400;">Not provided</span>'}
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <div style="margin-top:20px;padding:16px 20px;border-left:3px solid #462B87;background-color:#F8F7FA;border-radius:0 10px 10px 0;">
      <p style="margin:0;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#462B87;">Enquiry Note</p>
      <p style="margin:6px 0 0;font-size:14px;line-height:1.6;color:#334155;">${safeMessage || '<span style="color:#94A3B8;">No message provided.</span>'}</p>
    </div>

    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-top:26px;">
      <tr>
        ${telLink ? `<td style="border-radius:10px;background-color:#462B87;"><a href="${escapeHtml(telLink)}" style="display:inline-block;padding:12px 18px;font-size:13px;font-weight:600;color:#FFFFFF;text-decoration:none;">Call Applicant</a></td><td width="10"></td>` : ''}
        ${waLink ? `<td style="border-radius:10px;background-color:#15803D;"><a href="${escapeHtml(waLink)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:12px 18px;font-size:13px;font-weight:600;color:#FFFFFF;text-decoration:none;">Reply on WhatsApp</a></td><td width="10"></td>` : ''}
        ${adminUrl ? `<td style="border-radius:10px;border:1px solid #E5E3EE;background-color:#FFFFFF;"><a href="${escapeHtml(adminUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:12px 18px;font-size:13px;font-weight:600;color:#16102B;text-decoration:none;">Open Admin Inbox</a></td>` : ''}
      </tr>
    </table>`;

  const footerHtml = `
    <p style="margin:0;font-size:12px;font-weight:600;color:#462B87;">Akshar Academy Admissions Desk</p>
    <p style="margin:4px 0 0;font-size:12px;line-height:1.5;color:#475569;">
      Received on ${escapeHtml(received)} (IST)${adminUrl ? ` · <a href="${escapeHtml(adminUrl)}" style="color:#462B87;text-decoration:underline;">Manage in Admin</a>` : ''}
    </p>`;

  const html = renderEmailShell({
    title: subject,
    headerTag: 'Admissions Desk · New Lead',
    headerTitle: `${enquiry.name} requested a demo.`,
    headerSubtitle: `${enquiry.selectedClass} · ${enquiry.demoSlot}`,
    bodyHtml,
    footerHtml,
  });

  return {subject, text, html};
}

export function buildUserConfirmationEmail(enquiry, env) {
  const safeName = escapeHtml(enquiry.name);
  const safeRef = escapeHtml(enquiry.referenceId);
  const safeClass = escapeHtml(enquiry.selectedClass);
  const safeSlot = escapeHtml(enquiry.demoSlot);
  const safePhone = escapeHtml(enquiry.phone);
  const safeMessage = enquiry.message ? escapeHtml(enquiry.message) : '';
  const campusUrl = env.APP_ORIGIN || 'https://aksharacademy.mirayatech.in';

  const subject = `Demo Class Request Received (${enquiry.referenceId}) — Akshar Academy`;

  const text = [
    `Hello ${enquiry.name},`,
    '',
    'Thank you for reaching out to Akshar Academy. We have received your free demo class & admission enquiry.',
    '',
    `Reference ID: ${enquiry.referenceId}`,
    `Selected Class: ${enquiry.selectedClass}`,
    `Preferred Demo Slot: ${enquiry.demoSlot}`,
    `Contact Mobile: ${enquiry.phone}`,
    ...(enquiry.message ? [`Your Note: ${enquiry.message}`] : []),
    '',
    'What happens next:',
    '1. Our academic coordinator will call you shortly to confirm your demo batch timing.',
    '2. Attend a live 45-minute concept session with our senior faculty.',
    '3. Follow up with a 15-minute parent-mentor discussion on study plan and batch fit.',
    '',
    'Campus & Contact:',
    '2225, Shraddha Society, Near Ambikanagar, Gotri Road, Vadodara, Gujarat 390021',
    'Phone: +91 90165 46909 · Mon–Sat, 9:00 AM – 7:00 PM',
    `Website: ${campusUrl}`,
    '',
    'Warm regards,',
    'Akshar Academy Admissions Team',
  ].join('\n');

  const bodyHtml = `
    <p style="margin:0 0 14px;font-size:16px;line-height:1.6;color:#16102B;">Hello <strong>${safeName}</strong>,</p>
    <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#475569;">
      Thank you for contacting Akshar Academy. Your request for a free live demo class and academic counselling has been logged. Our coordinator will call you shortly to confirm your slot.
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F8F7FA;border:1px solid #E5E3EE;border-radius:12px;">
      <tr>
        <td style="padding:20px 22px;">
          <p style="margin:0 0 4px;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.08em;color:#64748B;">Enquiry Reference</p>
          <p style="margin:0 0 16px;font-family:'IBM Plex Mono',ui-monospace,SFMono-Regular,Menlo,monospace;font-size:18px;font-weight:700;color:#462B87;">${safeRef}</p>

          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-top:1px solid #E5E3EE;padding-top:14px;">
            <tr>
              <td width="50%" style="padding:8px 8px 8px 0;vertical-align:top;">
                <p style="margin:0;font-size:11px;color:#64748B;">Selected Class</p>
                <p style="margin:4px 0 0;font-size:14px;font-weight:600;color:#16102B;">${safeClass}</p>
              </td>
              <td width="50%" style="padding:8px 0 8px 8px;vertical-align:top;">
                <p style="margin:0;font-size:11px;color:#64748B;">Preferred Demo Slot</p>
                <p style="margin:4px 0 0;font-size:14px;font-weight:600;color:#16102B;">${safeSlot}</p>
              </td>
            </tr>
            <tr>
              <td colspan="2" style="padding:8px 0 0;vertical-align:top;">
                <p style="margin:0;font-size:11px;color:#64748B;">Contact Mobile</p>
                <p style="margin:4px 0 0;font-family:'IBM Plex Mono',ui-monospace,SFMono-Regular,Menlo,monospace;font-size:14px;font-weight:600;color:#16102B;">${safePhone}</p>
              </td>
            </tr>
            ${safeMessage ? `
            <tr>
              <td colspan="2" style="padding:12px 0 0;vertical-align:top;">
                <p style="margin:0;font-size:11px;color:#64748B;">Your Note</p>
                <p style="margin:4px 0 0;font-size:13px;line-height:1.5;color:#334155;">${safeMessage}</p>
              </td>
            </tr>` : ''}
          </table>
        </td>
      </tr>
    </table>

    <h2 style="margin:28px 0 12px;font-size:15px;font-weight:700;color:#16102B;">What happens in your Free Demo Class?</h2>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
      <tr>
        <td style="padding:6px 0;font-size:14px;line-height:1.55;color:#475569;">
          <strong style="color:#D1211A;font-family:'IBM Plex Mono',monospace;">01.</strong> Attend a live 45-minute concept session in your target subject.
        </td>
      </tr>
      <tr>
        <td style="padding:6px 0;font-size:14px;line-height:1.55;color:#475569;">
          <strong style="color:#D1211A;font-family:'IBM Plex Mono',monospace;">02.</strong> Review sample chapter worksheets, formula notes, and mock papers.
        </td>
      </tr>
      <tr>
        <td style="padding:6px 0;font-size:14px;line-height:1.55;color:#475569;">
          <strong style="color:#D1211A;font-family:'IBM Plex Mono',monospace;">03.</strong> 15-minute parent-mentor discussion on study plan and batch fit.
        </td>
      </tr>
    </table>

    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-top:26px;">
      <tr>
        <td style="border-radius:10px;background-color:#15803D;">
          <a href="${WHATSAPP_CONTACT_URL}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:12px 20px;font-size:14px;font-weight:600;color:#FFFFFF;text-decoration:none;">Chat on WhatsApp</a>
        </td>
        <td width="12"></td>
        <td style="border-radius:10px;border:1px solid #E5E3EE;background-color:#FFFFFF;">
          <a href="tel:+919016546909" style="display:inline-block;padding:12px 20px;font-size:14px;font-weight:600;color:#462B87;text-decoration:none;">Call +91 90165 46909</a>
        </td>
      </tr>
    </table>`;

  const footerHtml = `
    <p style="margin:0;font-size:12px;font-weight:600;color:#462B87;">Akshar Academy · Classes 5–12 (GSEB &amp; CBSE)</p>
    <p style="margin:6px 0 0;font-size:12px;line-height:1.5;color:#475569;">
      2225, Shraddha Society, Near Ambikanagar, Gotri Road, Vadodara, Gujarat 390021<br />
      Mon–Sat · 9:00 AM – 7:00 PM · <a href="${escapeHtml(campusUrl)}" style="color:#462B87;text-decoration:underline;">Visit Website</a>
    </p>`;

  const html = renderEmailShell({
    title: subject,
    headerTag: 'Akshar Academy · Vadodara',
    headerTitle: 'We’ve received your enquiry.',
    bodyHtml,
    footerHtml,
  });

  return {subject, text, html};
}
