import {CheckCircle2} from 'lucide-react';
import {COURSE_OFFERINGS} from '../data/academyData';

export function CourseOfferings({dark = false, compact = false}: {dark?: boolean; compact?: boolean}) {
  return <ul aria-label="Courses and mediums offered" className={`${compact ? 'mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5' : 'mt-6 grid gap-3'}`}>
    {COURSE_OFFERINGS.map(offering => <li key={offering.medium} className={`flex items-start gap-2.5 rounded-xl border ${compact ? 'px-3.5 py-2.5' : 'p-4'} ${dark ? 'border-white/15 bg-white/5' : 'border-brand-border bg-brand-canvas'}`}>
      <CheckCircle2 aria-hidden="true" className={`mt-0.5 h-4 w-4 shrink-0 ${dark ? 'text-[#FF8A84]' : 'text-brand-indigo'}`} />
      <div>
        <p className={`${compact ? 'text-[14px]' : 'text-sm'} font-semibold ${dark ? 'text-white' : 'text-brand-ink'}`}>{offering.classes}</p>
        <p className={`${compact ? 'mt-0.5 text-[12px]' : 'mt-1 text-xs'} ${dark ? 'text-slate-300' : 'text-slate-600'}`}>{offering.medium} · {offering.boards}</p>
      </div>
    </li>)}
  </ul>;
}
