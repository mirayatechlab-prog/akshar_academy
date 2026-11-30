import defaults from './defaultContent.json';
import type { BoardTopper, FacultyMember, YearlyResult } from './academyData';
export interface AcademyContent {
  announcement: {enabled: boolean; text: string};
  teachers: FacultyMember[];
  results: Record<'10' | '12', YearlyResult[]>;
  toppers: BoardTopper[];
}
export const defaultContent = defaults as AcademyContent;
export interface ContentResponse {content: AcademyContent; revision: string}
export async function api<T>(path: string, method = 'GET', data?: unknown): Promise<T> {
  const response = await fetch(`/api/${path}`, {method, credentials:'same-origin', headers: data === undefined ? {} : {'Content-Type':'application/json'}, body:data === undefined ? undefined : JSON.stringify(data)});
  if (!response.headers.get('content-type')?.includes('application/json')) throw new Error('Content server is unavailable.');
  const result = await response.json();
  if (!response.ok) throw Object.assign(new Error(result.error || 'Request failed.'), {status:response.status,fields:result.fields});
  return result;
}

export async function uploadImage(file: File): Promise<string> {
  if (!['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error('Choose a JPEG, PNG, or WebP image.');
  if (file.size > 5 * 1024 * 1024) throw new Error('Image must be 5 MB or smaller.');
  const response = await fetch('/api/images', {method:'POST',credentials:'same-origin',headers:{'Content-Type':file.type},body:file});
  if (!response.headers.get('content-type')?.includes('application/json')) throw new Error('Image server is unavailable.');
  const result = await response.json();
  if (!response.ok) throw Object.assign(new Error(result.error || 'Upload failed.'), {status:response.status,fields:result.fields});
  return result.url;
}
