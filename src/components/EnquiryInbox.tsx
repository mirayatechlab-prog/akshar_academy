import {useCallback, useEffect, useRef, useState} from 'react';
import {api} from '../data/content';

type EnquiryStatus = 'new' | 'contacted' | 'closed';
interface Enquiry {
  id:string; referenceId:string; createdAt:string; name:string; phone:string; email:string;
  selectedClass:string; demoSlot:string; message:string; status:EnquiryStatus;
  notification:{status:'pending'|'sent'|'failed'|'not_configured';attempts:number;lastError:string};
}
interface InboxResponse {enquiries:Enquiry[];total:number;emailConfigured:boolean}
const emailLabels = {pending:'Email pending',sent:'Accepted by email server',failed:'Email failed',not_configured:'Email not configured'};
const buttonClass = 'rounded-lg border border-brand-border bg-white px-3 py-2 text-sm font-medium text-brand-indigo hover:bg-brand-indigo-soft disabled:opacity-50';

export function EnquiryInbox({onSessionExpired}:{onSessionExpired:()=>void}) {
  const [data,setData] = useState<InboxResponse | null>(null);
  const [status,setStatus] = useState('all');
  const [offset,setOffset] = useState(0);
  const [loading,setLoading] = useState(true);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const request = useRef(0);
  const handleError = useCallback((failure:Error & {status?:number}) => {
    setError(failure.message);
    if (failure.status === 401) onSessionExpired();
  },[onSessionExpired]);
  const reload = useCallback(async () => {
    const current = ++request.current;
    try {
      const response = await api<InboxResponse>(`enquiries?offset=${offset}&status=${status}`);
      if (current === request.current) {
        if (offset > 0 && offset >= response.total) {setOffset(Math.max(0, Math.floor((response.total - 1) / 20) * 20)); return;}
        setData(response);setError('');
      }
    } catch(failure) {if (current === request.current) handleError(failure as Error);}
    finally {if (current === request.current) setLoading(false);}
  },[offset,status,handleError]);
  useEffect(() => {
    setLoading(true); void reload();
    const interval = window.setInterval(() => {void reload();},30000);
    return () => {request.current++; window.clearInterval(interval);};
  },[reload]);
  async function change(path:string,method:string,payload:unknown) {
    setBusy(true);setError('');
    try {await api(path,method,payload);await reload();}
    catch(failure) {handleError(failure as Error);}
    finally {setBusy(false);}
  }
  return <section className="space-y-5" aria-labelledby="enquiry-inbox-title">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div><h2 id="enquiry-inbox-title" className="text-2xl font-bold">Admission enquiries</h2><p className="mt-1 text-sm text-slate-600">Review requests, follow up, and track email notifications.</p></div>
      <button type="button" className={buttonClass} disabled={busy || loading} onClick={() => {void reload();}}>Refresh</button>
    </div>
    {error && <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-800">{error}</p>}
    {data && !data.emailConfigured && <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">Enquiries are being saved. Email notifications need Gmail SMTP settings in cPanel: SMTP_USER, SMTP_PASS (Google App Password), and ENQUIRY_EMAIL. Configure them and restart the app to enable notifications.</p>}
    <label className="flex items-center gap-3 text-sm font-semibold">Show
      <select className="rounded-lg border border-brand-border bg-white px-3 py-2" value={status} disabled={busy} onChange={event => {setStatus(event.target.value);setOffset(0);}}>
        <option value="all">All enquiries</option><option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option>
      </select>
      {data && <span className="font-normal text-slate-500">{data.total} {data.total === 1 ? 'enquiry' : 'enquiries'}</span>}
    </label>
    {loading ? <p role="status" className="py-6">Loading enquiries…</p> : data?.enquiries.length === 0 ? <p className="rounded-xl border border-brand-border p-6 text-slate-600">No enquiries in this view.</p> : data?.enquiries.map(enquiry => <article key={enquiry.id} className="rounded-xl border border-brand-border bg-white p-5 sm:p-6">
      <div className="flex flex-wrap justify-between gap-4">
        <div><h3 className="text-lg font-bold break-words">{enquiry.name}</h3><p className="mt-1 text-xs text-slate-500">{enquiry.referenceId} · {new Date(enquiry.createdAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'})} IST</p></div>
        <label className="flex items-center gap-2 text-sm">Status<select aria-label={`Status for ${enquiry.referenceId}`} className="rounded-lg border border-brand-border px-3 py-2" value={enquiry.status} disabled={busy} onChange={event => {void change(`enquiries/${enquiry.id}`,'PATCH',{status:event.target.value});}}><option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option></select></label>
      </div>
      <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
        <div><dt className="text-slate-500">Mobile</dt><dd className="mt-1"><a href={`tel:${enquiry.phone.replace(/[^\d+]/g,'')}`} className="text-brand-indigo underline">{enquiry.phone}</a></dd></div>
        <div><dt className="text-slate-500">Email</dt><dd className="mt-1 break-words">{enquiry.email ? <a href={`mailto:${enquiry.email}`} className="text-brand-indigo underline">{enquiry.email}</a> : 'Not provided'}</dd></div>
        <div><dt className="text-slate-500">Class</dt><dd className="mt-1">{enquiry.selectedClass}</dd></div>
        <div><dt className="text-slate-500">Preferred demo slot</dt><dd className="mt-1">{enquiry.demoSlot}</dd></div>
      </dl>
      {enquiry.message && <p className="mt-5 whitespace-pre-wrap break-words rounded-lg bg-brand-canvas p-4 text-sm text-slate-700">{enquiry.message}</p>}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-brand-border pt-4">
        <div><p className={`text-xs font-semibold ${enquiry.notification.status === 'failed' ? 'text-red-700' : 'text-slate-600'}`}>{emailLabels[enquiry.notification.status]}</p>{enquiry.notification.lastError && <p className="mt-1 text-xs text-red-700">{enquiry.notification.lastError}</p>}</div>
        <div className="flex gap-3">
          {(enquiry.notification.status === 'failed' || enquiry.notification.status === 'not_configured' || enquiry.notification.attempts >= 3 && enquiry.notification.status === 'pending') && <button type="button" className={buttonClass} disabled={busy || !data.emailConfigured} onClick={() => {void change(`enquiries/${enquiry.id}/notify`,'POST',{});}}>Retry email</button>}
          <button type="button" className="text-sm text-red-700 underline disabled:opacity-50" disabled={busy} onClick={() => {if (window.confirm('Permanently delete this admission enquiry?')) void change(`enquiries/${enquiry.id}`,'DELETE',{});}}>Delete</button>
        </div>
      </div>
    </article>)}
    {data && <div className="flex items-center justify-between gap-4">
      <button type="button" className={buttonClass} disabled={busy || loading || offset === 0} onClick={() => setOffset(Math.max(0,offset-20))}>Previous</button>
      <span className="text-xs text-slate-500">{data.total ? `${offset+1}–${Math.min(offset+20,data.total)} of ${data.total}` : '0 enquiries'}</span>
      <button type="button" className={buttonClass} disabled={busy || loading || offset+20 >= data.total} onClick={() => setOffset(offset+20)}>Next</button>
    </div>}
  </section>;
}
