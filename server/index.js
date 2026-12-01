import http from 'node:http';
import { readFile, writeFile, mkdir, rename } from 'node:fs/promises';
import { resolve, dirname, extname, sep } from 'node:path';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { validContent } from './content-schema.js';
import { isImageType, saveImage, serveImage } from './images.js';
import { createEnquiryStore } from './enquiries.js';
import { createNotifier } from './mail.js';
import { enquiryStatuses } from './enquiry-schema.js';
import { createTurnstileVerifier } from './turnstile.js';

const port = Number(process.env.PORT || 3001);
const password = process.env.ADMIN_PASSWORD;
if (!password || password.length < 12) throw new Error('Set ADMIN_PASSWORD to a strong password of at least 12 characters.');
const passwordHash = scryptSync(password, 'akshar-admin', 64);
const dataFile = resolve(process.env.CONTENT_FILE || 'data/content.json');
const uploadDirectory = resolve(process.env.UPLOAD_DIR || resolve(dirname(dataFile), 'uploads'));
const enquiryFile = resolve(process.env.ENQUIRIES_FILE || resolve(dirname(dataFile), 'enquiries.json'));
if (enquiryFile === dataFile) throw new Error('ENQUIRIES_FILE must be different from CONTENT_FILE.');
const enquiries = await createEnquiryStore(enquiryFile, createNotifier());
const turnstile = createTurnstileVerifier();
const flushEnquiries = () => {void enquiries.flush().catch(() => console.error('Unable to update enquiry email queue. Check private storage permissions.'));};
setInterval(flushEnquiries, 60000).unref();
setImmediate(flushEnquiries);
const enquiryAttempts = new Map();
const dist = resolve('dist');
const defaults = JSON.parse(await readFile(new URL('../src/data/defaultContent.json', import.meta.url), 'utf8'));
let content;
try { content = JSON.parse(await readFile(dataFile, 'utf8')); }
catch (error) { if (error.code !== 'ENOENT') throw error; content = defaults; }
if (!validContent(content)) throw new Error('Invalid content file. Restore a valid backup before starting.');
// Older saved topper records may predate these fields in the published defaults.
const defaultToppers = new Map(defaults.toppers.map(topper => [topper.id, topper]));
content.toppers = content.toppers.map(topper => {
  const original = defaultToppers.get(topper.id);
  const personalReview = topper.personalReview ?? original?.personalReview;
  const schoolRank = topper.schoolRank ?? original?.schoolRank;
  const photo = topper.photo ?? original?.photo;
  return {...topper,personalReview,schoolRank,photo};
});
let revision = randomBytes(16).toString('hex');
let saving = false;
const sessions = new Map();
const attempts = new Map();
const sessionLife = 8 * 60 * 60 * 1000;
setInterval(() => {
  const now = Date.now();
  for (const [key, expires] of sessions) if (expires <= now) sessions.delete(key);
  for (const [key, value] of attempts) if (value.until <= now) attempts.delete(key);
  for (const [key, value] of enquiryAttempts) if (value.until <= now) enquiryAttempts.delete(key);
}, 60000).unref();
const send = (res, status, body) => { res.writeHead(status, {'Content-Type':'application/json', 'Cache-Control':'no-store'}); res.end(JSON.stringify(body)); };
const googlePlaceId = process.env.GOOGLE_PLACE_ID?.trim();
const googlePlacesKey = process.env.GOOGLE_PLACES_API_KEY?.trim();
let pendingGoogleReviews;

async function loadGoogleReviews() {
  const response = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(googlePlaceId)}`, {
    headers: {
      'X-Goog-Api-Key': googlePlacesKey,
      'X-Goog-FieldMask': 'rating,userRatingCount,reviews,googleMapsUri,googleMapsLinks',
    },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) return null;
  const place = await response.json();
  return {
    rating: place.rating,
    userRatingCount: place.userRatingCount,
    reviews: place.reviews,
    googleMapsUri: place.googleMapsLinks?.reviewsUri || place.googleMapsUri,
  };
}

async function body(req, maxBytes = 512000) {
  let bytes = 0; let exceeded = false; const chunks = [];
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > maxBytes) {exceeded = true; chunks.length = 0;}
    else if (!exceeded) chunks.push(chunk);
  }
  if (exceeded) throw Object.assign(new Error('Request too large.'), {status:413});
  return JSON.parse(Buffer.concat(chunks).toString());
}

const token = req => /(?:^|;\s*)akshar_session=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie || '')?.[1];
const cookie = (value, age) => `akshar_session=${value}; HttpOnly; SameSite=Strict; Path=/api; Max-Age=${age}${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`;
const types = {'.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.xml':'application/xml', '.txt':'text/plain', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.png':'image/png', '.svg':'image/svg+xml', '.woff2':'font/woff2'};
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const path = url.pathname;
    if (path.startsWith('/api/')) {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      if (!['GET','HEAD'].includes(req.method)) {
        const origin = req.headers.origin;
        const allowed = process.env.APP_ORIGIN || `http://${req.headers.host}`;
        if (origin !== allowed) return send(res, 403, {error:'Request origin rejected.'});
        const type = req.headers['content-type']?.split(';')[0].trim().toLowerCase();
        const uploading = path === '/api/images' && req.method === 'POST';
        if (uploading ? !isImageType(type) : type !== 'application/json') return send(res, 415, {error:uploading ? 'Choose a JPEG, PNG, or WebP image.' : 'JSON content type required.'});
      }
      if (path.startsWith('/api/images/') && ['GET','HEAD'].includes(req.method)) {
        if (!await serveImage(req, res, path, uploadDirectory)) return send(res, 404, {error:'Image not found.'});
        return;
      }
      const currentToken = token(req);
      const authenticated = (sessions.get(currentToken) || 0) > Date.now();
      if (path === '/api/google-reviews' && req.method === 'GET') {
        const maps = new URL('https://www.google.com/maps/search/');
        maps.searchParams.set('api', '1');
        maps.searchParams.set('query', 'Akshar Academy Gotri Road Vadodara');
        if (googlePlaceId) maps.searchParams.set('query_place_id', googlePlaceId);
        const fallback = {googleMapsUri: maps.href};
        if (!googlePlaceId || !googlePlacesKey) return send(res, 200, fallback);
        pendingGoogleReviews ??= loadGoogleReviews().catch(() => null).finally(() => {
          pendingGoogleReviews = undefined;
        });
        const place = await pendingGoogleReviews;
        return send(res, 200, place || fallback);
      }
      if (path === '/api/content' && req.method === 'GET') return send(res, 200, {content, revision});
      if (path === '/api/session' && req.method === 'GET') return send(res, 200, {authenticated});
      if (path === '/api/login' && req.method === 'POST') {
        const ip = req.socket.remoteAddress;
        const attempt = attempts.get(ip);
        if (attempt && attempt.until > Date.now() && attempt.count >= 5) return send(res, 429, {error:'Too many attempts. Try again in 15 minutes.'});
        const input = await body(req);
        const supplied = typeof input?.password === 'string' && input.password.length <= 1024 ? input.password : '';
        if (!timingSafeEqual(scryptSync(supplied, 'akshar-admin', 64), passwordHash)) {
          attempts.set(ip, {count: attempt && attempt.until > Date.now() ? attempt.count + 1 : 1, until: Date.now() + 900000});
          return send(res, 401, {error:'Incorrect password.'});
        }
        attempts.delete(ip);
        if (currentToken) sessions.delete(currentToken);
        const next = randomBytes(32).toString('hex'); sessions.set(next, Date.now() + sessionLife);
        res.setHeader('Set-Cookie', cookie(next, sessionLife / 1000));
        return send(res, 200, {authenticated:true});
      }
      if (path === '/api/enquiries' && req.method === 'POST') {
        const cfIp = typeof req.headers['cf-connecting-ip'] === 'string' ? req.headers['cf-connecting-ip'].split(',')[0].trim() : '';
        const ip = cfIp || req.socket.remoteAddress;
        const prior = enquiryAttempts.get(ip);
        if (prior && prior.until > Date.now() && prior.count >= 10) return send(res, 429, {error:'Too many enquiries. Please wait 15 minutes or contact the academy directly.'});
        enquiryAttempts.set(ip,{count:prior && prior.until > Date.now() ? prior.count+1 : 1,until:prior && prior.until > Date.now() ? prior.until : Date.now()+900000});
        const payload = await body(req,16384);
        if (turnstile.enabled) {
          const check = await turnstile.verify(payload?.turnstileToken, ip);
          if (!check.ok) return send(res, 400, {error: check.error, fields: {turnstile: check.error}});
        }
        const {record,duplicate} = await enquiries.submit(payload);
        send(res, duplicate ? 200 : 201, {referenceId:record.referenceId,createdAt:record.createdAt});
        flushEnquiries();
        return;
      }
      if (!authenticated) return send(res, 401, {error:'Please sign in again.'});
      if (path === '/api/enquiries' && req.method === 'GET') {
        const offset = Math.max(0, Math.floor(Number(url.searchParams.get('offset')) || 0));
        const status = url.searchParams.get('status') || 'all';
        if (status !== 'all' && !enquiryStatuses.includes(status)) return send(res,400,{error:'Invalid status filter.'});
        return send(res,200,enquiries.list({offset,limit:20,status}));
      }
      const enquiryMatch = /^\/api\/enquiries\/([a-f0-9-]{36})(\/notify)?$/.exec(path);
      if (enquiryMatch) {
        const id = enquiryMatch[1];
        if (enquiryMatch[2] && req.method === 'POST') {
          await body(req,1024);
          await enquiries.retry(id);
          send(res,200,{queued:true}); flushEnquiries(); return;
        }
        if (!enquiryMatch[2] && req.method === 'PATCH') {
          const input = await body(req,1024);
          const record = await enquiries.updateStatus(id,input?.status);
          return send(res,200,{enquiry:record});
        }
        if (!enquiryMatch[2] && req.method === 'DELETE') {
          await body(req,1024);
          return send(res,200,await enquiries.remove(id));
        }
      }

      if (path === '/api/images' && req.method === 'POST') {
        const type = req.headers['content-type'].split(';')[0].trim().toLowerCase();
        const url = await saveImage(req, uploadDirectory, type);
        return send(res, 201, {url});
      }
      if (path === '/api/logout' && req.method === 'POST') {
        sessions.delete(currentToken); res.setHeader('Set-Cookie', cookie('', 0)); return send(res, 200, {authenticated:false});
      }
      if (path === '/api/content' && req.method === 'PUT') {
        const input = await body(req);
        if (!input || typeof input !== 'object') return send(res, 400, {error:'Invalid request.'});
        if (saving || input.revision !== revision) return send(res, 409, {error:'Content changed in another session. Reload before saving.'});
        if (!validContent(input.content)) return send(res, 400, {error:'Invalid content. Check all required fields, unique years, and percentage ranges.'});
        saving = true;
        try {
          await mkdir(resolve(dataFile, '..'), {recursive:true});
          await writeFile(dataFile + '.tmp', JSON.stringify(input.content, null, 2) + '\n', {mode:0o600});
          await rename(dataFile + '.tmp', dataFile);
          content = input.content; revision = randomBytes(16).toString('hex');
        } finally { saving = false; }
        return send(res, 200, {content, revision});
      }
      return send(res, 404, {error:'Not found.'});
    }
    if (!['GET','HEAD'].includes(req.method)) return send(res, 405, {error:'Method not allowed.'});
    const route = path.replace(/\/$/, '') || '/';
    const page = route === '/' ? 'index.html' : ['/about','/contact','/admin'].includes(route) ? `${route.slice(1)}.html` : null;
    if (/^\/(?:index|about|contact|admin)\.html$/.test(path) || (page && route !== path)) {
      const destination = page ? route : path === '/index.html' ? '/' : path.slice(0, -5);
      res.writeHead(308, {Location:destination + url.search});
      return res.end();
    }
    const file = resolve(dist, page ?? '.' + decodeURIComponent(path));
    if (file !== dist && !file.startsWith(dist + sep)) return send(res, 403, {error:'Forbidden.'});
    let data;
    try { data = await readFile(file); }
    catch (error) {
      if (error.code === 'ENOENT' || error.code === 'ENOTDIR' || error.code === 'EISDIR') return send(res, 404, {error:'Not found.'});
      throw error;
    }
    const extension = extname(file);
    const cacheControl = extension === '.html' ? 'no-cache' : path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'public, max-age=3600';
    res.writeHead(200, {
      'Content-Type':types[extension] || 'application/octet-stream',
      'Cache-Control':cacheControl,
      'X-Content-Type-Options':'nosniff',
      ...(route === '/admin' ? {'X-Robots-Tag':'noindex'} : {}),
    });
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch (error) {
    console.error(error.message);
    send(res, error.status || (error instanceof SyntaxError || error.message === 'Request too large' ? 400 : 500), {error:error.status ? error.message : 'Unable to process request.', ...(error.fields ? {fields:error.fields} : {})});
  }
});
server.listen(port, () => console.log(`Akshar Academy server listening on port ${server.address().port}`));
