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

const enquiry = (extra={}) => ({submissionId:randomUUID(),name:'Parent Name',phone:'+91 90165 46909',email:'parent@example.com',selectedClass:'Class 8',demoSlot:'Weekday Evening · 4:30 PM',message:'Please call about Maths.',...extra});

test('enquiry validation rejects invalid fields and shared class/slot choices', () => {
  assert.equal(validateEnquiry(enquiry()).name,'Parent Name');
  for (const invalid of [null, enquiry({name:'A'}), enquiry({phone:'1234567890'}), enquiry({email:'parent@example.com\r\nBcc: other@example.com'}), enquiry({selectedClass:'unknown'}),enquiry({demoSlot:'unknown'}),enquiry({message:'x'.repeat(2001)}),enquiry({website:'spam'}),enquiry({submissionId:'invalid'})]) {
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
  let options; let message;
  const config={SMTP_USER:'sender@gmail.com',SMTP_PASS:'abcd efgh ijkl mnop',ENQUIRY_EMAIL:'recipient@gmail.com',APP_ORIGIN:'https://aksharacademy.mirayatech.in'};
  const notifier=createNotifier(config,value=>{options=value;return {sendMail:async value=>{message=value;return {accepted:['recipient@gmail.com'],rejected:[]};}};});
  assert.equal(notifier.configured,true);
  await notifier.send({...enquiry(),referenceId:'AK-TEST123',createdAt:'2026-11-20T12:00:00Z',to:'attacker@example.com'});
  assert.equal(options.host,'smtp.gmail.com');assert.equal(options.port,465);assert.equal(options.secure,true);
  assert.equal(options.auth.pass,'abcdefghijklmnop');assert.equal(message.to,'recipient@gmail.com');
  assert.equal(message.from.address,'sender@gmail.com');assert.equal(message.replyTo,'parent@example.com');
  assert.match(message.text,/AK-TEST123/);assert.match(message.text,/Class 8/);assert.match(message.text,/Please call about Maths/);
  assert.match(message.text,/https:\/\/aksharacademy.mirayatech.in\/admin/);
  assert.equal(createNotifier({...config,SMTP_PASS:''}).configured,false);
  assert.equal(createNotifier({...config,MAIL_FROM:'sender@gmail.com\nBcc: victim@example.com'}).configured,false);
  const capture=nodemailer.createTransport({streamTransport:true,buffer:true});
  let wire;
  const composed=createNotifier(config,()=>({sendMail:async value=>{wire=(await capture.sendMail(value)).message;return {accepted:['recipient@gmail.com']};}}));
  await composed.send({...enquiry(),referenceId:'AK-MIME',createdAt:'2026-11-20T12:00:00Z'});
  assert.match(wire.toString(),/To: recipient@gmail.com/);
  assert.match(wire.toString(),/Reply-To: parent@example.com/);
});
