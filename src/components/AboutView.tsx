import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CORE_VALUES, IMAGES, METHOD_STEPS } from '../data/academyData';
import { AcademicBgMotifs } from './AcademicBgMotifs';
import { EASE_OUT_EXPO, ScrollReveal } from './MotionPrimitives';
import { CourseOfferings } from './CourseOfferings';
import { FounderProfile } from './FounderProfile';
import { ResilientImage } from './ResilientImage';

interface AboutViewProps {
  onBookDemo: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export function AboutView({ onBookDemo, onNavigateSection }: AboutViewProps) {
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const currentStep = METHOD_STEPS[activeStepIndex];

  return (
    <div className="bg-brand-canvas">
      {/* Editorial Header */}
      <section className="relative overflow-hidden bg-brand-ink text-white py-16 lg:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-dark-editorial-grid"
        />
        <AcademicBgMotifs preset="about" variant="dark" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 w-[420px] h-[420px] rounded-full bg-brand-indigo/40 blur-3xl"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
          <p className="text-xs font-semibold text-[#FF8A84]">
            About Akshar Academy
          </p>
          <h1 className="mt-3 text-[clamp(2.25rem,4vw,3.5rem)] font-bold tracking-tight leading-[1.08] max-w-3xl">
            Education rooted in care. Growth driven by purpose.
          </h1>
          <p className="mt-5 text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Discover the teaching philosophy, academic standards, and personal
            mentorship at Akshar Academy, with English-medium and Gujarati-medium batches.
          </p>
          <div className="max-w-2xl"><CourseOfferings dark /></div>
        </div>
      </section>

      <FounderProfile />

      {/* Our Story 2-Col Split */}
      <section className="relative overflow-hidden py-20 bg-white border-b border-brand-border">
        <AcademicBgMotifs preset="campus" variant="light" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <ScrollReveal className="lg:col-span-6 flex flex-col justify-between py-1">
              <div>
                <p className="text-xs font-semibold text-brand-indigo">
                  Our Story
                </p>
                <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-brand-ink">
                  Every learner deserves to feel capable of more.
                </h2>
                <p className="mt-5 text-base leading-relaxed text-slate-600">
                  At Akshar Academy, our vision is to create a supportive,
                  high-trust learning space where students truly understand core
                  concepts, build disciplined daily study habits, and enter
                  board exams with quiet confidence.
                </p>
                <p className="mt-4 text-base leading-relaxed text-slate-600">
                  We believe lasting academic results come from clarity in
                  explanation, structured practice without burnout, and timely,
                  honest feedback at every milestone.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onBookDemo}
                  className="group inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-brand-red hover:bg-brand-red-dark rounded-xl shadow-sm shadow-brand-red/20 transition-colors whitespace-nowrap"
                >
                  Connect with Our Mentors
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onNavigateSection('faculties')}
                  className="px-5 py-3 text-sm font-semibold text-brand-indigo hover:text-brand-indigo-dark border border-brand-border hover:border-brand-indigo/40 rounded-xl transition-colors whitespace-nowrap"
                >
                  Meet the Faculty
                </motion.button>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.08} className="lg:col-span-6 flex">
              <div className="group w-full min-h-[280px] sm:min-h-[360px] lg:min-h-full rounded-2xl overflow-hidden border border-brand-border bg-brand-canvas">
                <ResilientImage
                  src={IMAGES.campusCollaboration}
                  alt="Students collaborating on notebooks at Akshar Academy"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="relative overflow-hidden py-20">
        <AcademicBgMotifs preset="bento" variant="light" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
          <ScrollReveal>
            <p className="text-xs font-semibold text-brand-indigo">
              What We Believe
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-brand-ink">
              Three principles behind every classroom.
            </h2>
          </ScrollReveal>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {CORE_VALUES.map((val, idx) => (
              <ScrollReveal key={val.number} delay={idx * 0.07}>
                <article className="group relative h-full overflow-hidden bg-white rounded-2xl border border-brand-border p-7 transition-all duration-200 hover:-translate-y-1 hover:border-brand-indigo/40 hover:shadow-md hover:shadow-brand-indigo/[0.06]">
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-brand-indigo to-brand-red origin-left scale-x-0 transition-transform duration-200 group-hover:scale-x-100"
                  />
                  <span className="font-mono text-sm font-semibold text-brand-red tabular-nums">
                    {val.number}.
                  </span>
                  <h3 className="mt-3 text-2xl font-bold tracking-tight text-brand-ink">
                    {val.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {val.description}
                  </p>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive 4-Step Teaching Method */}
      <section className="relative overflow-hidden py-20 bg-white border-t border-brand-border">
        <AcademicBgMotifs preset="faculties" variant="light" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
          <ScrollReveal>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-brand-indigo">
                Our Teaching Loop
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-brand-ink">
                A simple four-step rhythm. Measurable progress.
              </h2>
            </div>
          </ScrollReveal>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div
              role="tablist"
              aria-label="Academic mastery steps"
              aria-orientation="vertical"
              className="lg:col-span-5 flex flex-col gap-3"
            >
              {METHOD_STEPS.map((step, index) => {
                const isActive = index === activeStepIndex;
                return (
                  <button
                    key={step.number}
                    id={`about-method-tab-${step.number}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`about-method-panel-${step.number}`}
                    onClick={() => setActiveStepIndex(index)}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                        e.preventDefault();
                        setActiveStepIndex((index + 1) % METHOD_STEPS.length);
                      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                        e.preventDefault();
                        setActiveStepIndex((index - 1 + METHOD_STEPS.length) % METHOD_STEPS.length);
                      }
                    }}
                    className={`relative w-full text-left p-5 rounded-2xl border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-indigo ${
                      isActive
                        ? 'text-white border-brand-indigo'
                        : 'bg-brand-canvas text-brand-ink border-brand-border hover:border-brand-indigo/40'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="about-method-step-active"
                        transition={{
                          type: 'spring',
                          stiffness: 380,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-2xl bg-brand-indigo shadow-md shadow-brand-indigo/15"
                      />
                    )}
                    <div className="relative z-10">
                      <div className="flex items-center justify-between gap-4">
                        <span
                          className={`font-mono text-xs font-semibold tabular-nums ${
                            isActive ? 'text-[#FFD5D2]' : 'text-brand-red'
                          }`}
                        >
                          {step.number}. {step.title}
                        </span>
                        <span
                          className={`text-xs ${
                            isActive ? 'text-white/75' : 'text-slate-500'
                          }`}
                        >
                          {step.cadence}
                        </span>
                      </div>
                      <p
                        className={`mt-2 text-sm ${
                          isActive ? 'text-white/90' : 'text-slate-600'
                        }`}
                      >
                        {step.summary}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div
              id={`about-method-panel-${currentStep.number}`}
              role="tabpanel"
              aria-labelledby={`about-method-tab-${currentStep.number}`}
              className="lg:col-span-7 bg-brand-canvas rounded-2xl border border-brand-border p-8 sm:p-10 flex flex-col justify-between"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep.number}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                >
                  <p className="font-mono text-xs font-semibold text-brand-indigo tabular-nums">
                    Stage {currentStep.number} · {currentStep.cadence}
                  </p>
                  <h3 className="mt-3 text-3xl font-bold tracking-tight text-brand-ink">
                    {currentStep.title}
                  </h3>
                  <p className="mt-4 text-base leading-relaxed text-slate-700 max-w-xl">
                    {currentStep.detail}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="mt-10 pt-6 border-t border-brand-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs text-slate-500">
                  Applied across Classes 5–8, 9–10, and 11–12 Science
                  batches.
                </p>
                <button
                  type="button"
                  onClick={onBookDemo}
                  className="group inline-flex items-center gap-1.5 text-sm font-semibold text-brand-red hover:text-brand-red-dark whitespace-nowrap"
                >
                  Experience a Live Demo Class
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
