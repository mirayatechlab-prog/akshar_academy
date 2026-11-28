import { useMemo, useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FAQS, type FaqCategory } from '../data/academyData';
import { AcademicBgMotifs } from './AcademicBgMotifs';
import { EASE_OUT_EXPO, ScrollReveal } from './MotionPrimitives';

interface FaqSectionProps {
  id?: string;
  layoutIdPrefix?: string;
  onContactAction?: () => void;
  contactActionLabel?: string;
}

const FAQ_TABS: Array<{ id: FaqCategory; label: string }> = [
  { id: 'all', label: 'All Questions' },
  { id: 'schedules', label: 'Class Schedules' },
  { id: 'fees', label: 'Fee Structures' },
  { id: 'enrollment', label: 'Enrollment Process' },
];

export function FaqSection({
  id = 'faq',
  layoutIdPrefix = 'faq',
  onContactAction,
  contactActionLabel = 'Ask Our Academic Coordinator',
}: FaqSectionProps) {
  const [activeCategory, setActiveCategory] = useState<FaqCategory>('all');
  const [openIds, setOpenIds] = useState<string[]>([FAQS[0].id]);

  const visibleFaqs = useMemo(
    () =>
      activeCategory === 'all'
        ? FAQS
        : FAQS.filter((item) => item.category === activeCategory),
    [activeCategory]
  );

  const allExpanded =
    visibleFaqs.length > 0 && visibleFaqs.every((f) => openIds.includes(f.id));

  const toggleItem = (faqId: string) => {
    setOpenIds((prev) =>
      prev.includes(faqId)
        ? prev.filter((item) => item !== faqId)
        : [...prev, faqId]
    );
  };

  const handleCategoryChange = (category: FaqCategory) => {
    setActiveCategory(category);
    const firstInCategory =
      category === 'all'
        ? FAQS[0]
        : FAQS.find((item) => item.category === category);
    if (firstInCategory) {
      setOpenIds([firstInCategory.id]);
    }
  };

  const handleToggleAll = () => {
    if (allExpanded) {
      setOpenIds([]);
    } else {
      setOpenIds(visibleFaqs.map((item) => item.id));
    }
  };

  return (
    <section
      id={id}
      className="relative overflow-hidden scroll-mt-20 py-20 lg:py-24 bg-brand-canvas border-t border-brand-border"
    >
      <AcademicBgMotifs preset="about" variant="light" />

      <div className="relative z-10 max-w-5xl mx-auto px-6 lg:px-8">
        <ScrollReveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-brand-indigo">
                Frequently Asked Questions
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-brand-ink">
                Clarity on schedules, fees, and admissions.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                Straightforward answers to what parents and students ask most
                before joining a batch at Akshar Academy.
              </p>
            </div>

            <button
              type="button"
              onClick={handleToggleAll}
              className="self-start lg:self-auto text-xs font-semibold text-brand-indigo hover:text-brand-red transition-colors whitespace-nowrap shrink-0 py-1.5"
            >
              {allExpanded ? 'Collapse All' : 'Expand All'}
            </button>
          </div>
        </ScrollReveal>

        {/* Interactive Topic Filter Tabs */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter FAQs by topic"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-brand-border rounded-xl"
          >
            {FAQ_TABS.map((tab) => {
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleCategoryChange(tab.id)}
                  className={`relative px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-indigo ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-600 hover:text-brand-ink'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId={`${layoutIdPrefix}-tab-active`}
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-lg bg-brand-indigo shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <span className="font-mono text-xs text-slate-500 tabular-nums">
            Showing {visibleFaqs.length} of {FAQS.length} questions
          </span>
        </div>

        {/* Accordion List */}
        <div className="mt-6 bg-white rounded-2xl border border-brand-border divide-y divide-brand-border overflow-hidden">
          {visibleFaqs.map((faq, idx) => {
            const isOpen = openIds.includes(faq.id);
            const panelId = `${layoutIdPrefix}-panel-${faq.id}`;
            const buttonId = `${layoutIdPrefix}-button-${faq.id}`;

            return (
              <div
                key={faq.id}
                className={`transition-colors duration-150 ${
                  isOpen ? 'bg-brand-indigo-soft/35' : 'bg-white'
                }`}
              >
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(faq.id)}
                    className="w-full px-6 py-5 sm:px-7 sm:py-6 flex items-start justify-between gap-4 text-left hover:bg-brand-indigo-soft/25 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-indigo"
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <span className="font-mono text-xs font-semibold text-brand-red tabular-nums mt-1 shrink-0">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <div className="min-w-0">
                        <span className="block text-[11px] font-semibold text-brand-indigo mb-1">
                          {faq.categoryLabel}
                        </span>
                        <span className="block text-base sm:text-[17px] font-semibold text-brand-ink font-display leading-snug">
                          {faq.question}
                        </span>
                      </div>
                    </div>

                    <span
                      aria-hidden="true"
                      className={`mt-1 inline-flex items-center justify-center w-8 h-8 rounded-lg border shrink-0 transition-colors duration-150 ${
                        isOpen
                          ? 'bg-brand-indigo border-brand-indigo text-white'
                          : 'bg-brand-canvas border-brand-border text-brand-indigo'
                      }`}
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </span>
                  </button>
                </h3>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                      className="px-6 pb-6 sm:px-7 sm:pb-7 pl-[52px] sm:pl-[64px]"
                    >
                      <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600 max-w-3xl">
                        {faq.answer}
                      </p>
                      {faq.highlight && (
                        <p className="mt-3 font-mono text-xs font-medium text-brand-indigo tabular-nums">
                          {faq.highlight}
                        </p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Quiet Coordinator Follow-Up Bar */}
        {onContactAction && (
          <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-1">
            <p className="text-sm text-slate-600">
              Need custom batch timings, stream advice, or detailed fee sheets
              for your child’s class?
            </p>
            <button
              type="button"
              onClick={onContactAction}
              className="group self-start sm:self-auto inline-flex items-center gap-1.5 text-sm font-semibold text-brand-red hover:text-brand-red-dark transition-colors whitespace-nowrap shrink-0"
            >
              <span>{contactActionLabel}</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
