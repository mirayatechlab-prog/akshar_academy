import {cp, mkdir, mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {dirname, join, resolve, relative} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const release = join(root, 'release');
const archive = join(release, 'aksharacademy-cpanel.zip');
const stage = await mkdtemp(join(tmpdir(),'akshar-cpanel-'));
try {
  await mkdir(join(stage,'server'),{recursive:true});
  await mkdir(join(stage,'src/data'),{recursive:true});
  await cp(join(root,'dist'),join(stage,'dist'),{recursive:true});
  for (const file of ['index.js','content-schema.js','images.js','enquiries.js','enquiry-schema.js','mail.js','email-templates.js','turnstile.js']) await cp(join(root,'server',file),join(stage,'server',file));
  await writeFile(join(stage,'server/package.json'),JSON.stringify({type:'module'},null,2)+'\n');
  await cp(join(root,'src/data/defaultContent.json'),join(stage,'src/data/defaultContent.json'));
  await cp(join(root,'src/data/enquiryOptions.json'),join(stage,'src/data/enquiryOptions.json'));
  // Include the SMTP library without requiring an npm install on cPanel.
  // Keep its package metadata and licence with the vendored distribution.
  const mailRoot = dirname(fileURLToPath(import.meta.resolve('nodemailer/package.json')));
  const mailEntry = relative(mailRoot,fileURLToPath(import.meta.resolve('nodemailer'))).split('\\').join('/');
  await cp(mailRoot,join(stage,'server/vendor/nodemailer'),{recursive:true});
  const mailSource = await readFile(join(stage,'server/mail.js'),'utf8');
  if (!mailSource.includes("from 'nodemailer'")) throw new Error('SMTP import changed; update the deployment packager.');
  await writeFile(join(stage,'server/mail.js'),mailSource.replace("from 'nodemailer'",`from './vendor/nodemailer/${mailEntry}'`));

  await cp(join(root,'app.cjs'),join(stage,'app.js'));
  await cp(join(root,'deploy/CPANEL.md'),join(stage,'DEPLOYMENT.md'));
  await writeFile(join(stage,'package.json'), JSON.stringify({
    name:'akshar-academy-production',version:'1.0.0',private:true,type:'commonjs',
    engines:{node:'>=22.12.0'},scripts:{start:'node app.js'},dependencies:{},
  },null,2)+'\n');
  await writeFile(join(stage,'.env.production.example'),[
    'NODE_ENV=production',
    'APP_ORIGIN=https://akshar-academy.in',
    'ADMIN_PASSWORD=REPLACE_WITH_A_NEW_STRONG_PASSWORD',
    'CONTENT_FILE=/home/CPANEL_USERNAME/akshar-academy-data/content.json',
    'UPLOAD_DIR=/home/CPANEL_USERNAME/akshar-academy-data/uploads',
    'ENQUIRIES_FILE=/home/CPANEL_USERNAME/akshar-academy-data/enquiries.json',
    'SMTP_HOST=smtp.gmail.com',
    'SMTP_PORT=465',
    'SMTP_SECURE=true',
    'SMTP_USER=arunkumarpatel2225@gmail.com',
    'SMTP_PASS=REPLACE_WITH_GOOGLE_APP_PASSWORD',
    'MAIL_FROM=arunkumarpatel2225@gmail.com',
    'ENQUIRY_EMAIL=arunkumarpatel2225@gmail.com',
    '',
  ].join('\n'));
  await mkdir(release,{recursive:true});
  await rm(archive,{force:true});
  execFileSync('zip',['-qr',archive,'.'],{cwd:stage});
  // Guard against accidentally including local secrets or mutable production data.
  const entries = execFileSync('unzip',['-Z1',archive],{encoding:'utf8'}).trim().split('\n');
  if (entries.some(entry => /(^|\/)(\.env\.local|node_modules|data\/(?:content|enquiries)\.json|uploads)(\/|$)/.test(entry))) {
    await rm(archive,{force:true}); throw new Error('Unexpected private content in archive.');
  }
  const size = (await readFile(archive)).byteLength;
  console.log(`Created release/aksharacademy-cpanel.zip (${(size/1024/1024).toFixed(1)} MB). No passwords or saved admin data are included.`);
} finally {await rm(stage,{recursive:true,force:true});}
