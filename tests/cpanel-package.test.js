import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync, spawn} from 'node:child_process';
import {mkdtemp, readFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve, join} from 'node:path';
import {once} from 'node:events';
import {randomUUID} from 'node:crypto';

test('cPanel archive boots with the CommonJS Passenger entry point and production cookies', async () => {
  const archive = resolve('release/aksharacademy-cpanel.zip');
  const directory = await mkdtemp(join(tmpdir(),'akshar-package-test-'));
  let child;
  try {
    const entries = execFileSync('unzip',['-Z1',archive],{encoding:'utf8'}).trim().split('\n');
    assert.ok(entries.includes('app.js'));
    assert.ok(entries.includes('server/vendor/nodemailer/package.json'));
    assert.ok(entries.includes('src/data/enquiryOptions.json')); 
    assert.ok(!entries.some(path => path === '.env.local' || path.startsWith('node_modules/') || path === 'data/content.json'));
    execFileSync('unzip',['-q',archive,'-d',directory]);
    const password = 'test-only-package-password';
    const origin = 'https://akshar-academy.in';
    child = spawn(process.execPath,[join(directory,'app.js')],{
      cwd:tmpdir(),
      env:{...process.env,SMTP_USER:'',SMTP_PASS:'',MAIL_FROM:'',ENQUIRY_EMAIL:'',ENQUIRIES_FILE:'',NODE_ENV:'production',PORT:'0',ADMIN_PASSWORD:password,APP_ORIGIN:origin,CONTENT_FILE:join(directory,'private/content.json'),UPLOAD_DIR:join(directory,'private/uploads')},
      stdio:['ignore','pipe','pipe'],
    });
    let errors = '';
    child.stderr.on('data',chunk => {errors += chunk;});
    const base = await new Promise((accept,reject) => {
      const timeout = setTimeout(() => reject(new Error('Package startup timed out: '+errors)),10000);
      child.once('exit',code => {clearTimeout(timeout); reject(new Error(`Package exited ${code}: ${errors}`));});
      child.stdout.on('data',chunk => {const match = String(chunk).match(/port (\d+)/); if (match) {clearTimeout(timeout); accept(`http://127.0.0.1:${match[1]}`);}});
    });
    const admin = await fetch(base + '/admin');
    assert.equal(admin.status, 200);
    assert.equal(admin.headers.get('x-robots-tag'), 'noindex');
    assert.match(await admin.text(), /<meta name="robots" content="noindex">/);
    const about = await fetch(base + '/about');
    assert.equal(about.status, 200);
    assert.match(await about.text(), /<link rel="canonical" href="https:\/\/akshar-academy\.in\/about">/);
    const sitemap = await fetch(base + '/sitemap.xml');
    assert.match(sitemap.headers.get('content-type'), /application\/xml/);
    assert.match(await sitemap.text(), /<loc>https:\/\/akshar-academy\.in\/contact<\/loc>/);
    assert.equal((await fetch(base + '/unknown-page')).status, 404);
    const response = await fetch(base+'/api/login',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({password})});
    assert.equal(response.status,200);
    assert.match(response.headers.get('set-cookie'),/; Secure/);
    const cookie = response.headers.get('set-cookie').split(';')[0];
    const snapshot = await (await fetch(base+'/api/content')).json();
    snapshot.content.announcement.text = 'Production package publishing test';
    const published = await fetch(base+'/api/content',{method:'PUT',headers:{Origin:origin,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify(snapshot)});
    assert.equal(published.status,200);
    assert.equal(JSON.parse(await readFile(join(directory,'private/content.json'),'utf8')).announcement.text,snapshot.content.announcement.text);

    const enquiry = {submissionId:randomUUID(),name:'Packaged Parent',phone:'9016546909',email:'',selectedClass:'Class 8',demoSlot:'2:30 PM to 4:30 PM',message:'Production archive check'};
    const submitted = await fetch(base+'/api/enquiries',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(enquiry)});
    assert.equal(submitted.status,201);
    const inbox = await (await fetch(base+'/api/enquiries',{headers:{Cookie:cookie}})).json();
    assert.equal(inbox.total,1);assert.equal(inbox.enquiries[0].message,enquiry.message);
    assert.equal(JSON.parse(await readFile(join(directory,'private/enquiries.json'),'utf8')).enquiries.length,1);
    assert.equal((await fetch(base+'/.env.local')).status,404);
  } finally {
    if (child && child.exitCode === null) {const stopped = once(child,'exit'); child.kill(); await stopped;}
    await rm(directory,{recursive:true,force:true});
  }
});
