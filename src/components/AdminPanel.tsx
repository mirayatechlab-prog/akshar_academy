import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { EnquiryInbox } from './EnquiryInbox';
import { PhotoField } from './PhotoField';
import { TopperReviewDraft } from './TopperReviewDraft';
import { TopperPortrait, TOPPER_PORTRAIT_FRAMES } from './TopperPortrait';
import { ResilientImage } from './ResilientImage';
import { api, uploadImage, type AcademyContent, type ContentResponse } from '../data/content';
import { CLASS_OPTIONS, type BoardTopper, type FacultyMember, type YearlyResult } from '../data/academyData';

type Kind = 'teachers' | 'results' | 'toppers';
type Field = {key: string; label: string; options?: string[]; optionLabels?: Record<string,string>; multiline?: boolean; type?: string; optional?: boolean};
const teacherFields: Field[] = [
  {key:'name',label:'Name'}, {key:'dept',label:'Department',options:['math','science','commerce'],optionLabels:{math:'Mathematics',science:'Science',commerce:'Languages & Social Science'}},
  {key:'deptLabel',label:'Department label'}, {key:'role',label:'Role'}, {key:'qualification',label:'Qualification'},
  {key:'experience',label:'Experience'}, {key:'classes',label:'Classes taught'},
  {key:'defaultEnquiryClass',label:'Demo class',options:CLASS_OPTIONS},
  {key:'photo',label:'Photo',optional:true},
  {key:'bio',label:'Biography',multiline:true}, {key:'specialties',label:'Specialties (one per line)',multiline:true,optional:true},
  {key:'highlights',label:'Teaching highlights (one per line)',multiline:true,optional:true},
];
const resultFields: Field[] = [
  {key:'photo',label:'Photo',optional:true},
  {key:'cls',label:'Class',options:['10','12']}, {key:'year',label:'Year',type:'number'},
  {key:'passRate',label:'Pass rate (%)',type:'number'}, {key:'topScore',label:'Top score (e.g. 98.5%)'},
  {key:'topperName',label:'Topper name'}, {key:'initials',label:'Topper initials'},
  {key:'distinctionCount',label:'Distinctions (e.g. 75% scored 85%+)'}, {key:'highlightSubject',label:'Subject highlight'},
];
const topperFields: Field[] = [
  {key:'photo',label:'Photo',optional:true},
  {key:'name',label:'Student name'}, {key:'cls',label:'Class',options:['10','12']}, {key:'year',label:'Year',type:'number'},
  {key:'initials',label:'Initials'}, {key:'score',label:'Score (e.g. 94.23 PR or 93.5%)'}, {key:'distinction',label:'Distinction'},
  {key:'schoolRank',label:'School rank (e.g. 1st)',optional:true},
  {key:'personalReview',label:'Student’s personal review (approved for publication)',multiline:true,optional:true},
  {key:'accentTone',label:'Card colour',options:['bg-brand-indigo text-white','bg-brand-ink text-white','bg-brand-red text-white','bg-brand-indigo-dark text-white']},
];
const inputClass = 'w-full rounded-lg border border-brand-border px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-indigo';
const buttonClass = 'rounded-lg bg-brand-indigo px-4 py-2 text-sm font-semibold text-white hover:bg-brand-indigo-dark disabled:opacity-50';
export function AdminPanel({onPublished}: {onPublished: (content: AcademyContent) => void}) {
  const [authenticated, setAuthenticated] = useState(false);
  const [section,setSection] = useState<'content'|'enquiries'>('content');
  const expireSession = useCallback(() => setAuthenticated(false),[]);
  const [loading, setLoading] = useState(true);
  const [password, setPassword] = useState('');
  const [snapshot, setSnapshot] = useState<ContentResponse | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [kind, setKind] = useState<Kind>('teachers');
  const [editor, setEditor] = useState<{index: number | null; draft: Record<string,string>; photoTouched?: boolean} | null>(null);
  const [announcement, setAnnouncement] = useState({enabled:true, text:''});
  useEffect(() => {
    let mounted = true;
    Promise.all([api<{authenticated:boolean}>('session'), api<ContentResponse>('content')])
      .then(([session, data]) => {if (mounted) {setAuthenticated(session.authenticated); setSnapshot(data); setAnnouncement(data.content.announcement);}})
      .catch(e => {if (mounted) setError(e.message);})
      .finally(() => {if (mounted) setLoading(false);});
    return () => {mounted = false;};
  }, []);
  async function login(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError('');
    try {await api('login','POST',{password}); setEditor(null); setNotice(''); setPassword(''); const data = await api<ContentResponse>('content'); setSnapshot(data); setAnnouncement(data.content.announcement); setAuthenticated(true);}
    catch (e) {setError((e as Error).message);} finally {setBusy(false);}
  }
  async function reloadContent() {
    if (busy) return;
    if ((editor || JSON.stringify(announcement) !== JSON.stringify(snapshot?.content.announcement)) && !window.confirm('Reload published content and discard unsaved edits?')) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const data = await api<ContentResponse>('content');
      setSnapshot(data); setAnnouncement(data.content.announcement); setEditor(null);
      onPublished(data.content); setNotice('Latest published content loaded.');
    } catch(e) {setError((e as Error).message);} finally {setBusy(false);}
  }
  async function publish(content: AcademyContent) {
    if (!snapshot || busy) return false;
    setBusy(true); setError(''); setNotice('');
    try {const data = await api<ContentResponse>('content','PUT',{content,revision:snapshot.revision}); setSnapshot(data); onPublished(data.content); setNotice('Changes published.'); return true;}
    catch(e) {setError((e as Error).message); if ((e as Error & {status?:number}).status === 401) setAuthenticated(false); return false;} finally {setBusy(false);}
  }
  const content = snapshot?.content;
  const rows = !content ? [] : kind === 'results'
    ? (['10','12'] as const).flatMap(cls => content.results[cls].map(r => ({...r,cls})))
    : content[kind];
  const fields = kind === 'teachers' ? teacherFields : kind === 'results' ? resultFields : topperFields;
  function openEditor(index: number | null) {
    const row = index === null ? {} : rows[index];
    const draft: Record<string,string> = {};
    for (const field of fields) {
      const value = (row as Record<string,unknown>)[field.key];
      draft[field.key] = Array.isArray(value) ? value.join('\n') : value === undefined ? (field.options?.[0] || '') : String(value);
    }
    setEditor({index,draft}); setError(''); setNotice('');
  }
  function changedRows(next: Array<typeof rows[number]>): AcademyContent {
    if (!content) throw new Error('Content unavailable.');
    if (kind === 'results') {
      const results = { '10': [] as YearlyResult[], '12': [] as YearlyResult[] };
      for (const row of next) {const {cls,...result} = row as YearlyResult & {cls:'10'|'12'}; results[cls].push(result);}
      results['10'].sort((a,b) => a.year-b.year); results['12'].sort((a,b) => a.year-b.year);
      return {...content,results};
    }
    return kind === 'teachers' ? {...content,teachers:next as FacultyMember[]} : {...content,toppers:next as BoardTopper[]};
  }
  async function uploadPhoto(file: File) {
    if (!editor || busy) return;
    setBusy(true); setUploading(true); setError(''); setNotice('');
    try {
      const url = await uploadImage(file);
      setEditor(current => current ? {...current,draft:{...current.draft,photo:url},photoTouched:true} : current);
    } catch (e) {
      setError((e as Error).message);
      if ((e as Error & {status?:number}).status === 401) setAuthenticated(false);
    } finally {setBusy(false); setUploading(false);}
  }
  async function saveRecord(event: FormEvent) {
    event.preventDefault(); if (!editor || busy) return;
    const record: Record<string,unknown> = {...editor.draft};
    for (const field of fields) {
      if (field.type === 'number') record[field.key] = Number(editor.draft[field.key]);
      else record[field.key] = editor.draft[field.key].trim();
    }
    if (kind === 'toppers' && editor.index !== null && !editor.photoTouched && !editor.draft.photo && rows[editor.index].photo === undefined) delete record.photo;
    if (kind === 'teachers') for (const key of ['specialties','highlights']) record[key] = editor.draft[key].split('\n').map(s => s.trim()).filter(Boolean);
    if (kind !== 'results') record.id = editor.index === null ? crypto.randomUUID() : (rows[editor.index] as FacultyMember | BoardTopper).id;
    const next = [...rows];
    if (editor.index === null) next.push(record as unknown as typeof rows[number]); else next[editor.index] = record as unknown as typeof rows[number];
    if (await publish(changedRows(next))) setEditor(null);
  }
  if (loading) return <p className="p-8" role="status">Loading admin panel…</p>;
  return <section className="mx-auto max-w-5xl px-6 py-12">
    <h1 className="text-3xl font-bold">Academy Admin</h1>
    {error && <p role="alert" className="my-4 rounded-lg bg-red-50 p-4 text-red-800">{error}</p>}
    {notice && <p role="status" className="my-4 rounded-lg bg-green-50 p-4 text-green-800">{notice}</p>}
    {!authenticated ? <form onSubmit={login} className="mt-6 max-w-sm space-y-4">
      <label className="block text-sm font-semibold">Admin password<input className={`${inputClass} mt-2`} type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
      <button className={buttonClass} disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
    </form> : content && <>
      <div className="my-6 flex flex-wrap justify-between items-center gap-4"><p className="text-sm text-slate-600">Saved changes are published to the website immediately.</p><button type="button" className="rounded-lg border border-brand-border px-4 py-2 text-sm" disabled={busy} onClick={() => {void reloadContent();}}>Reload published content</button><button className={buttonClass} disabled={busy} onClick={async () => {setBusy(true); try {await api('logout','POST',{}); setAuthenticated(false); setEditor(null); setSection('content');} catch(e) {setError((e as Error).message);} finally {setBusy(false);}}}>Sign out</button></div>
      <div className="mb-6 flex flex-wrap gap-3" aria-label="Admin sections">
        <button type="button" disabled={busy} aria-pressed={section === 'content'} className={section === 'content' ? buttonClass : 'rounded-lg border border-brand-border px-4 py-2 text-sm'} onClick={() => setSection('content')}>Website content</button>
        <button type="button" disabled={busy} aria-pressed={section === 'enquiries'} className={section === 'enquiries' ? buttonClass : 'rounded-lg border border-brand-border px-4 py-2 text-sm'} onClick={() => setSection('enquiries')}>Admission enquiries</button>
      </div>
      {section === 'enquiries' ? <EnquiryInbox onSessionExpired={expireSession} /> : <>
      <form onSubmit={e => {e.preventDefault(); void publish({...content,announcement});}} className="rounded-xl border border-brand-border bg-white p-6 space-y-4">
        <h2 className="text-xl font-bold">Announcement</h2>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={announcement.enabled} onChange={e => setAnnouncement({...announcement,enabled:e.target.checked})} />Show announcement</label>
        <label className="block text-sm font-semibold">Message<textarea className={`${inputClass} mt-2`} required maxLength={500} rows={3} value={announcement.text} onChange={e => setAnnouncement({...announcement,text:e.target.value})} /></label>
        <button className={buttonClass} disabled={busy}>Publish announcement</button>
      </form>
      <div className="my-8 flex flex-wrap gap-3">{(['teachers','results','toppers'] as const).map(tab => <button key={tab} disabled={busy} aria-pressed={kind === tab} className={kind === tab ? buttonClass : 'rounded-lg border border-brand-border px-4 py-2 text-sm'} onClick={() => {setKind(tab); setEditor(null);}}>{tab === 'toppers' ? 'Topper wall' : tab === 'teachers' ? 'Teachers' : 'Board results'}</button>)}</div>
      <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-bold">{kind === 'teachers' ? 'Teachers' : kind === 'results' ? 'Board results' : 'Topper wall'}</h2><button className={buttonClass} disabled={busy} onClick={() => openEditor(null)}>Add {kind === 'teachers' ? 'teacher' : kind === 'toppers' ? 'topper' : 'result'}</button></div>
      {kind === 'results' && <p className="mt-3 text-sm text-slate-600">Use this section for yearly cohort pass rates. Add individual student results, including percentile ranks (PR), under Topper wall.</p>}
      {editor && <form onSubmit={saveRecord} className="my-6 rounded-xl border border-brand-border bg-white p-6">
        <h3 className="mb-5 text-lg font-semibold">{editor.index === null ? 'Add record' : 'Update record'}</h3>
        <fieldset disabled={busy} className="grid sm:grid-cols-2 gap-4">{fields.filter(field => field.key !== 'photo').map(field => <label key={field.key} className={`block text-sm font-semibold ${field.multiline ? 'sm:col-span-2' : ''}`}>{field.label}
          {field.options ? <select className={`${inputClass} mt-2`} value={editor.draft[field.key]} onChange={e => setEditor({...editor,draft:{...editor.draft,[field.key]:e.target.value}})}>{field.options.map(v => <option key={v} value={v}>{field.optionLabels?.[v] || v}</option>)}</select>
          : field.multiline ? <textarea className={`${inputClass} mt-2`} required={!field.optional} rows={3} maxLength={2000} value={editor.draft[field.key]} onChange={e => setEditor({...editor,draft:{...editor.draft,[field.key]:e.target.value}})} />
          : <input className={`${inputClass} mt-2`} type={field.type || 'text'} required={!field.optional} maxLength={2000} step={field.key === 'passRate' ? 'any' : undefined} min={field.key === 'year' ? 2000 : field.key === 'passRate' ? 0 : undefined} max={field.key === 'year' ? 2200 : field.key === 'passRate' ? 100 : undefined} value={editor.draft[field.key]} onChange={e => setEditor({...editor,draft:{...editor.draft,[field.key]:e.target.value}})} />}
        </label>)}</fieldset>
        {kind === 'toppers' && <TopperReviewDraft key={editor.index ?? 'new'} />}
        <PhotoField preview={kind === 'toppers' && editor.index !== null && !editor.photoTouched && rows[editor.index].photo === undefined && TOPPER_PORTRAIT_FRAMES[(rows[editor.index] as BoardTopper).id] ? <TopperPortrait topper={rows[editor.index] as BoardTopper} /> : undefined} value={editor.draft.photo || ''} disabled={busy} uploading={uploading} onChange={photo => setEditor({...editor,draft:{...editor.draft,photo},photoTouched:true})} onUpload={uploadPhoto} />
        <div className="mt-5 flex gap-3"><button className={buttonClass} disabled={busy}>Save and publish</button><button type="button" disabled={busy} className="px-4 py-2 text-sm" onClick={() => setEditor(null)}>Cancel</button></div>
      </form>}
      <ul className="mt-5 divide-y divide-brand-border">{rows.map((row,index) => <li key={kind === 'results' ? `${(row as YearlyResult & {cls:string}).cls}-${(row as YearlyResult).year}` : (row as FacultyMember | BoardTopper).id} className="flex flex-wrap justify-between items-center gap-3 py-4">
        <div className="flex items-center gap-3">
        {kind === 'toppers' ? <TopperPortrait topper={row as BoardTopper} /> : row.photo && <ResilientImage src={row.photo} alt="" className="w-12 h-12 rounded-lg object-cover object-top" />}
        <span>{kind === 'teachers' ? (row as FacultyMember).name : kind === 'results' ? `Class ${(row as YearlyResult & {cls:string}).cls} · ${(row as YearlyResult).year} · ${(row as YearlyResult).topperName}` : `${(row as BoardTopper).name} · Class ${(row as BoardTopper).cls} · ${(row as BoardTopper).year} · ${(row as BoardTopper).score}`}</span></div>
        <div className="flex gap-3"><button className="text-sm text-brand-indigo underline" disabled={busy} onClick={() => openEditor(index)}>Edit</button><button className="text-sm text-red-700 underline" disabled={busy} onClick={async () => {if (window.confirm('Delete this record and publish the change?')) {if (await publish(changedRows(rows.filter((_,i) => i !== index)))) setEditor(null);}}}>Delete</button></div>
      </li>)}</ul>
      {rows.length === 0 && <p className="py-6 text-slate-500">No records yet. Add one to display it on the website.</p>}
      </>}
    </>}
  </section>;
}
