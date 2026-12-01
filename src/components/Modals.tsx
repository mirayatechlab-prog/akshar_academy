import { useEffect, useRef } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { FacultyMember, ProgramItem } from '../data/academyData';
import { ResilientImage } from './ResilientImage';

export function useModalFocus(isOpen: boolean, onClose: () => void) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!isOpen) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const dialog = dialogRef.current;
    dialog?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab' || !dialog) return;
      const controls = Array.from(dialog.querySelectorAll<HTMLElement>(
        'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]'
      ));
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (!first) {
        event.preventDefault();
        dialog.focus();
      } else if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === dialog)) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [isOpen, onClose]);
  return dialogRef;
}

interface SyllabusModalProps {
  program: ProgramItem | null;
  onClose: () => void;
  onBookProgram: (defaultClass: string, note: string) => void;
}

export function SyllabusModal({
  program,
  onClose,
  onBookProgram,
}: SyllabusModalProps) {
  const dialogRef = useModalFocus(Boolean(program), onClose);

  return (
    <AnimatePresence>
      {program && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-ink/65 backdrop-blur-sm p-4 sm:p-6"
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby="syllabus-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-white rounded-2xl border border-brand-border shadow-2xl max-h-[calc(100dvh-3rem)] overflow-y-auto"
          >
            <div className="p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-brand-indigo">
                    {program.tier} · {program.classesLabel}
                  </p>
                  <h3
                    id="syllabus-modal-title"
                    className="mt-1 text-2xl font-bold tracking-tight text-brand-ink"
                  >
                    {program.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close syllabus overview"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-500 hover:text-brand-ink hover:bg-brand-indigo-soft transition-colors shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {program.syllabusDesc}
              </p>

              {/* Key Batch Metadata Strip */}
              <div className="mt-6 grid grid-cols-3 gap-4 py-4 border-y border-brand-border text-xs">
                <div>
                  <span className="block text-slate-500">Schedule</span>
                  <span className="mt-1 block font-semibold text-brand-ink">
                    {program.schedule}
                  </span>
                </div>
                <div>
                  <span className="block text-slate-500">Batch Size</span>
                  <span className="mt-1 block font-semibold text-brand-ink tabular-nums">
                    {program.batchCap}
                  </span>
                </div>
                <div>
                  <span className="block text-slate-500">Evaluation</span>
                  <span className="mt-1 block font-semibold text-brand-ink">
                    {program.assessmentCadence}
                  </span>
                </div>
              </div>

              <div className="mt-6">
                <h4 className="text-sm font-semibold text-brand-ink">
                  Curriculum &amp; Teaching Structure
                </h4>
                <ul className="mt-3 space-y-2.5">
                  {program.syllabusItems.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                    >
                      <Check
                        className="w-4 h-4 text-brand-indigo mt-1 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-5 border-t border-brand-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                  Subjects: {program.subjects.join(' · ')}
                </p>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-brand-ink rounded-lg border border-brand-border hover:bg-brand-canvas transition-colors whitespace-nowrap"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onBookProgram(
                        program.defaultEnquiryClass,
                        `Interested in ${program.title} batch timings and demo class.`
                      );
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-brand-red hover:bg-brand-red-dark rounded-lg transition-colors whitespace-nowrap"
                  >
                    Book Demo Class
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface FacultyModalProps {
  faculty: FacultyMember | null;
  onClose: () => void;
  onBookWithFaculty: (faculty: FacultyMember) => void;
}

export function FacultyModal({
  faculty,
  onClose,
  onBookWithFaculty,
}: FacultyModalProps) {
  const dialogRef = useModalFocus(Boolean(faculty), onClose);

  return (
    <AnimatePresence>
      {faculty && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-ink/65 backdrop-blur-sm p-4 sm:p-6"
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby="faculty-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-white rounded-2xl border border-brand-border shadow-2xl max-h-[calc(100dvh-3rem)] overflow-y-auto"
          >
            <div className="p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-24 rounded-xl overflow-hidden bg-brand-canvas shrink-0">
                    <ResilientImage
                      src={faculty.photo}
                      alt={faculty.name}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-brand-indigo">
                      {faculty.deptLabel} · {faculty.experience}
                    </p>
                    <h3
                      id="faculty-modal-title"
                      className="mt-0.5 text-xl sm:text-2xl font-bold tracking-tight text-brand-ink"
                    >
                      {faculty.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {faculty.qualification} · Teaches {faculty.classes}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close faculty profile"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-500 hover:text-brand-ink hover:bg-brand-indigo-soft transition-colors shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-slate-600">
                {faculty.bio}
              </p>

              <div className="mt-5 pt-5 border-t border-brand-border">
                <h4 className="text-sm font-semibold text-brand-ink">
                  Teaching Highlights
                </h4>
                <ul className="mt-3 space-y-2.5">
                  {faculty.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                    >
                      <Check
                        className="w-4 h-4 text-brand-indigo mt-1 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-5 border-t border-brand-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                  Focus: {faculty.specialties.join(' · ')}
                </p>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-brand-ink rounded-lg border border-brand-border hover:bg-brand-canvas transition-colors whitespace-nowrap"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onBookWithFaculty(faculty);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-brand-red hover:bg-brand-red-dark rounded-lg transition-colors whitespace-nowrap"
                  >
                    Book Demo Session
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
