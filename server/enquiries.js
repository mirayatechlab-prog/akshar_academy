import {readFile,writeFile,mkdir,rename} from 'node:fs/promises';
import {dirname} from 'node:path';
import {randomBytes} from 'node:crypto';
import {validateEnquiry,enquiryStatuses} from './enquiry-schema.js';

const fail = (message,status) => Object.assign(new Error(message),{status});
const payloadKeys = ['name','phone','email','selectedClass','demoSlot','message'];
export async function createEnquiryStore(file,notifier,{now=Date.now} = {}) {
  let records = [];
  try {
    const stored = JSON.parse(await readFile(file,'utf8'));
    if (stored.version !== 1 || !Array.isArray(stored.enquiries) || !stored.enquiries.every(r => r && typeof r.id === 'string' && r.referenceId && r.createdAt && enquiryStatuses.includes(r.status) && r.notification && ['pending','sent','failed','not_configured'].includes(r.notification.status))) throw new Error('Invalid enquiry storage file. Restore a backup.');
    records = stored.enquiries;
  } catch (error) {if (error.code !== 'ENOENT') throw error;}
  let writes = Promise.resolve();
  let flushing = null;
  let activeId = null;
  function transact(change) {
    const operation = writes.then(async () => {
      const next = structuredClone(records);
      const result = change(next);
      await mkdir(dirname(file),{recursive:true,mode:0o700});
      await writeFile(file+'.tmp',JSON.stringify({version:1,enquiries:next},null,2)+'\n',{mode:0o600});
      await rename(file+'.tmp',file);
      records = next;
      return structuredClone(result);
    });
    writes = operation.catch(() => {});
    return operation;
  }
  const find = (list,id) => {const record = list.find(r => r.id === id); if (!record) throw fail('Enquiry not found.',404); return record;};
  const store = {
    async submit(input) {
      const values = validateEnquiry(input);
      return transact(list => {
        const existing = list.find(r => r.id === values.submissionId);
        if (existing) {
          if (!payloadKeys.every(key => existing[key] === values[key])) throw fail('This enquiry was already received. Start a new enquiry to change its details.',409);
          return {record:existing,duplicate:true};
        }
        const {submissionId,...details} = values;
        const record = {
          id:submissionId,referenceId:`AK-${randomBytes(6).toString('hex').toUpperCase()}`,
          ...details,createdAt:new Date(now()).toISOString(),status:'new',
          notification:{status:notifier.configured ? 'pending' : 'not_configured',attempts:0,lastAttemptAt:null,lastError:''},
        };
        list.push(record);
        return {record,duplicate:false};
      });
    },
    list({offset=0,limit=20,status='all'} = {}) {
      const filtered = records.filter(r => status === 'all' || r.status === status).slice().reverse();
      return structuredClone({enquiries:filtered.slice(offset,offset+limit),total:filtered.length,emailConfigured:notifier.configured});
    },
    async updateStatus(id,status) {
      if (!enquiryStatuses.includes(status)) throw fail('Choose a valid enquiry status.',400);
      return transact(list => {const record=find(list,id); record.status=status; return record;});
    },
    async remove(id) {
      if (activeId === id) throw fail('Email notification is in progress. Try deleting again shortly.',409);
      return transact(list => {const record=find(list,id); list.splice(list.indexOf(record),1); return {deleted:true};});
    },
    async retry(id) {
      if (!notifier.configured) throw fail('Configure Gmail SMTP in cPanel before retrying email.',409);
      if (activeId === id) throw fail('Email notification is already in progress.',409);
      return transact(list => {
        const record=find(list,id);
        if (record.notification.status === 'sent') throw fail('The mail server already accepted this notification.',409);
        record.notification={status:'pending',attempts:0,lastAttemptAt:null,lastError:''};
        return record;
      });
    },
    async flush() {
      if (!notifier.configured) return;
      if (flushing) return flushing;
      flushing = (async () => {
        for (let count=0;count<5;count++) {
          const candidate = records.find(r => ['pending','failed','not_configured'].includes(r.notification.status) && r.notification.attempts < 3 && (!r.notification.lastAttemptAt || now()-Date.parse(r.notification.lastAttemptAt) >= 60000 * 2 ** Math.max(0,r.notification.attempts-1)));
          if (!candidate) return;
          activeId = candidate.id;
          try {
            const current = await transact(list => {
              const record=find(list,candidate.id);
              record.notification.status='pending'; record.notification.attempts++;
              record.notification.lastAttemptAt=new Date(now()).toISOString();
              return record;
            });
            let lastError = '';
            try {await notifier.send(current);}
            catch(error) {lastError=error.code === 'EAUTH' ? 'Email authentication failed. Check your mail API key or SMTP credentials.' : 'Email could not be sent. Check mail settings and hosting network access.';}
            await transact(list => {
              const record=find(list,candidate.id);
              record.notification.status=lastError ? 'failed' : 'sent';
              record.notification.lastError=lastError;
              return record;
            });
          } finally {activeId=null;}
        }
      })();
      try {await flushing;} finally {flushing=null;}
    },
  };
  return store;
}
