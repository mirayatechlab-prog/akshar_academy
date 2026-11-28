import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {randomBytes} from 'node:crypto';
import {join} from 'node:path';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const imageTypes = {'image/jpeg':'jpg', 'image/png':'png', 'image/webp':'webp'};
export function isImageType(type) {return Object.hasOwn(imageTypes, type);}
function detectType(data) {
  if (data.length >= 24 && data.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) && data.toString('ascii',12,16) === 'IHDR') return 'image/png';
  if (data.length >= 4 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff && data[data.length-2] === 0xff && data[data.length-1] === 0xd9) return 'image/jpeg';
  if (data.length >= 16 && data.toString('ascii',0,4) === 'RIFF' && data.toString('ascii',8,12) === 'WEBP' && data.readUInt32LE(4) === data.length-8) return 'image/webp';
  return null;
}
export async function saveImage(req, directory, type) {
  const tooLarge = () => Object.assign(new Error('Image must be 5 MB or smaller.'),{status:413});
  const chunks = []; let size = 0;
  let exceededLimit = Number(req.headers['content-length']) > MAX_IMAGE_BYTES;
  // Drain oversized requests without retaining their bytes so the client gets
  // a clean error response and the next request can reuse the connection.
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_IMAGE_BYTES) exceededLimit = true;
    if (exceededLimit) chunks.length = 0;
    else chunks.push(chunk);
  }
  if (exceededLimit) throw tooLarge();
  const data = Buffer.concat(chunks);
  if (!isImageType(type) || detectType(data) !== type) throw Object.assign(new Error('Choose a valid JPEG, PNG, or WebP image.'),{status:415});
  const filename = `${randomBytes(16).toString('hex')}.${imageTypes[type]}`;
  await mkdir(directory,{recursive:true});
  await writeFile(join(directory,filename),data,{flag:'wx',mode:0o600});
  return `/api/images/${filename}`;
}
export async function serveImage(req, res, path, directory) {
  const filename = path.slice('/api/images/'.length);
  if (!/^[a-f0-9]{32}\.(jpg|png|webp)$/.test(filename)) return false;
  let data;
  try {data = await readFile(join(directory,filename));}
  catch (error) {if (error.code === 'ENOENT') return false; throw error;}
  const extension = filename.split('.').pop();
  const type = Object.entries(imageTypes).find(([,value]) => value === extension)[0];
  res.writeHead(200,{'Content-Type':type,'Content-Length':data.length,'Cache-Control':'public, max-age=31536000, immutable','X-Content-Type-Options':'nosniff'});
  res.end(req.method === 'HEAD' ? undefined : data);
  return true;
}
