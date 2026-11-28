import {BookOpen, GraduationCap, Quote} from 'lucide-react';
import {ResilientImage} from './ResilientImage';
import {FOUNDER} from '../data/founder';
import {ScrollReveal} from './MotionPrimitives';

interface FounderProfileProps {
  compact?: boolean;
  onReadMore?: () => void;
}

export function FounderProfile({compact = false, onReadMore}: FounderProfileProps) {
  const headingId = compact ? 'founder-heading' : 'founder-profile-heading';
  return (
    <section id={compact ? 'founder' : 'founder-profile'} aria-labelledby={headingId} className="relative scroll-mt-24 overflow-hidden border-b border-brand-border bg-white py-16 sm:py-20 lg:py-24">
      <div aria-hidden="true" className="pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-full bg-brand-indigo-soft/70 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <ScrollReveal className="lg:col-span-5">
            <div className="relative mx-auto max-w-md">
              <div aria-hidden="true" className="absolute -bottom-3 -left-3 right-6 top-8 rounded-[2rem] border border-brand-indigo/20 bg-brand-indigo-soft sm:-left-4" />
              <figure className="relative overflow-hidden rounded-[1.75rem] border border-brand-border bg-brand-ink shadow-xl shadow-brand-ink/10">
                <div className="relative aspect-[5/5] overflow-hidden bg-slate-100">
                  <ResilientImage src="/assets/academy/arun.jpg" alt="Arun Sir, Founder and Director of Akshar Academy" className="h-full w-full object-cover object-top" />
                  <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-brand-ink/20 to-transparent" />
              <div className="absolute bottom-2 right-0 flex items-center gap-3 rounded-l-md border border-brand-border bg-white px-4 py-3 shadow-lg shadow-brand-ink/10">
                <GraduationCap aria-hidden="true" className="h-6 w-6 text-brand-indigo" />
                <div><p className="font-display text-xl font-bold text-brand-ink">15+ years</p><p className="text-sm text-slate-500">of teaching &amp; mentorship</p></div>
              </div>
                </div>
                <figcaption className="relative px-6 py-5 text-white sm:px-8">
                  <p className="font-display text-2xl font-bold">{FOUNDER.name}</p>
                  <p className="mt-1 text-sm text-slate-300">Founder &amp; Director · Akshar Academy</p>
                  <span aria-hidden="true" className="absolute right-7 top-6 h-9 w-1 rounded-full bg-brand-red" />
                </figcaption>
              </figure>

            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.08} className="lg:col-span-7">
            <p className="flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.16em] text-brand-indigo"><span aria-hidden="true" className="h-px w-8 bg-brand-red" />Meet Our Founder</p>
            <h2 id={headingId} className="mt-5 max-w-2xl text-4xl font-bold leading-[1.1] tracking-tight text-brand-ink sm:text-5xl lg:text-6xl">A teacher at heart.<br /><span className="text-brand-indigo">A mentor for life.</span></h2>
            <p className="mt-5 text-base font-semibold leading-relaxed text-brand-ink">Arun Sir · Engineering expertise. Personal academic guidance.</p>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-500">{FOUNDER.credentials}</p>
            <div className="mt-6 max-w-2xl space-y-4 text-base leading-relaxed text-slate-600">
              {(compact ? ['From engineering classrooms to school and Science education, Arun Sir has guided 1,500+ students with a focus on understanding every concept and building confidence through practice.', FOUNDER.biography[3]] : FOUNDER.biography).map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            </div>
            <blockquote className="mt-7 border-l-2 border-brand-red bg-brand-canvas px-5 py-4 sm:px-6">
              <Quote aria-hidden="true" className="mb-2 h-5 w-5 text-brand-indigo/60" />
              <p className="font-display text-lg font-medium leading-relaxed text-brand-ink sm:text-xl">“{FOUNDER.philosophy}”</p>
              <footer className="mt-3 text-sm font-semibold text-brand-indigo">Arun Sir’s teaching philosophy</footer>
            </blockquote>
            {compact && onReadMore && <button type="button" onClick={onReadMore} className="mt-7 inline-flex items-center justify-center rounded-xl bg-brand-indigo px-6 py-3.5 text-base font-semibold text-white shadow-sm transition-colors hover:bg-brand-indigo-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-indigo focus-visible:ring-offset-4">Discover Arun Sir’s journey</button>}
          </ScrollReveal>
        </div>

        <ScrollReveal className="mt-12 lg:mt-16">
          <dl className="grid grid-cols-2 overflow-hidden rounded-2xl border border-white/10 bg-brand-ink sm:grid-cols-4">
            {FOUNDER.statistics.map((statistic,index) => <div key={statistic.label} className={`flex flex-col px-5 py-7 text-center sm:py-8 ${index % 2 === 0 ? 'border-r border-white/10' : ''} ${index < 2 ? 'border-b border-white/10 sm:border-b-0' : ''} ${index === 1 ? 'sm:border-r sm:border-white/10' : ''}`}>
              <dt className="mt-2 text-sm leading-relaxed text-slate-300">{statistic.label}</dt>
              <dd className="-order-1 mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">{statistic.value}</dd>
            </div>)}
          </dl>
        </ScrollReveal>

        {!compact && <div className="mt-12 grid gap-8 lg:grid-cols-12">
          <ScrollReveal className="rounded-2xl bg-brand-indigo-soft p-6 sm:p-8 lg:col-span-5">
            <BookOpen aria-hidden="true" className="h-7 w-7 text-brand-indigo" />
            <h3 className="mt-4 text-2xl font-bold text-brand-ink">Where expertise meets care.</h3>
            <dl className="mt-6 space-y-5">{FOUNDER.specializations.map(specialization => <div key={specialization.subject} className="border-t border-brand-indigo/15 pt-4">
              <dt className="text-base font-semibold text-brand-indigo">{specialization.subject}</dt>
              <dd className="mt-1 text-base text-slate-600">{specialization.classes}</dd>
            </div>)}</dl>
            <p className="mt-7 text-base leading-relaxed text-slate-600">{FOUNDER.mission}</p>
          </ScrollReveal>
          <ScrollReveal delay={0.06} className="rounded-2xl border border-brand-border p-6 sm:p-8 lg:col-span-7">
            <h3 className="flex items-center gap-3 text-2xl font-bold text-brand-ink"><GraduationCap className="h-6 w-6 text-brand-indigo" aria-hidden="true" />An academic foundation built to teach.</h3>
            <ul className="mt-7 space-y-6">{FOUNDER.qualifications.map(qualification => <li key={qualification.title} className="grid grid-cols-[3.5rem_1fr] gap-4">
              <p className="pt-0.5 font-mono text-sm font-semibold text-brand-indigo">{qualification.year}</p>
              <div className="border-l border-brand-border pl-5"><p className="text-base font-semibold text-brand-ink">{qualification.title}</p>
                {qualification.institution && <p className="mt-1 text-sm leading-relaxed text-slate-600">{qualification.institution}</p>}
                <p className="mt-2 text-sm font-semibold text-brand-indigo">{qualification.result}</p>
              </div>
            </li>)}</ul>
          </ScrollReveal>
        </div>}
      </div>
    </section>
  );
}
