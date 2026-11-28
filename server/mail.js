import nodemailer from 'nodemailer';
import {validEmail} from './enquiry-schema.js';

export function createNotifier(env = process.env, createTransport = nodemailer.createTransport) {
  const from = env.MAIL_FROM || env.SMTP_USER || '';
  const to = env.ENQUIRY_EMAIL || env.SMTP_USER || '';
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
      const received = new Date(enquiry.createdAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'});
      const result = await transport.sendMail({
        from:{name:'Akshar Academy Admissions',address:from},to,
        ...(enquiry.email ? {replyTo:enquiry.email} : {}),
        subject:`New admission enquiry — ${enquiry.referenceId}`,
        messageId:`<${enquiry.referenceId.toLowerCase()}@${from.split('@')[1]}>`,
        text:[
          'New admission enquiry',`Reference: ${enquiry.referenceId}`,`Received (IST): ${received}`,'',
          `Name: ${enquiry.name}`,`Mobile: ${enquiry.phone}`,`Email: ${enquiry.email || 'Not provided'}`,
          `Class: ${enquiry.selectedClass}`,`Preferred demo slot: ${enquiry.demoSlot}`,'',
          'Message:',enquiry.message || 'No message provided','',
          env.APP_ORIGIN ? `Manage enquiries: ${env.APP_ORIGIN}/admin` : 'Manage this enquiry in the admin panel.',
        ].join('\n'),
      });
      if (!result.accepted?.length || result.rejected?.length) throw Object.assign(new Error('Email was not accepted by the mail server.'),{code:'EREJECTED'});
    },
  };
}
