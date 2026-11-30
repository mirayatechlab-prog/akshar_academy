import { useState } from 'react';

const drafts = [
  'After each test, I went back through the questions I got wrong. By the time revision started, I knew which chapters needed the most work.',
  'I used to lose time on the first few questions. Practising with timed papers helped me pace myself and leave time to check my answers.',
  'I started bringing specific questions to doubt sessions. Working through where I got stuck helped me tackle similar problems on my own.',
  'I made a short revision plan each week and adjusted it after every test. Breaking the syllabus into smaller goals made it easier to keep up.',
  'I kept a notebook of mistakes from my practice papers. Going through it before the boards helped me remember what to look out for.',
];

export function TopperReviewDraft() {
  const [index, setIndex] = useState<number | null>(null);

  function generateDraft() {
    const choices = index === null ? drafts.length : drafts.length - 1;
    const next = Math.floor(Math.random() * choices);
    setIndex(index !== null && next >= index ? next + 1 : next);
  }

  return (
    <div className="mt-4 rounded-lg border border-brand-border bg-slate-50 p-4">
      <button type="button" onClick={generateDraft} className="text-sm font-semibold text-brand-indigo underline underline-offset-4">
        Generate sample review
      </button>
      {index !== null && (
        <div role="status" className="mt-3 space-y-2 text-sm text-slate-700">
          <p className="font-semibold">Sample for discussion with the student</p>
          <p>{drafts[index]}</p>
          <p>Confirm the details and get the student’s approval before adding their review above.</p>
        </div>
      )}
    </div>
  );
}
