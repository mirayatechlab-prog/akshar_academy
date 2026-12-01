import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm,stat} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {randomUUID} from 'node:crypto';
import nodemailer from 'nodemailer';
import {createEnquiryStore} from './enquiries.js';
import {createNotifier} from './mail.js';
import {validateEnquiry} from './enquiry-schema.js';
import {createTurnstileVerifier} from './turnstile.js';

const enquiry = (extra={}) => ({submissionId:randomUUID(),name:'Parent Name',phone:'+91 90165 46909',email:'parent@example.com',selectedClass:'Class 8',demoSlot:'Weekday Evening · 4:30 PM',message:'Please call about Maths.',...extra});

test('enquiry validation rejects invalid fields and shared class/slot choices', () => {
  assert.equal(validateEnquiry(enquiry()).name,'Parent Name');
  for (const invalid of [null, enquiry({name:'A'}), enquiry({phone:'1234567890'}), enquiry({email:'parent@example.com\r\nBcc: other@example.com'}), enquiry({selectedClass:'unknown'}),enquiry({demoSlot:'unknown'}),enquiry({message:''}),enquiry({message:'x'.repeat(501)}),enquiry({website:'spam'}),enquiry({submissionId:'invalid'})]) {
    assert.throws(() => validateEnquiry(invalid),error => error.status === 400);
  }
});

test('concurrent enquiries save durably, retries are idempotent, and configured email resumes after restart', async () => {
  const dir=await mkdtemp(join(tmpdir(),'akshar-enquiries-'));
  try {
    const file=join(dir,'private/enquiries.json');
    let store=await createEnquiryStore(file,{configured:false});
    const input=enquiry();
    const submissions=await Promise.all([store.submit(input),store.submit(input),...Array.from({length:5},()=>store.submit(enquiry()))]);
    assert.equal(submissions[0].record.referenceId,submissions[1].record.referenceId);
    assert.equal(store.list().total,6);
    await assert.rejects(store.submit({...input,name:'Another Name'}),error=>error.status===409);
    await store.updateStatus(input.submissionId,'contacted');
    assert.equal(store.list({status:'contacted'}).total,1);
    assert.equal(store.list().emailConfigured,false);
    assert.equal((await stat(file)).mode & 0o777,0o600);
    await assert.rejects(store.retry(input.submissionId),error=>error.status===409);
    const delivered=[];
    store=await createEnquiryStore(file,{configured:true,send:async record=>{delivered.push(record.referenceId);}});
    assert.equal(store.list().total,6);
    await store.flush(); await store.flush();
    assert.equal(delivered.length,6);
    assert.equal(new Set(delivered).size,6);
    assert.ok(store.list().enquiries.every(row=>row.notification.status==='sent'));
    await store.submit(input); await store.flush(); assert.equal(delivered.length,6);
    await assert.rejects(store.retry(input.submissionId),error=>error.status===409);
    await store.remove(input.submissionId);
    assert.equal(JSON.parse(await readFile(file,'utf8')).enquiries.length,5);
    await assert.rejects(store.updateStatus(input.submissionId,'closed'),error=>error.status===404);
  } finally {await rm(dir,{recursive:true,force:true});}
});

test('email failures preserve enquiries and bounded retries can be resumed manually', async () => {
  const dir=await mkdtemp(join(tmpdir(),'akshar-mail-retry-'));
  try {
    let currentTime=Date.now(); let attempts=0; let failing=true;
    const store=await createEnquiryStore(join(dir,'enquiries.json'),{configured:true,send:async()=>{attempts++;if(failing)throw Object.assign(new Error('not logged'),{code:'EAUTH'});}},{now:()=>currentTime});
    const input=enquiry(); await store.submit(input);
    await Promise.all([store.flush(),store.flush()]);
    assert.equal(attempts,1); assert.equal(store.list().enquiries[0].notification.status,'failed');
    await store.flush(); assert.equal(attempts,1);
    currentTime+=60000;await store.flush(); assert.equal(attempts,2);
    currentTime+=120000;await store.flush(); assert.equal(attempts,3);
    currentTime+=900000;await store.flush(); assert.equal(attempts,3);
    assert.equal(store.list().total,1);
    assert.match(store.list().enquiries[0].notification.lastError,/App Password/);
    failing=false;await store.retry(input.submissionId);await store.flush();
    assert.equal(attempts,4);assert.equal(store.list().enquiries[0].notification.status,'sent');
    assert.equal(store.list().enquiries[0].notification.lastError,'');
  } finally {await rm(dir,{recursive:true,force:true});}
});

test('Gmail sender uses TLS, fixed recipients, and a separate App Password', async () => {
  let options; const messages = [];
  const config={SMTP_USER:'sender@gmail.com',SMTP_PASS:'abcd efgh ijkl mnop',ENQUIRY_EMAIL:'recipient@gmail.com',APP_ORIGIN:'https://aksharacademy.mirayatech.in'};
  const notifier=createNotifier(config,value=>{options=value;return {sendMail:async value=>{messages.push(value);return {accepted:[value.to],rejected:[]};}};});
  assert.equal(notifier.configured,true);
  await notifier.send({...enquiry(),referenceId:'AK-TEST123',createdAt:'2026-11-20T12:00:00Z',to:'attacker@example.com'});
  const [message, userMessage] = messages;
  assert.equal(options.host,'smtp.gmail.com');assert.equal(options.port,465);assert.equal(options.secure,true);
  assert.equal(options.auth.pass,'abcdefghijklmnop');assert.equal(message.to,'recipient@gmail.com');
  assert.equal(message.from.address,'sender@gmail.com');assert.equal(message.replyTo,'parent@example.com');
  assert.match(message.text,/AK-TEST123/);assert.match(message.text,/Class 8/);assert.match(message.text,/Please call about Maths/);
  assert.match(message.text,/https:\/\/aksharacademy.mirayatech.in\/admin/);
  assert.equal(userMessage.to,'parent@example.com');assert.equal(userMessage.replyTo,'recipient@gmail.com');
  assert.match(userMessage.html,/AK-TEST123/);
  assert.equal(createNotifier({...config,SMTP_PASS:''}).configured,false);
  assert.equal(createNotifier({...config,MAIL_FROM:'sender@gmail.com\nBcc: victim@example.com'}).configured,false);
  const capture=nodemailer.createTransport({streamTransport:true,buffer:true});
  const wires = [];
  const composed=createNotifier(config,()=>({sendMail:async value=>{wires.push((await capture.sendMail(value)).message);return {accepted:[value.to]};}}));
  await composed.send({...enquiry(),referenceId:'AK-MIME',createdAt:'2026-11-20T12:00:00Z'});
  assert.match(wires[0].toString(),/To: recipient@gmail.com/);
  assert.match(wires[0].toString(),/Reply-To: parent@example.com/);
});

test('Resend sender posts admin alert and branded HTML confirmation email to visitor', async () => {
  const calls = [];
  const config = {
    RESEND_API_KEY: 're_test_123',
    RESEND_FROM: 'admissions@akshar-academy.in',
    ENQUIRY_EMAIL: 'recipient@gmail.com',
    APP_ORIGIN: 'https://aksharacademy.mirayatech.in',
  };
  const notifier = createNotifier(config, undefined, async (url, init) => {
    calls.push({ url, init, body: JSON.parse(init.body) });
    return { ok: true, status: 200 };
  });
  assert.equal(notifier.configured, true);
  await notifier.send({
    ...enquiry({ name: 'Aarav <Patel>', demoSlot: '4:30 PM to 6:30 PM', message: 'Need <b>CBSE</b> batch info' }),
    referenceId: 'AK-RESEND1',
    createdAt: '2026-11-20T12:00:00Z',
  });
  assert.equal(calls.length, 2);
  const [adminCall, userCall] = calls;
  assert.equal(adminCall.url, 'https://api.resend.com/emails');
  assert.equal(adminCall.init.headers.Authorization, 'Bearer re_test_123');
  assert.equal(adminCall.init.headers['Idempotency-Key'], 'AK-RESEND1');
  assert.deepEqual(adminCall.body.to, ['recipient@gmail.com']);
  assert.equal(adminCall.body.reply_to, 'parent@example.com');
  assert.match(adminCall.body.subject, /AK-RESEND1/);
  assert.match(adminCall.body.html, /Aarav &lt;Patel&gt;/);
  assert.match(adminCall.body.html, /tel:\+919016546909/);
  assert.match(adminCall.body.html, /https:\/\/aksharacademy\.mirayatech\.in\/admin/);

  assert.equal(userCall.init.headers['Idempotency-Key'], 'AK-RESEND1-user');
  assert.deepEqual(userCall.body.to, ['parent@example.com']);
  assert.equal(userCall.body.reply_to, 'recipient@gmail.com');
  assert.match(userCall.body.subject, /AK-RESEND1/);
  assert.match(userCall.body.html, /Aarav &lt;Patel&gt;/);
  assert.match(userCall.body.html, /Need &lt;b&gt;CBSE&lt;\/b&gt; batch info/);
  assert.match(userCall.body.html, /4:30 PM to 6:30 PM/);
  assert.doesNotMatch(userCall.body.html, /<b>CBSE<\/b>/);

  calls.length = 0;
  await notifier.send({
    ...enquiry({ email: '', demoSlot: '4:30 PM to 6:30 PM' }),
    referenceId: 'AK-NOEMAIL',
    createdAt: '2026-11-20T12:00:00Z',
  });
  assert.equal(calls.length, 1);

  const unauthorized = createNotifier(config, undefined, async () => ({ ok: false, status: 401 }));
  await assert.rejects(
    unauthorized.send({ ...enquiry({ demoSlot: '4:30 PM to 6:30 PM' }), referenceId: 'AK-RESEND2', createdAt: '2026-11-20T12:00:00Z' }),
    (err) => err.code === 'EAUTH'
  );
  assert.equal(createNotifier({ ...config, RESEND_FROM: 'bad email' }).configured, false);
});

test('Cloudflare Turnstile verifier checks tokens and gracefully disables when secret is unset', async () => {
  const disabled = createTurnstileVerifier({});
  assert.equal(disabled.enabled, false);
  assert.deepEqual(await disabled.verify(''), { ok: true });

  let calledUrl; let calledBody;
  const verifier = createTurnstileVerifier({ TURNSTILE_SECRET_KEY: 'secret_key_123' }, async (url, init) => {
    calledUrl = url;
    calledBody = new URLSearchParams(init.body);
    return { ok: true, json: async () => ({ success: calledBody.get('response') === 'valid-token' }) };
  });
  assert.equal(verifier.enabled, true);
  assert.equal((await verifier.verify('')).ok, false);
  assert.equal((await verifier.verify('bad-token', '203.0.113.5')).ok, false);
  assert.equal((await verifier.verify('valid-token', '203.0.113.5')).ok, true);
  assert.equal(calledUrl, 'https://challenges.cloudflare.com/turnstile/v0/siteverify');
  assert.equal(calledBody.get('secret'), 'secret_key_123');
  assert.equal(calledBody.get('remoteip'), '203.0.113.5');
});
