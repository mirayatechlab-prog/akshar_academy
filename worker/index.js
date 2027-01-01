import defaultContent from '../src/data/defaultContent.json' with { type: 'json' };
import options from '../src/data/enquiryOptions.json' with { type: 'json' };
import { buildAdminNotificationEmail, buildUserConfirmationEmail } from '../server/email-templates.js';
import { createTurnstileVerifier } from '../server/turnstile.js';
import { fetchGooglePlaceReviews } from '../server/google-reviews.js';

const validEmail = (value) =>
  typeof value === 'string' &&
  value.length <= 254 &&
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$/i.test(value);

function json(status, body, cacheControl = 'no-store') {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': cacheControl,
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

function validateEnquiryPayload(input) {
  const errors = {};
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, status: 400, error: 'Invalid enquiry.' };
  }
  const values = {};
  for (const key of ['name', 'phone', 'email', 'selectedClass', 'demoSlot', 'message']) {
    values[key] = typeof input[key] === 'string' ? input[key].trim() : '';
  }
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(input.submissionId || '')) {
    errors.form = 'Refresh the page and try again.';
  }
  if (values.name.length < 2 || values.name.length > 100 || /[\r\n\x00-\x1f]/.test(values.name)) {
    errors.name = 'Enter a name between 2 and 100 characters.';
  }
  if (!/^(?:\+91[\s-]?)?[6-9][0-9\s-]{9,14}$/.test(values.phone) || !/^(?:91)?[6-9]\d{9}$/.test(values.phone.replace(/\D/g, ''))) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number, optionally with +91.';
  }
  if (values.email && !validEmail(values.email)) {
    errors.email = 'Enter a valid email address or leave blank.';
  }
  if (!options.classes.includes(values.selectedClass)) {
    errors.selectedClass = 'Select a valid class.';
  }
  if (!options.demoSlots.includes(values.demoSlot)) {
    errors.demoSlot = 'Select an available demo slot.';
  }
  if (values.message.length < 5 || values.message.length > 500 || values.message.includes('\0')) {
    errors.message = 'Enter your school, subjects, or question (5–500 characters).';
  }
  if (input.website) {
    errors.form = 'Unable to submit this enquiry.';
  }
  if (Object.keys(errors).length) {
    return { ok: false, status: 400, error: 'Please check the enquiry details.', fields: errors };
  }
  return { ok: true, values };
}

function generateReferenceId() {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  return `AK-${hex}`;
}

async function sendViaResend({ fetchImpl, resendKey, from, to, replyTo, subject, text, html, idempotencyKey }) {
  const response = await fetchImpl('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendKey}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': idempotencyKey,
    },
    body: JSON.stringify({
      from: `Akshar Academy Admissions <${from}>`,
      to: [to],
      ...(replyTo ? { reply_to: replyTo } : {}),
      subject,
      text,
      ...(html ? { html } : {}),
    }),
    signal: AbortSignal.timeout(10000),
  });
  return response;
}

export function createWorkerHandler(fetchImpl = fetch) {
  return {
    async fetch(request, env) {
      const url = new URL(request.url);
      const path = url.pathname;

      if (path === '/api/content' && request.method === 'GET') {
        return json(200, { content: defaultContent, revision: 'static' });
      }

      if (path === '/api/google-reviews' && request.method === 'GET') {
        const result = await fetchGooglePlaceReviews(env, fetchImpl);
        return json(
          200,
          result.data,
          result.live ? 'public, max-age=600, s-maxage=3600' : 'no-store'
        );
      }

      if (path === '/api/enquiries' && request.method === 'POST') {
        const origin = request.headers.get('origin');
        const allowedOrigin = env.APP_ORIGIN || url.origin;
        if (origin && origin !== allowedOrigin) {
          return json(403, { error: 'Request origin rejected.' });
        }

        let payload;
        try {
          payload = await request.json();
        } catch {
          return json(400, { error: 'Invalid request body.' });
        }

        const turnstile = createTurnstileVerifier(env, fetchImpl);
        if (turnstile.enabled) {
          const cfIp = request.headers.get('cf-connecting-ip')?.split(',')[0].trim() || '';
          const check = await turnstile.verify(payload?.turnstileToken, cfIp);
          if (!check.ok) {
            return json(400, { error: check.error, fields: { turnstile: check.error } });
          }
        }

        const validated = validateEnquiryPayload(payload);
        if (!validated.ok) {
          return json(validated.status, { error: validated.error, fields: validated.fields });
        }

        const resendKey = env.RESEND_API_KEY?.trim() || '';
        const resendFrom = env.RESEND_FROM || env.MAIL_FROM || '';
        const to = env.ENQUIRY_EMAIL || '';
        if (!resendKey || !validEmail(resendFrom) || !validEmail(to)) {
          return json(503, { error: 'Email service is not configured.' });
        }

        const enquiry = {
          ...validated.values,
          referenceId: generateReferenceId(),
          createdAt: new Date().toISOString(),
        };

        const adminEmail = buildAdminNotificationEmail(enquiry, env);
        const adminRes = await sendViaResend({
          fetchImpl,
          resendKey,
          from: resendFrom,
          to,
          replyTo: enquiry.email || undefined,
          subject: adminEmail.subject,
          text: adminEmail.text,
          html: adminEmail.html,
          idempotencyKey: enquiry.referenceId,
        });
        if (!adminRes.ok) {
          return json(502, { error: 'Unable to send your enquiry right now. Please try again or contact us on WhatsApp.' });
        }

        if (validEmail(enquiry.email)) {
          const userEmail = buildUserConfirmationEmail(enquiry, env);
          try {
            await sendViaResend({
              fetchImpl,
              resendKey,
              from: resendFrom,
              to: enquiry.email,
              replyTo: to,
              subject: userEmail.subject,
              text: userEmail.text,
              html: userEmail.html,
              idempotencyKey: `${enquiry.referenceId}-user`,
            });
          } catch {
            // Do not fail the enquiry if visitor confirmation email bounces.
          }
        }

        return json(201, { referenceId: enquiry.referenceId, createdAt: enquiry.createdAt });
      }

      if (path.startsWith('/api/')) {
        return json(404, { error: 'Not found.' });
      }

      return env.ASSETS.fetch(request);
    },
  };
}

export default createWorkerHandler();
