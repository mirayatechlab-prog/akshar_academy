const text = (v, max = 2000) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
const list = v => Array.isArray(v) && v.length <= 30 && v.every(x => text(x));
const photo = value => typeof value === 'string' && value.length <= 2000 && (!value || /^https:\/\//.test(value) || /^\/(?!\/)/.test(value));
const unique = (rows, key) => new Set(rows.map(key)).size === rows.length;
export function validContent(c) {
  if (!c || typeof c !== 'object') return false;
  if (typeof c.announcement?.enabled !== 'boolean' || !text(c.announcement.text, 500)) return false;
  if (!Array.isArray(c.teachers) || c.teachers.length > 100 || !unique(c.teachers, t => t?.id)) return false;
  if (!c.teachers.every(t => t && ['id','deptLabel','name','role','qualification','experience','classes','defaultEnquiryClass','bio'].every(k => text(t[k])) && ['math','science','commerce'].includes(t.dept) && photo(t.photo) && list(t.specialties) && list(t.highlights))) return false;
  if (!c.results || !['10','12'].every(cls => Array.isArray(c.results[cls]) && c.results[cls].length <= 50 && unique(c.results[cls], r => r?.year) && c.results[cls].every(r => r && Number.isInteger(r.year) && r.year >= 2000 && r.year <= 2200 && (r.photo === undefined || photo(r.photo)) && Number.isFinite(r.passRate) && r.passRate >= 0 && r.passRate <= 100 && ['topScore','topperName','initials','distinctionCount','highlightSubject'].every(k => text(r[k]))))) return false;
  return Array.isArray(c.toppers) && c.toppers.length <= 200 && unique(c.toppers, t => t?.id) && c.toppers.every(t => t && ['10','12'].includes(t.cls) && Number.isInteger(t.year) && t.year >= 2000 && t.year <= 2200 && ['id','name','initials','score','distinction'].every(k => text(t[k])) && (t.photo === undefined || photo(t.photo)) && (t.schoolRank === undefined || t.schoolRank === '' || (typeof t.schoolRank === 'string' && /^[1-9]\d{0,3}(?:st|nd|rd|th)$/i.test(t.schoolRank))) && (t.personalReview === undefined || t.personalReview === '' || text(t.personalReview)) && ['bg-brand-indigo text-white','bg-brand-ink text-white','bg-brand-red text-white','bg-brand-indigo-dark text-white'].includes(t.accentTone));
}
