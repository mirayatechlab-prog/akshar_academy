import {CheckCircle2} from 'lucide-react';
import {COURSE_OFFERINGS} from '../data/academyData';

export function CourseOfferings({dark = false}: {dark?: boolean}) {
  return <ul aria-label="Courses and mediums offered" className="mt-6 grid gap-3">
    {COURSE_OFFERINGS.map(offering => <li key={offering.medium} className={`flex items-start gap-3 rounded-xl border p-4 ${dark ? 'border-white/15 bg-white/5' : 'border-brand-border bg-brand-canvas'}`}>
      <CheckCircle2 aria-hidden="true" className={`mt-0.5 h-4 w-4 shrink-0 ${dark ? 'text-[#FF8A84]' : 'text-brand-indigo'}`} />
      <div>
        <p className={`text-sm font-semibold ${dark ? 'text-white' : 'text-brand-ink'}`}>{offering.classes}</p>
        <p className={`mt-1 text-xs ${dark ? 'text-slate-300' : 'text-slate-600'}`}>{offering.medium} · {offering.boards}</p>
      </div>
    </li>)}
  </ul>;
}
