import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp, readFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {randomUUID} from 'node:crypto';
import {validContent} from './content-schema.js';
import {createServer} from 'vite';
const defaults = JSON.parse(await readFile(new URL('../src/data/defaultContent.json', import.meta.url), 'utf8'));
test('content validation rejects malformed, duplicate, and out-of-range records', () => {
  assert.equal(validContent(defaults), true);
  for (const value of [null, {}, {...defaults,teachers:[null]}, {...defaults,results:{'10':[]}}, {...defaults,toppers:[null]}]) assert.equal(validContent(value), false);
  const duplicate = structuredClone(defaults); duplicate.results['10'] = [{year:2025,passRate:98,topScore:'95%',topperName:'Test Student',initials:'TS',distinctionCount:'75% scored 85%+',highlightSubject:'Mathematics'}]; duplicate.results['10'].push(duplicate.results['10'][0]); assert.equal(validContent(duplicate),false);
  const invalid = structuredClone(defaults); invalid.results['10'] = [{year:2025,passRate:98,topScore:'95%',topperName:'Test Student',initials:'TS',distinctionCount:'75% scored 85%+',highlightSubject:'Mathematics'}]; invalid.results['10'][0].passRate = 101; assert.equal(validContent(invalid),false);
  invalid.results['10'][0].passRate = 99; invalid.teachers[0].photo = 'javascript:alert(1)'; assert.equal(validContent(invalid),false);
  assert.equal(validContent({...defaults,teachers:[],results:{'10':[],'12':[]},toppers:[]}), true);
});
test('admin authentication, CRUD publishing, conflicts, persistence, and logout', async () => {
  const dir = await mkdtemp(join(tmpdir(),'akshar-test-'));
  let child;
  const password = 'test-only-password-for-content';
  async function start() {
    child = spawn(process.execPath,['server/index.js'],{env:{...process.env,SMTP_USER:'',SMTP_PASS:'',MAIL_FROM:'',ENQUIRY_EMAIL:'',ENQUIRIES_FILE:'',ADMIN_PASSWORD:password,PORT:'0',CONTENT_FILE:join(dir,'content.json'),NODE_ENV:'test',APP_ORIGIN:''},stdio:['ignore','pipe','pipe']});
    let errors = ''; child.stderr.on('data', chunk => {errors += chunk;});
    return await new Promise((resolve,reject) => {
      const timeout = setTimeout(() => {child.kill(); reject(new Error('Server startup timeout: '+errors));},10000);
      child.once('exit',code => {clearTimeout(timeout); reject(new Error(`Server exited ${code}: ${errors}`));});
      child.stdout.on('data',chunk => {const match = String(chunk).match(/port (\d+)/); if (match) {clearTimeout(timeout); resolve(`http://127.0.0.1:${match[1]}`);}});
    });
  }
  async function stop() {if (child && child.exitCode === null) {const done = once(child,'exit'); child.kill(); await done;}}
  try {
    let base = await start();
    let cookie = '';
    async function request(path,method='GET',body,origin=base) {return fetch(base+'/api/'+path,{method,headers:{...(body === undefined ? {} : {'Content-Type':'application/json',Origin:origin}),...(cookie ? {Cookie:cookie} : {})},body:body === undefined ? undefined : JSON.stringify(body)});}
    let response = await request('content'); assert.equal(response.status,200); const initial = await response.json();
    assert.equal((await request('content','PUT',initial)).status,401);
    assert.equal((await request('enquiries')).status,401);
    const enquiry = {submissionId:randomUUID(),name:'Admission Parent',phone:'+91 90165 46909',email:'parent@example.com',selectedClass:'Class 5',demoSlot:'Weekday Evening · 4:30 PM',message:'A private enquiry message'};
    assert.equal((await request('enquiries','POST',enquiry,'https://other.example')).status,403);
    const invalidEnquiry = await request('enquiries','POST',{...enquiry,selectedClass:'unknown'});
    assert.equal(invalidEnquiry.status,400); assert.ok((await invalidEnquiry.json()).fields.selectedClass);
    assert.equal((await request('enquiries','POST',{...enquiry,message:'x'.repeat(17000)})).status,413);
    const submission = await request('enquiries','POST',enquiry); assert.equal(submission.status,201);
    const receipt = await submission.json(); assert.match(receipt.referenceId,/^AK-[A-F0-9]{12}$/);
    assert.deepEqual(Object.keys(receipt).sort(),['createdAt','referenceId']);
    const duplicate = await request('enquiries','POST',enquiry); assert.equal(duplicate.status,200);
    assert.equal((await duplicate.json()).referenceId,receipt.referenceId);
    assert.equal((await request('enquiries')).status,401);
    assert.ok(!JSON.stringify(await (await request('content')).json()).includes(enquiry.message));

    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aM1sAAAAASUVORK5CYII=', 'base64');
    const upload = (bytes, type = 'image/png', origin = base) => fetch(base+'/api/images', {
      method:'POST',headers:{Origin:origin,'Content-Type':type,...(cookie ? {Cookie:cookie} : {})},body:bytes,
    });
    assert.equal((await upload(png)).status,401);

    assert.equal((await request('login','POST',{password},'https://other.example')).status,403);
    assert.equal((await request('login','POST',{password:'wrong'})).status,401);
    // Exercise the real Vite proxy config: browsers send the frontend origin,
    // while the API listens on a different port.
    const vite = await createServer({
      plugins:[{name:'test-api-target',configResolved(config) {
        const proxy = config.server.proxy['/api'];
        config.server.proxy['/api'] = typeof proxy === 'string' ? base : {...proxy,target:base};
      }}],
      server:{host:'127.0.0.1',port:0,ws:false,watch:null},
    });
    try {
      await vite.listen();
      const frontend = `http://127.0.0.1:${vite.httpServer.address().port}`;
      const proxiedLogin = (origin, type = 'application/json') => fetch(frontend + '/api/login', {
        method:'POST', headers:{Origin:origin,'Content-Type':type},body:JSON.stringify({password}),
      });
      const loginResponse = await proxiedLogin(frontend);
      assert.equal(loginResponse.status,200, 'Same-origin login through Vite must succeed');
      const uploadResponse = await fetch(frontend+'/api/images', {
        method:'POST',headers:{Origin:frontend,'Content-Type':'image/png',Cookie:loginResponse.headers.get('set-cookie').split(';')[0]},body:png,
      });
      assert.equal(uploadResponse.status,201);
      const uploaded = await uploadResponse.json();
      assert.deepEqual(Buffer.from(await (await fetch(frontend+uploaded.url)).arrayBuffer()),png);
      assert.equal((await proxiedLogin('https://other.example')).status,403);
      assert.equal((await proxiedLogin(frontend,'text/plain')).status,415);
    } finally {await vite.close();}

    response = await request('login','POST',{password}); assert.equal(response.status,200);
    cookie = response.headers.get('set-cookie').split(';')[0]; assert.match(response.headers.get('set-cookie'),/HttpOnly/);
    assert.equal((await (await request('session')).json()).authenticated,true);
    let inbox = await (await request('enquiries')).json();
    assert.equal(inbox.total,1); assert.equal(inbox.emailConfigured,false);
    assert.equal(inbox.enquiries[0].message,enquiry.message);
    assert.equal(inbox.enquiries[0].notification.status,'not_configured');
    assert.equal((await request(`enquiries/${enquiry.submissionId}`,'PATCH',{status:'invalid'})).status,400);
    assert.equal((await request(`enquiries/${enquiry.submissionId}`,'PATCH',{status:'contacted'})).status,200);
    assert.equal((await (await request('enquiries?status=contacted')).json()).total,1);
    assert.equal((await request(`enquiries/${enquiry.submissionId}/notify`,'POST',{})).status,409);

    assert.equal((await upload(png,'image/png','https://other.example')).status,403);
    assert.equal((await upload(Buffer.from('<svg></svg>'),'image/svg+xml')).status,415);
    assert.equal((await upload(png,'image/jpeg')).status,415);
    assert.equal((await upload(Buffer.from('not an image'))).status,415);
    assert.equal((await upload(Buffer.alloc(5 * 1024 * 1024 + 1))).status,413);
    // Chunked uploads must enforce the same size limit without breaking the response.
    const chunked = await fetch(base+'/api/images', {
      method:'POST',headers:{Origin:base,'Content-Type':'image/png',Cookie:cookie},
      body:(async function* () {for (let i=0;i<6;i++) yield Buffer.alloc(1024*1024);})(),duplex:'half',
    });
    assert.equal(chunked.status,413);
    response = await upload(png); assert.equal(response.status,201);
    const imageUrl = (await response.json()).url;
    assert.match(imageUrl,/^\/api\/images\/[a-f0-9]{32}\.png$/);
    let image = await fetch(base+imageUrl); assert.equal(image.status,200);
    assert.equal(image.headers.get('content-type'),'image/png');
    assert.equal(image.headers.get('x-content-type-options'),'nosniff');
    assert.deepEqual(Buffer.from(await image.arrayBuffer()),png);
    assert.equal((await fetch(base+'/api/images/not-a-file.png')).status,404);
    const jpeg = await readFile(new URL('../src/assets/images/faculty_rajesh_sharma_1795082718951.jpg', import.meta.url));
    const webp = Buffer.from('UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA','base64');
    for (const [bytes,type] of [[jpeg,'image/jpeg'],[webp,'image/webp']]) {
      const result = await upload(bytes,type); assert.equal(result.status,201);
      const asset = await fetch(base+(await result.json()).url);
      assert.equal(asset.headers.get('content-type'),type);
      assert.deepEqual(Buffer.from(await asset.arrayBuffer()),bytes);
    }


    let revision = initial.revision;
    const content = structuredClone(initial.content);
    async function publish() {const result = await request('content','PUT',{content,revision}); assert.equal(result.status,200); const data = await result.json(); revision = data.revision; return data;}
    content.announcement.text = 'Admissions test announcement'; content.announcement.enabled = false;
    content.teachers.push({...content.teachers[0],id:'new-teacher',name:'New Teacher',photo:imageUrl});
    content.results['10'].push({...{year:2025,passRate:98,topScore:'95%',topperName:'Test Student',initials:'TS',distinctionCount:'75% scored 85%+',highlightSubject:'Mathematics'},year:2027,passRate:99,photo:imageUrl});
    content.toppers.push({...content.toppers[0],id:'new-topper',name:'New Topper',photo:imageUrl});
    await publish();
    assert.equal((await request('content','PUT',initial)).status,409);
    content.teachers.at(-1).name = 'Updated Teacher'; content.results['10'].at(-1).passRate = 100; await publish();
    assert.equal((await (await request('content')).json()).content.teachers.at(-1).name,'Updated Teacher');
    const importedTopper = content.toppers.find(t => t.id === 'hetvi-solanki-2023');
    assert.equal(importedTopper.photo,undefined);
    importedTopper.photo = '';
    await publish();
    assert.equal((await (await request('content')).json()).content.toppers.find(t => t.id === importedTopper.id).photo,'');
    const invalid = structuredClone(content); invalid.results['10'][0].passRate = -1;
    assert.equal((await request('content','PUT',{content:invalid,revision})).status,400);
    content.teachers.pop(); content.results['10'] = []; content.results['12'] = []; content.toppers = []; await publish();
    assert.deepEqual(JSON.parse(await readFile(join(dir,'content.json'),'utf8')),content);
    assert.equal((await request('logout','POST',{})).status,200);
    assert.equal((await request('content','PUT',{content,revision})).status,401);
    await stop(); base = await start(); cookie = '';
    assert.deepEqual((await (await request('content')).json()).content,content);
    assert.equal((await request('enquiries')).status,401);
    const loginAfterRestart = await request('login','POST',{password});
    cookie = loginAfterRestart.headers.get('set-cookie').split(';')[0];
    inbox = await (await request('enquiries')).json();
    assert.equal(inbox.total,1);assert.equal(inbox.enquiries[0].status,'contacted');
    assert.equal((await request(`enquiries/${enquiry.submissionId}`,'DELETE',{})).status,200);
    assert.equal((await (await request('enquiries')).json()).total,0);
    await request('logout','POST',{}); cookie='';
    image = await fetch(base+imageUrl); assert.equal(image.status,200);
    assert.deepEqual(Buffer.from(await image.arrayBuffer()),png);

    for (let i=0;i<5;i++) assert.equal((await request('login','POST',{password:'incorrect'})).status,401);
    assert.equal((await request('login','POST',{password})).status,429);
    const admin = await fetch(base+'/admin'); assert.equal(admin.status,200); assert.match(await admin.text(), /id="root"/);
  } finally {await stop(); await rm(dir,{recursive:true,force:true});}
});
