import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ACADEMY_PILLARS,
  BENTO_PILLARS,
  HERO_METRICS,
  IMAGES,
  PROGRAMS,
  TESTIMONIALS,
  type FacultyDept,
  type FacultyMember,
  type ProgramItem,
} from '../data/academyData';
import type { AcademyContent } from '../data/content';
import { AcademicBgMotifs } from './AcademicBgMotifs';
import { CourseOfferings } from './CourseOfferings';
import { FounderProfile } from './FounderProfile';
import { FaqSection } from './FaqSection';
import {
  AnimatedMetricValue,
  EASE_OUT_EXPO,
  ScrollReveal,
} from './MotionPrimitives';
import { ResilientImage } from './ResilientImage';
import { TopperPortrait } from './TopperPortrait';
import { boardPerformance } from '../lib/boardPerformance';

const LearningLab = lazy(() => import('./LearningLab'));

interface HomeViewProps {
  onViewFounder?: () => void;
  content: AcademyContent;
  onOpenSyllabus: (program: ProgramItem) => void;
  onOpenFaculty: (faculty: FacultyMember) => void;
  onBookDemo: (prefillClass?: string, prefillNote?: string) => void;
  onNavigateSection: (sectionId: string) => void;
}

const FACULTY_FILTERS: Array<{ id: FacultyDept; label: string }> = [
  { id: 'all', label: 'All Faculties' },
  { id: 'math', label: 'Mathematics' },
  { id: 'science', label: 'Science' },
  { id: 'commerce', label: 'Languages & Social Science' },
];

const TOPPER_FILTERS: Array<{ id: 'all' | '10' | '12'; label: string }> = [
  { id: 'all', label: 'All Achievers' },
  { id: '10', label: 'Class 10' },
  { id: '12', label: 'Class 12' },
];

export function HomeView({
  onViewFounder,
  content,
  onOpenSyllabus,
  onOpenFaculty,
  onBookDemo,
  onNavigateSection,
}: HomeViewProps) {
  const [heroTrackId, setHeroTrackId] = useState<string>(PROGRAMS[1].id);
  const [facultyDept, setFacultyDept] = useState<FacultyDept>('all');
  const [selectedClass, setSelectedClass] = useState<'10' | '12'>('10');
  const [selectedYear, setSelectedYear] = useState<number>(Math.max(0, ...content.results['10'].map(r => r.year))); 
  const [topperFilter, setTopperFilter] = useState<'all' | '10' | '12'>('all');
  const [lightboxPoster, setLightboxPoster] = useState<{ image: string; title: string } | null>(null);

  useEffect(() => {
    if (!lightboxPoster) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxPoster(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxPoster]);

  const activeHeroTrack =
    PROGRAMS.find((p) => p.id === heroTrackId) ?? PROGRAMS[1];

  const filteredFaculties = useMemo(
    () =>
      facultyDept === 'all'
        ? content.teachers
        : content.teachers.filter((f) => f.dept === facultyDept),
    [facultyDept, content.teachers]
  );

  const featuredHscTopper = content.toppers.find(t => t.id === 'yuvrajsinh-jadeja-2026');
  const classSeries = boardPerformance(content, selectedClass);
  const matchingYearIdx = classSeries.findIndex(r => r.year === selectedYear);
  const activeYearIdx = matchingYearIdx >= 0 ? matchingYearIdx : classSeries.length - 1;
  const activeResult =
    classSeries[activeYearIdx] ?? classSeries[classSeries.length - 1];

  const distinctionPercent = useMemo(() => {
    const match = activeResult?.distinctionCount.match(/(\d+)%/);
    return match ? Math.min(100, Math.max(0, Number(match[1]))) : 0;
  }, [activeResult]);

  const handleStepYear = (delta: -1 | 1) => {
    if (!classSeries.length) return;
    const nextIdx = Math.min(
      classSeries.length - 1,
      Math.max(0, activeYearIdx + delta)
    );
    setSelectedYear(classSeries[nextIdx].year);
  };

  const latestCohort = content.results['10'].at(-1);
  const leadingSscTopper = content.toppers.filter(t => t.cls === '10' && t.score.endsWith(' PR')).sort((a,b) => parseFloat(b.score) - parseFloat(a.score))[0];
  const heroMetrics = HERO_METRICS.map(metric => metric.label === 'Class 10 Board Pass Rate' ? latestCohort ? {...metric, value: `${latestCohort.passRate.toFixed(1)}%`, sub: `${latestCohort.year} Academic Session`} : {value: leadingSscTopper?.score ?? '—', label: 'SSC Achiever Percentile', sub: leadingSscTopper ? `${leadingSscTopper.name} · ${leadingSscTopper.year}` : 'No results published'} : metric);

  const filteredToppers = useMemo(
    () =>
      topperFilter === 'all'
        ? content.toppers
        : content.toppers.filter((t) => t.cls === topperFilter),
    [topperFilter, content.toppers]
  );

  return (
    <div className="bg-brand-canvas">
      {/* SECTION 1: FLAGSHIP EDITORIAL HERO & ACADEMIC PROOF STRIP */}
      <section
        id="hero"
        className="relative overflow-hidden bg-brand-ink text-white border-b border-white/10"
      >
        {/* Architectural Drafting Grid & Brand Indigo / Vermilion Atmosphere */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-dark-editorial-grid"
        />
        <AcademicBgMotifs preset="hero" variant="dark" />
        <motion.div
          aria-hidden="true"
          animate={{ opacity: [0.45, 0.65, 0.45], scale: [1, 1.05, 1] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-32 -left-24 w-[560px] h-[560px] rounded-full bg-brand-indigo/55 blur-3xl"
        />
        <motion.div
          aria-hidden="true"
          animate={{ opacity: [0.22, 0.36, 0.22], scale: [1, 1.06, 1] }}
          transition={{
            duration: 9,
            delay: 1.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="pointer-events-none absolute -bottom-24 right-0 w-[440px] h-[440px] rounded-full bg-brand-red/30 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-6 lg:px-8 pt-12 pb-14 lg:pt-20 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Hero Left: Commanding Display Headline & Interactive Track Selector */}
            <div className="lg:col-span-6 flex flex-col justify-between py-1">
              <div>
                <p className="text-xs font-semibold text-[#FF8A84] tracking-wide">
                  Classes 5–12 Science · Board &amp; Foundation Coaching · Admissions
                  Open 2026–27
                </p>

                <h1 className="mt-5 text-[clamp(2.5rem,4.6vw,4.15rem)] font-bold tracking-tight leading-[1.04] text-white max-w-xl">
                  Every great future begins with{' '}
                  <span className="relative inline-block text-[#FF7A73]">
                    a clear spark.
                    <motion.span
                      aria-hidden="true"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{
                        duration: 0.65,
                        delay: 0.18,
                        ease: EASE_OUT_EXPO,
                      }}
                      className="absolute left-0 right-0 -bottom-1.5 h-[3px] origin-left rounded-full bg-brand-red"
                    />
                  </span>
                </h1>

                <p className="mt-6 text-base sm:text-lg leading-relaxed text-slate-300 max-w-xl tracking-[0.01em]">
                  Small-batch classroom mentorship, first-principles conceptual
                  clarity, and structured board exam mastery—guided directly by
                  experienced subject specialists in Gujarat.
                </p>

                <CourseOfferings dark compact />

                {/* Interactive Class Track Switcher inside Hero */}
                <div className="mt-6">
                  <span className="block text-xs font-medium text-slate-400 mb-2">
                    Choose a learning track to preview batch structure
                  </span>
                  <div
                    role="tablist"
                    aria-label="Preview learning tracks"
                    className="inline-flex flex-wrap items-center gap-1 p-1 bg-brand-surface border border-white/10 rounded-xl"
                  >
                    {PROGRAMS.map((track, idx) => {
                      const active = track.id === activeHeroTrack.id;
                      return (
                        <button
                          key={track.id}
                          id={`hero-track-tab-${track.id}`}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          aria-controls="hero-track-panel"
                          onClick={() => setHeroTrackId(track.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'ArrowRight') {
                              e.preventDefault();
                              setHeroTrackId(PROGRAMS[(idx + 1) % PROGRAMS.length].id);
                            } else if (e.key === 'ArrowLeft') {
                              e.preventDefault();
                              setHeroTrackId(PROGRAMS[(idx - 1 + PROGRAMS.length) % PROGRAMS.length].id);
                            }
                          }}
                          className={`relative px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6C7FF] ${
                            active
                              ? 'text-white'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="hero-track-active"
                              transition={{
                                type: 'spring',
                                stiffness: 420,
                                damping: 32,
                              }}
                              className="absolute inset-0 rounded-lg bg-brand-indigo shadow-sm"
                            />
                          )}
                          <span className="relative z-10">
                            {track.classesLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.p
                      id="hero-track-panel"
                      role="tabpanel"
                      aria-labelledby={`hero-track-tab-${activeHeroTrack.id}`}
                      key={activeHeroTrack.id}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                      className="mt-3 text-xs sm:text-sm text-slate-300/90"
                    >
                      <span className="font-semibold text-white">
                        {activeHeroTrack.tier}:
                      </span>{' '}
                      {activeHeroTrack.subtitle} · {activeHeroTrack.schedule} ·{' '}
                      <span className="font-mono text-[#D6C7FF] tabular-nums">
                        {activeHeroTrack.batchCap}
                      </span>
                    </motion.p>
                  </AnimatePresence>
                </div>

                {/* Primary & Secondary Actions */}
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <motion.button
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    onClick={() =>
                      onBookDemo(
                        activeHeroTrack.defaultEnquiryClass,
                        `Requesting a free demo class for ${activeHeroTrack.title}.`
                      )
                    }
                    className="group inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-brand-red hover:bg-brand-red-dark rounded-xl shadow-lg shadow-brand-red/30 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-ink"
                  >
                    Book Free Demo Class
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </motion.button>

                  <motion.button
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    onClick={() => onOpenSyllabus(activeHeroTrack)}
                    className="group inline-flex items-center gap-1.5 px-5 py-3.5 text-sm font-semibold text-white hover:text-[#E3D9FF] rounded-xl border border-white/20 hover:border-white/40 bg-white/5 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    Inspect Track Syllabus
                    <ArrowUpRight
                      className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </motion.button>
                </div>
              </div>

              <div className="mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300/85">
                <span>1:1 Weekly Doubt Clinics</span>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <span>NCERT &amp; Board Paper Mastery</span>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <span>Monthly Parent Progress Reports</span>
              </div>
            </div>

            {/* Hero Right: Full-Bleed Stretched Editorial Classroom Showcase */}
            <motion.div
              initial={{ opacity: 0.85, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
              className="lg:col-span-6 flex"
            >
              <div className="group relative w-full min-h-[320px] sm:min-h-[420px] lg:min-h-full rounded-2xl overflow-hidden bg-brand-surface border border-white/15 shadow-2xl shadow-black/40">
                <ResilientImage
                  src={IMAGES.heroClassroom}
                  alt="Students learning geometry concepts with a mentor at Akshar Academy"
                  loading="eager"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-brand-ink/90 via-brand-ink/45 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-4 text-white">
                  <div>
                    <p className="text-sm font-semibold tracking-tight">
                      Interactive Concept-First Classrooms
                    </p>
                    <p className="text-xs text-slate-200/90 mt-0.5">
                      {activeHeroTrack.title} · {activeHeroTrack.assessmentCadence}
                    </p>
                  </div>
                  <span className="hidden sm:inline-block font-mono text-xs text-[#D6C7FF] tabular-nums shrink-0">
                    Gujarat Campus
                  </span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Full-Width 4-Column Academic Proof Strip Anchored Inside Hero */}
          <ScrollReveal delay={0.05} y={14}>
            <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 border border-white/15 rounded-2xl bg-brand-surface/75 backdrop-blur-md divide-y sm:divide-y-0 divide-x-0 sm:divide-x divide-white/10 overflow-hidden">
              {heroMetrics.map((metric, idx) => (
                <div
                  key={metric.label}
                  className={`p-5 sm:p-6 transition-colors duration-150 hover:bg-white/[0.04] ${
                    idx === 2 ? 'border-t sm:border-t-0 lg:border-t-0' : ''
                  } ${idx % 2 === 1 ? 'border-l sm:border-l border-white/10' : ''}`}
                >
                  <AnimatedMetricValue
                    value={metric.value}
                    className="block font-mono text-2xl sm:text-3xl font-semibold tracking-tight text-white tabular-nums"
                  />
                  <div className="mt-1.5 text-sm font-semibold text-[#E3D9FF]">
                    {metric.label}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-400">
                    {metric.sub}
                  </div>
                </div>
              ))}
            </div>
          </ScrollReveal>

          {/* Subtle Scroll Discovery Cue */}
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={() => onNavigateSection('programs')}
              className="group inline-flex items-center gap-2 text-xs font-medium text-slate-300/80 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6C7FF] rounded-md px-2 py-1"
            >
              <span>Explore Programs &amp; Method</span>
              <motion.span
                aria-hidden="true"
                animate={{ y: [0, 3, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              >
                <ArrowDown className="w-3.5 h-3.5 text-[#FF8A84]" />
              </motion.span>
            </button>
          </div>
        </div>
      </section>

      <FounderProfile compact onReadMore={onViewFounder} />

      {/* SECTION 2: ASYMMETRIC BENTO (WHY AKSHAR) & ACADEMIC PROGRAMS */}
      <section className="relative overflow-hidden py-20 lg:py-24">
        <AcademicBgMotifs preset="bento" variant="light" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
          <ScrollReveal>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-brand-indigo">
                  Why Families Choose Akshar Academy
                </p>
                <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-brand-ink">
                  Everything students need to learn calmly and perform reliably.
                </h2>
              </div>
              <p className="text-sm sm:text-base text-slate-600 max-w-md leading-relaxed">
                Academic confidence is never accidental. It is built through
                clear teaching, steady weekly feedback, and mentors who notice
                every learner.
              </p>
            </div>
          </ScrollReveal>

          {/* Asymmetric 12-Col Bento Grid with Signature Indigo Lead Card */}
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-5">
            {BENTO_PILLARS.map((item, idx) => {
              const isLeadCard = idx === 0;
              return (
                <ScrollReveal
                  key={item.index}
                  delay={idx * 0.06}
                  className={item.span}
                >
                  <article
                    className={`group relative h-full overflow-hidden rounded-2xl border p-7 sm:p-8 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 ${
                      isLeadCard
                        ? 'bg-brand-indigo text-white border-brand-indigo shadow-md shadow-brand-indigo/15'
                        : 'bg-white text-brand-ink border-brand-border hover:border-brand-indigo/40 hover:shadow-md hover:shadow-brand-indigo/[0.06]'
                    }`}
                  >
                    {/* Animated Top Accent Hairline on Hover */}
                    {!isLeadCard && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-brand-indigo to-brand-red origin-left scale-x-0 transition-transform duration-200 group-hover:scale-x-100"
                      />
                    )}
                    {isLeadCard && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-16 -bottom-16 w-56 h-56 rounded-full bg-brand-red/20 blur-3xl"
                      />
                    )}

                    <div className="relative">
                      <div className="flex items-center justify-between gap-4 text-xs">
                        <span
                          className={`font-mono font-semibold tabular-nums ${
                            isLeadCard ? 'text-[#FFD5D2]' : 'text-brand-red'
                          }`}
                        >
                          {item.index}.
                        </span>
                        <span
                          className={`font-mono tabular-nums ${
                            isLeadCard ? 'text-white/80' : 'text-brand-indigo'
                          }`}
                        >
                          {item.metric}
                        </span>
                      </div>
                      <h3
                        className={`mt-4 text-xl sm:text-2xl font-bold tracking-tight ${
                          isLeadCard ? 'text-white' : 'text-brand-ink'
                        }`}
                      >
                        {item.title}
                      </h3>
                      <p
                        className={`mt-2 text-sm font-medium ${
                          isLeadCard ? 'text-[#E3D9FF]' : 'text-brand-ink/85'
                        }`}
                      >
                        {item.lead}
                      </p>
                      <p
                        className={`mt-3 text-sm leading-relaxed max-w-prose ${
                          isLeadCard ? 'text-white/85' : 'text-slate-600'
                        }`}
                      >
                        {item.description}
                      </p>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>

          {/* Academic Programs Subsection */}
          <div id="programs" className="scroll-mt-24 pt-20 lg:pt-24">
            <ScrollReveal>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold text-brand-indigo">
                    Academic Programs · Classes 5–12
                  </p>
                  <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-brand-ink">
                    Structured batches for every academic milestone.
                  </h2>
                </div>
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onBookDemo()}
                  className="group self-start md:self-auto inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-brand-indigo hover:text-brand-indigo-dark bg-white border border-brand-border hover:border-brand-indigo/40 rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  Ask About Batch Timings
                  <ArrowUpRight
                    className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </motion.button>
              </div>
            </ScrollReveal>

            <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
              {PROGRAMS.map((program, idx) => {
                const isFlagship = program.id === 'board-prep';
                return (
                  <ScrollReveal key={program.id} delay={idx * 0.07}>
                    <article
                      className={`group relative h-full overflow-hidden bg-white rounded-2xl border p-7 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 ${
                        isFlagship
                          ? 'border-brand-indigo/50 shadow-md shadow-brand-indigo/[0.08]'
                          : 'border-brand-border hover:border-brand-indigo/40 hover:shadow-md hover:shadow-brand-indigo/[0.05]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-0 top-0 h-[3px] ${
                          isFlagship
                            ? 'bg-gradient-to-r from-brand-indigo via-brand-red to-brand-indigo'
                            : 'bg-brand-indigo origin-left scale-x-0 transition-transform duration-200 group-hover:scale-x-100'
                        }`}
                      />

                      <div>
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span className="font-semibold text-brand-indigo">
                            0{idx + 1}. {program.tier}
                          </span>
                          <span className="font-mono tabular-nums">
                            {program.batchCap}
                          </span>
                        </div>

                        <h3 className="mt-4 text-2xl font-bold tracking-tight text-brand-ink">
                          {program.title}
                        </h3>
                        <p className="mt-1 text-sm font-medium text-slate-700">
                          {program.subtitle}
                        </p>
                        <p className="mt-3 text-sm leading-relaxed text-slate-600">
                          {program.summary}
                        </p>

                        <div className="mt-6 pt-5 border-t border-brand-border space-y-2.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-slate-500">Cadence</span>
                            <span className="font-medium text-brand-ink">
                              {program.schedule}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-slate-500">Assessments</span>
                            <span className="font-medium text-brand-ink">
                              {program.assessmentCadence}
                            </span>
                          </div>
                          <div className="pt-2 text-slate-500 leading-relaxed">
                            {program.subjects.join(' · ')}
                          </div>
                        </div>
                      </div>

                      <div className="mt-7 pt-5 border-t border-brand-border flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => onOpenSyllabus(program)}
                          className="text-sm font-semibold text-brand-indigo hover:text-brand-red transition-colors whitespace-nowrap"
                        >
                          Inspect Syllabus
                        </button>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={() =>
                            onBookDemo(
                              program.defaultEnquiryClass,
                              `Enquiring about ${program.title} batch availability.`
                            )
                          }
                          className={`inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                            isFlagship
                              ? 'bg-brand-red text-white hover:bg-brand-red-dark'
                              : 'text-brand-ink bg-brand-indigo-soft hover:bg-brand-indigo hover:text-white'
                          }`}
                        >
                          Enquire
                          <ArrowUpRight
                            className="w-3.5 h-3.5"
                            aria-hidden="true"
                          />
                        </motion.button>
                      </div>
                    </article>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section id="learning-lab" aria-label="Interactive Learning Lab" className="scroll-mt-24 border-y border-brand-border bg-brand-canvas">
        <Suspense fallback={<p role="status" className="mx-auto max-w-7xl px-6 py-16 text-slate-600">Loading interactive lessons…</p>}><LearningLab /></Suspense>
      </section>

      {/* SECTION 3: SUBJECT SPECIALIST FACULTIES */}
      <section
        id="faculties"
        className="relative overflow-hidden scroll-mt-20 py-20 lg:py-24 bg-white border-y border-brand-border"
      >
        <AcademicBgMotifs preset="faculties" variant="light" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
          <ScrollReveal>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-brand-indigo">
                  Faculty &amp; Mentorship
                </p>
                <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-brand-ink">
                  Learn from dedicated subject specialists.
                </h2>
                <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
                  Every batch is taught directly by senior mentors with a decade
                  or more of board exam coaching experience.
                </p>
              </div>

              {/* Interactive Department Segmented Control with Gliding Pill Indicator */}
              <div
                role="group"
                aria-label="Filter faculty by department"
                className="inline-flex flex-wrap items-center gap-1 p-1 bg-brand-canvas border border-brand-border rounded-xl self-start lg:self-auto"
              >
                {FACULTY_FILTERS.map((filter) => {
                  const isActive = facultyDept === filter.id;
                  return (
                    <button
                      key={filter.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setFacultyDept(filter.id)}
                      className={`relative px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-indigo ${
                        isActive
                          ? 'text-white'
                          : 'text-slate-600 hover:text-brand-ink'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="faculty-dept-active"
                          transition={{
                            type: 'spring',
                            stiffness: 420,
                            damping: 32,
                          }}
                          className="absolute inset-0 rounded-lg bg-brand-indigo shadow-sm"
                        />
                      )}
                      <span className="relative z-10">{filter.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </ScrollReveal>

          {filteredFaculties.length === 0 && <p className="mt-10 text-slate-600">No teachers published in this department yet.</p>}
          <motion.div
            layout
            className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            <AnimatePresence mode="popLayout">
              {filteredFaculties.map((faculty) => (
                <motion.button
                  key={faculty.id}
                  type="button"
                  onClick={() => onOpenFaculty(faculty)}
                  aria-label={`View ${faculty.name}’s profile`}
                  aria-haspopup="dialog"
                  layout
                  initial={{ opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 8 }}
                  transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                  className="group relative flex cursor-pointer flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-indigo focus-visible:ring-offset-4 overflow-hidden rounded-2xl border border-white/10 bg-brand-ink text-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-indigo/15"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-brand-surface">
                    <ResilientImage
                      src={faculty.photo}
                      alt={`${faculty.name}, ${faculty.role}`}
                      className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-brand-ink to-transparent"
                    />
                  </div>
                  <div className="flex flex-1 flex-col px-5 pb-5 pt-2">
                    <h3 className="text-xl font-bold tracking-tight text-white">{faculty.name}</h3>
                    <p className="mt-1.5 text-sm font-semibold leading-snug text-[#D6C7FF]">{faculty.deptLabel}</p>
                    <p className="mt-1 text-sm leading-snug text-slate-200">{faculty.experience} · {faculty.qualification}</p>
                    <div className="mt-auto pt-4">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-3.5">
                        <span className="font-mono text-xs text-slate-300">{faculty.classes}</span>
                        <span className="text-xs font-semibold text-[#FF8A84] group-hover:underline">View profile →</span>
                      </div>
                    </div>
                  </div>
                </motion.button>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* SECTION 4: INTERACTIVE 5-YEAR BOARD RESULTS, TOPPERS & VOICES */}
      <section id="results" className="scroll-mt-20">
        {/* Deep Indigo-Ink Analytical Board Results Explorer */}
        <div className="relative overflow-hidden bg-brand-ink text-white py-20 lg:py-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-dark-editorial-grid"
          />
          <AcademicBgMotifs preset="results" variant="dark" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-1/4 w-[480px] h-[480px] rounded-full bg-brand-indigo/35 blur-3xl"
          />

          <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
            <ScrollReveal>
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold text-[#FF8A84] tracking-wide">
                    Board Performance {classSeries.length > 0 && `· ${classSeries[0].year}${classSeries.length > 1 ? `–${classSeries[classSeries.length - 1].year}` : ''}`}
                  </p>
                  <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-white">
                    Celebrating our board achievers.
                  </h2>
                </div>

                {/* Class 10 / Class 12 Segmented Toggle with Gliding Indicator */}
                <div className="flex flex-wrap items-center gap-3">
                  <div
                    role="tablist"
                    aria-label="Select board exam class"
                    className="inline-flex items-center gap-1 p-1 bg-brand-surface border border-white/10 rounded-xl"
                  >
                    {(['10', '12'] as const).map((cls) => {
                      const active = selectedClass === cls;
                      return (
                        <button
                          key={cls}
                          id={`results-class-tab-${cls}`}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          aria-controls="results-class-panel"
                          onClick={() => setSelectedClass(cls)}
                          onKeyDown={(e) => {
                            if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                              e.preventDefault();
                              setSelectedClass(cls === '10' ? '12' : '10');
                            }
                          }}
                          className={`relative px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                            active
                              ? 'text-white'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="results-class-active"
                              transition={{
                                type: 'spring',
                                stiffness: 420,
                                damping: 32,
                              }}
                              className="absolute inset-0 rounded-lg bg-brand-red"
                            />
                          )}
                          <span className="relative z-10">
                            Class {cls} Board
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Interactive Chart + Topper Spotlight Bento */}
            {activeResult ? <div id="results-class-panel" role="tabpanel" aria-labelledby={`results-class-tab-${selectedClass}`} className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Interactive 5-Year Bar Chart */}
              <div className="lg:col-span-7 bg-brand-surface/85 backdrop-blur-sm border border-white/10 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold text-white tracking-[0.01em]">
                      Class {selectedClass} · {activeResult.percentile !== undefined ? 'Top Percentile by Year' : 'Pass Trend'}
                    </h3>
                    <p className="text-xs text-slate-300/80 mt-1">
                      Select a year to view its highest documented result. PR means percentile rank, not percentage marks.
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleStepYear(-1)}
                      disabled={activeYearIdx === 0}
                      aria-label="Previous academic year"
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-white/15 text-white/85 hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStepYear(1)}
                      disabled={activeYearIdx === classSeries.length - 1}
                      aria-label="Next academic year"
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-white/15 text-white/85 hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Clickable Animated Bars */}
                <div className="mt-8 flex gap-3 sm:gap-5 items-end h-56 pt-6 overflow-x-auto">
                  {classSeries.map((entry, idx) => {
                    const isSelected = entry.year === activeResult.year;
                    const barHeightRatio = (entry.percentile ?? entry.passRate ?? 0) / 100;

                    return (
                      <button
                        key={`${selectedClass}-${entry.year}`}
                        type="button"
                        onClick={() => setSelectedYear(entry.year)}
                        aria-pressed={isSelected}
                        className="group flex-1 min-w-12 h-full flex flex-col items-center justify-end gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6C7FF] rounded-xl"
                      >
                        <span
                          className={`font-mono text-xs sm:text-sm font-semibold tabular-nums transition-colors ${
                            isSelected
                              ? 'text-[#FF8A84]'
                              : 'text-slate-400 group-hover:text-slate-200'
                          }`}
                        >
                          {entry.percentile !== undefined ? `${entry.percentile.toFixed(2)} PR` : `${(entry.passRate ?? 0).toFixed(1)}%`}
                        </span>
                        <div className="w-full flex-1 flex items-end">
                          <motion.div
                            initial={{ scaleY: 0.2, opacity: 0.6 }}
                            animate={{ scaleY: barHeightRatio, opacity: 1 }}
                            transition={{
                              duration: 0.42,
                              delay: idx * 0.04,
                              ease: EASE_OUT_EXPO,
                            }}
                            className={`w-full h-full origin-bottom rounded-t-xl transition-colors duration-200 ${
                              isSelected
                                ? 'bg-gradient-to-t from-brand-red-dark to-brand-red shadow-lg shadow-brand-red/30'
                                : 'bg-brand-indigo/75 group-hover:bg-brand-indigo'
                            }`}
                          />
                        </div>
                        <span
                          className={`font-mono text-xs tabular-nums transition-colors ${
                            isSelected
                              ? 'text-white font-semibold'
                              : 'text-slate-400'
                          }`}
                        >
                          {entry.year}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Animated Topper Spotlight Panel */}
              <div className="lg:col-span-5 bg-brand-surface/85 backdrop-blur-sm border border-white/10 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${selectedClass}-${activeResult.year}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                  >
                    <div className="flex items-center justify-between text-xs text-slate-300/80">
                      <span className="font-mono text-[#D6C7FF] tabular-nums">
                        Class {selectedClass} · Session {activeResult.year}
                      </span>
                      <span>Board Topper Spotlight</span>
                    </div>

                    <div className="mt-6 flex items-center gap-4">
                      <div className="w-14 h-14 rounded-xl bg-brand-indigo border border-white/15 text-white font-display font-bold text-lg flex items-center justify-center shrink-0">
                        {activeResult.topper ? <TopperPortrait topper={activeResult.topper} /> : activeResult.photo ? <ResilientImage src={activeResult.photo} alt={activeResult.topperName} className="w-full h-full rounded-xl object-cover" /> : activeResult.initials}
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white">
                          {activeResult.topperName}
                        </h3>
                        <p className="text-xs text-slate-300/85 mt-0.5">
                          {activeResult.highlightSubject}
                        </p>
                      </div>
                    </div>

                    <div className="mt-7">
                      <div className="font-mono text-5xl font-semibold tracking-tight text-white tabular-nums">
                        {activeResult.topScore}
                      </div>
                      <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                        {activeResult.percentile !== undefined ? activeResult.distinctionCount : `${activeResult.distinctionCount} across the Class ${selectedClass} board cohort in ${activeResult.year}.`}
                      </p>

                      {/* Animated Distinction Share Meter */}
                      <div className="mt-4">
                        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 tabular-nums mb-1.5">
                          <span>{activeResult.percentile !== undefined ? 'Percentile rank · out of 100' : '85%+ Distinction Share'}</span>
                          <span className="text-[#D6C7FF]">
                            {activeResult.percentile !== undefined ? `${activeResult.percentile.toFixed(2)} PR` : `${distinctionPercent}%`}
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: (activeResult.percentile ?? distinctionPercent) / 100 }}
                            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                            className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#A78BFA] to-brand-red"
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-2 gap-4">
                  <div>
                    <span className="block text-xs text-slate-400">
                      {activeResult.percentile !== undefined ? 'Documented Achievers' : 'Cohort Pass Rate'}
                    </span>
                    <span className="mt-1 block font-mono text-xl font-semibold text-[#FF8A84] tabular-nums">
                      {activeResult.percentile !== undefined ? activeResult.recordCount : `${(activeResult.passRate ?? 0).toFixed(1)}%`}
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-slate-400">
                      Academic Session
                    </span>
                    <span className="mt-1 block font-mono text-xl font-semibold text-white tabular-nums">
                      {activeResult.year}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            : <p className="mt-10 text-slate-300">No results published for Class {selectedClass} yet.</p>}

            {featuredHscTopper && <article aria-labelledby="hsc-achiever-heading" className="mt-10 grid overflow-hidden rounded-2xl border border-amber-300/30 bg-brand-surface md:grid-cols-2">
              <div className="flex items-end justify-center overflow-hidden bg-[#03182e]">
                <ResilientImage src={featuredHscTopper.photo ?? '/assets/academy/yuvrajsinh-jadeja.png'} alt="Yuvrajsinh Jadeja, Class 12 Science HSC achiever" className="aspect-[4/5] max-h-[36rem] w-full object-cover object-top" />
              </div>
              <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
                <p className="text-sm font-semibold uppercase tracking-widest text-amber-300">HSC Science Achievement</p>
                <h3 id="hsc-achiever-heading" className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">Congratulations,<br />{featuredHscTopper.name}!</h3>
                <p className="mt-4 text-base text-slate-300">HSC Board {featuredHscTopper.year} · Class 12 Science</p>
                <p className="mt-8 font-mono text-5xl font-bold tracking-tight text-amber-300 sm:text-6xl">{featuredHscTopper.score}</p>
                <p className="mt-3 text-sm text-slate-300">Percentile rank in the HSC board examination</p>
                <p className="mt-7 max-w-md text-base leading-relaxed text-slate-200">Celebrating Yuvrajsinh’s achievement with the Akshar Academy community.</p>
                <button type="button" onClick={() => onBookDemo('Class 12 (Board Batch)', 'I would like to learn about the Class 12 Science programme.')} className="mt-8 self-start rounded-xl bg-brand-red px-5 py-3 text-base font-semibold text-white hover:bg-brand-red-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Explore Class 12 Science</button>
              </div>
            </article>}

            <p className="mt-6 text-xs text-slate-400">
              SSC records are drawn from the supplied workbook and result posters; HSC Science records are drawn from the supplied 2026 poster. The chart shows documented achievements, not cohort pass rates.
            </p>
          </div>
        </div>

        {/* Adjacent Proof: Board Toppers Wall & Student/Parent Voices */}
        <div className="relative overflow-hidden py-20 lg:py-24 bg-brand-canvas">
          <AcademicBgMotifs preset="toppers" variant="light" />
          <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
            <ScrollReveal>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                  <p className="text-xs font-semibold text-brand-indigo">
                    Hall of Distinction
                  </p>
                  <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-brand-ink">
                    Meet our board toppers.
                  </h2>
                </div>

                <div
                  role="group"
                  aria-label="Filter board toppers by class"
                  className="inline-flex items-center gap-1 p-1 bg-white border border-brand-border rounded-xl self-start md:self-auto"
                >
                  {TOPPER_FILTERS.map((filter) => {
                    const active = topperFilter === filter.id;
                    return (
                      <button
                        key={filter.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setTopperFilter(filter.id)}
                        className={`relative px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                          active
                            ? 'text-white'
                            : 'text-slate-600 hover:text-brand-ink'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="topper-filter-active"
                            transition={{
                              type: 'spring',
                              stiffness: 420,
                              damping: 32,
                            }}
                            className="absolute inset-0 rounded-lg bg-brand-indigo shadow-sm"
                          />
                        )}
                        <span className="relative z-10">{filter.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </ScrollReveal>

            {filteredToppers.length === 0 && <p className="mt-10 text-slate-600">No toppers published yet.</p>}
            <motion.div
              layout
              className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
            >
              <AnimatePresence mode="popLayout">
                {filteredToppers.map((topper) => (
                  <motion.article
                    key={topper.id}
                    layout
                    initial={{ opacity: 0, scale: 0.97, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                    className="bg-white rounded-2xl border border-brand-border p-6 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:border-brand-indigo/40 hover:shadow-md hover:shadow-brand-indigo/[0.05]"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 items-center gap-3.5">
                        <TopperPortrait topper={topper} />
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-brand-ink">{topper.name}</h3>
                          <p className="mt-0.5 text-xs text-slate-500">Class {topper.cls} · {topper.year}</p>
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-2xl font-semibold text-brand-red tabular-nums">{topper.score}</span>
                    </div>
                    <div className="mt-5 pt-4 border-t border-brand-border flex items-center justify-between text-xs text-slate-600">
                      <span>{topper.distinction}</span>
                      <span className="font-semibold text-brand-indigo shrink-0">
                        Board Result
                      </span>
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </motion.div>

            {/* Adjacent Student & Parent Voices */}
            <div className="mt-20 pt-16 border-t border-brand-border">
              <ScrollReveal>
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold text-brand-indigo">
                    Student &amp; Parent Voices
                  </p>
                  <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-brand-ink">
                    Every board result has a personal story.
                  </h2>
                </div>
              </ScrollReveal>

              <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
                {TESTIMONIALS.map((item, idx) => (
                  <ScrollReveal key={item.id} delay={idx * 0.06}>
                    <blockquote className="h-full bg-white rounded-2xl border border-brand-border p-7 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:border-brand-indigo/35 hover:shadow-md hover:shadow-brand-indigo/[0.05]">
                      <p className="text-sm sm:text-base leading-relaxed text-slate-700">
                        “{item.quote}”
                      </p>
                      <footer className="mt-6 pt-5 border-t border-brand-border">
                        <div className="text-sm font-bold text-brand-ink">
                          {item.author}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {item.role}
                        </div>
                        <div className="mt-3 flex items-start gap-2 text-xs font-semibold text-brand-indigo">
                          <CheckCircle2
                            className="w-3.5 h-3.5 mt-0.5 text-brand-red shrink-0"
                            aria-hidden="true"
                          />
                          <span>{item.outcome}</span>
                        </div>
                      </footer>
                    </blockquote>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="academy-updates" className="border-t border-brand-border bg-white py-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <h2 id="academy-updates" className="text-3xl font-bold text-brand-ink">Academy updates &amp; achievements</h2>
          <p className="mt-3 text-base text-slate-600">Admissions 2026–27 · Board + GUJCET + JEE + NEET. Contact the academy for current batch availability.</p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[['faculty','Meet the teaching team'],['science','11–12 Science admissions'],['ssc-achievers','SSC board achievers'],['hsc-achiever','HSC Science achievement'],['morning-batch','Morning batch for Classes 7–8']].map(([image,title]) => (
              <button
                key={image}
                type="button"
                onClick={() => setLightboxPoster({ image, title })}
                className="group text-left rounded-xl border border-brand-border bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-indigo/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-indigo"
              >
                <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-brand-canvas">
                  <img src={`/assets/academy/${image}.jpg`} alt={title} loading="lazy" className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-brand-ink group-hover:text-brand-indigo transition-colors">{title}</h3>
              </button>
            ))}
          </div>
          {lightboxPoster && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label={lightboxPoster.title}
              onClick={() => setLightboxPoster(null)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-brand-ink/80 backdrop-blur-sm p-4 sm:p-6"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-3xl rounded-2xl bg-white border border-brand-border shadow-2xl overflow-hidden"
              >
                <div className="flex items-center justify-between gap-4 border-b border-brand-border px-5 py-3.5">
                  <h3 className="text-base font-bold text-brand-ink">{lightboxPoster.title}</h3>
                  <div className="flex items-center gap-2">
                    <a
                      href={`/assets/academy/${lightboxPoster.image}.jpg`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-brand-indigo hover:text-brand-red px-2.5 py-1.5 rounded-lg hover:bg-brand-indigo-soft transition-colors"
                    >
                      Open full size
                    </a>
                    <button
                      type="button"
                      onClick={() => setLightboxPoster(null)}
                      aria-label="Close poster preview"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-brand-indigo-soft hover:text-brand-ink transition-colors"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                </div>
                <div className="bg-brand-canvas p-4 flex items-center justify-center max-h-[75dvh]">
                  <img
                    src={`/assets/academy/${lightboxPoster.image}.jpg`}
                    alt={lightboxPoster.title}
                    className="max-h-[70dvh] w-auto object-contain rounded-lg"
                  />
                </div>
              </div>
            </div>
          )}
          <video controls preload="none" aria-label="Akshar Academy highlights" className="mx-auto mt-10 max-h-[36rem] w-full rounded-xl bg-brand-ink"><source src="/assets/academy/academy-highlights.mp4" type="video/mp4" />Your browser does not support embedded video. <a href="/assets/academy/academy-highlights.mp4">Download academy video</a>.</video>
        </div>
      </section>
      {/* FREQUENTLY ASKED QUESTIONS ACCORDION */}
      <FaqSection
        id="faq"
        layoutIdPrefix="home-faq"
        onContactAction={() =>
          onBookDemo(
            undefined,
            'Requesting details on class schedules, fee structure, and enrollment process.'
          )
        }
        contactActionLabel="Request Fee Sheet & Schedule"
      />

      {/* SECTION 5: CAMPUS CULTURE & CONVERSION BAND */}
      <section className="relative overflow-hidden py-20 lg:py-24 bg-white border-t border-brand-border">
        <AcademicBgMotifs preset="campus" variant="light" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <ScrollReveal className="lg:col-span-6 flex">
              <div className="group w-full min-h-[280px] sm:min-h-[340px] lg:min-h-full rounded-2xl overflow-hidden border border-brand-border bg-brand-canvas">
                <ResilientImage
                  src={IMAGES.campusCollaboration}
                  alt="Akshar Academy students solving physics and mathematics problems together"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.08} className="lg:col-span-6 flex flex-col justify-between py-1">
              <div>
                <p className="text-xs font-semibold text-brand-indigo">
                  Life at Akshar Academy
                </p>
                <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-brand-ink">
                  More than tuition. A calm place to think deeply.
                </h2>
                <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-600">
                  Students thrive when classrooms encourage questions without
                  hesitation. Our daily rhythm pairs structured explanation with
                  collaborative problem solving.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {ACADEMY_PILLARS.map((pillar) => (
                  <div
                    key={pillar.num}
                    className="p-4 rounded-xl bg-brand-canvas border border-brand-border transition-colors duration-150 hover:border-brand-indigo/40 hover:bg-brand-indigo-soft/45"
                  >
                    <span className="font-mono text-xs font-semibold text-brand-red tabular-nums">
                      {pillar.num}.
                    </span>
                    <p className="mt-1.5 text-sm font-medium text-brand-ink leading-snug">
                      {pillar.text}
                    </p>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>

          {/* Focused Conversion CTA Band */}
          <ScrollReveal delay={0.06}>
            <div className="relative overflow-hidden mt-16 rounded-2xl bg-brand-ink text-white p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-dark-editorial-grid"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-brand-indigo/60 blur-3xl"
              />

              <div className="relative max-w-xl">
                <p className="text-xs font-semibold text-[#FF8A84]">
                  Admissions Open · 2026–27 Academic Session
                </p>
                <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  Let’s make the next academic year your child’s strongest yet.
                </h2>
                <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
                  Attend a complimentary live demo class, meet our subject
                  mentors, and review batch timings with our academic
                  coordinator.
                </p>
              </div>

              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.15 }}
                onClick={() => onBookDemo()}
                className="group relative self-start lg:self-auto inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-brand-red hover:bg-brand-red-dark rounded-xl shadow-lg shadow-brand-red/25 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Schedule Free Demo &amp; Counselling
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </motion.button>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
