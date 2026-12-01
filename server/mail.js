import nodemailer from 'nodemailer';
import {validEmail} from './enquiry-schema.js';
import {buildAdminNotificationEmail, buildUserConfirmationEmail} from './email-templates.js';

export function createNotifier(env = process.env, createTransport = nodemailer.createTransport, fetchImpl = fetch) {
  const to = env.ENQUIRY_EMAIL || env.SMTP_USER || '';
  const resendKey = env.RESEND_API_KEY?.trim() || '';
  const resendFrom = env.RESEND_FROM || env.MAIL_FROM || '';

  if (resendKey && validEmail(resendFrom) && validEmail(to)) {
    const sendResend = async ({toAddress, replyTo, subject, text, html, idempotencyKey}) => {
      const response = await fetchImpl('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify({
          from: `Akshar Academy Admissions <${resendFrom}>`,
          to: [toAddress],
          ...(replyTo ? {reply_to: replyTo} : {}),
          subject,
          text,
          ...(html ? {html} : {}),
        }),
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) {
        const code = response.status === 401 || response.status === 403 ? 'EAUTH' : 'ERESEND';
        throw Object.assign(new Error(`Resend API returned status ${response.status}.`), {code});
      }
    };

    return {
      configured: true,
      async send(enquiry) {
        const adminEmail = buildAdminNotificationEmail(enquiry, env);
        await sendResend({
          toAddress: to,
          replyTo: enquiry.email || undefined,
          subject: adminEmail.subject,
          text: adminEmail.text,
          html: adminEmail.html,
          idempotencyKey: enquiry.referenceId,
        });
        if (validEmail(enquiry.email)) {
          const userEmail = buildUserConfirmationEmail(enquiry, env);
          try {
            await sendResend({
              toAddress: enquiry.email,
              replyTo: to,
              subject: userEmail.subject,
              text: userEmail.text,
              html: userEmail.html,
              idempotencyKey: `${enquiry.referenceId}-user`,
            });
          } catch {
            // Do not fail or retry the admin notification if the visitor's email bounces.
          }
        }
      },
    };
  }

  const from = env.MAIL_FROM || env.SMTP_USER || '';
  const port = Number(env.SMTP_PORT || 465);
  const configured = Boolean(validEmail(from) && validEmail(to) && validEmail(env.SMTP_USER) && env.SMTP_PASS && Number.isInteger(port) && port > 0 && port <= 65535);
  if (!configured) return {configured:false,send:async () => {throw new Error('Email notifications are not configured.');}};
  const secure = env.SMTP_SECURE ? env.SMTP_SECURE === 'true' : port === 465;
  const host = env.SMTP_HOST || 'smtp.gmail.com';
  const transport = createTransport({
    host,port,secure,requireTLS:!secure,
    auth:{user:env.SMTP_USER,pass:host === 'smtp.gmail.com' ? env.SMTP_PASS.replace(/\s/g,'') : env.SMTP_PASS},
    connectionTimeout:10000,greetingTimeout:10000,socketTimeout:15000,dnsTimeout:5000,
    disableFileAccess:true,disableUrlAccess:true,
  });
  return {
    configured:true,
    async send(enquiry) {
      const adminEmail = buildAdminNotificationEmail(enquiry, env);
      const result = await transport.sendMail({
        from:{name:'Akshar Academy Admissions',address:from},to,
        ...(enquiry.email ? {replyTo:enquiry.email} : {}),
        subject: adminEmail.subject,
        messageId:`<${enquiry.referenceId.toLowerCase()}@${from.split('@')[1]}>`,
        text: adminEmail.text,
        html: adminEmail.html,
      });
      if (!result.accepted?.length || result.rejected?.length) throw Object.assign(new Error('Email was not accepted by the mail server.'),{code:'EREJECTED'});
      if (validEmail(enquiry.email)) {
        const userEmail = buildUserConfirmationEmail(enquiry, env);
        try {
          await transport.sendMail({
            from:{name:'Akshar Academy Admissions',address:from},
            to: enquiry.email,
            replyTo: to,
            subject: userEmail.subject,
            messageId:`<${enquiry.referenceId.toLowerCase()}-user@${from.split('@')[1]}>`,
            text: userEmail.text,
            html: userEmail.html,
          });
        } catch {
          // Do not fail or retry the admin notification if the visitor's email bounces.
        }
      }
    },
  };
}
