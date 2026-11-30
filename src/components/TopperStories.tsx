import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import type { BoardTopper } from '../data/academyData';

function percentileRank(score: string) {
  const match = /^(\d+(?:\.\d+)?)\s+PR$/i.exec(score.trim());
  const rank = match ? Number(match[1]) : -1;
  return rank <= 100 ? rank : -1;
}

const pageSize = 3;

function pageStep(element: HTMLDivElement) {
  const nextPage = element.children.item(1) as HTMLElement | null;
  return nextPage?.offsetLeft ?? element.clientWidth;
}

const academySpotlights: Readonly<Record<string, string>> = {
  'yuvrajsinh-jadeja-2026':
    'A standout finish to Class 12 Science. Yuvrajsinh’s HSC result is a milestone we’re proud to celebrate with our senior students.',
  'prince-rohit-2025':
    'Prince earned an A1 and finished first at Gayatri Vidyalaya. That’s a strong finish to Class 10 and a result worth celebrating.',
  'bhakti-trivedi-2024':
    'Scoring 560 out of 600 is an achievement that speaks for itself. Congratulations to Bhakti on an excellent Class 10 result.',
  'hetvi-solanki-2023':
    'Hetvi’s 99.81 percentile rank is the highest on our published 2023 topper list. It’s a remarkable result to look back on as we celebrate that year’s achievers.',
  'hansika-kaduskar-2022':
    'Hansika’s A2 result and 97.03 percentile rank stand out among our 2022 achievements. We’re delighted to recognize her Class 10 milestone.',
};

export function TopperStories({ toppers }: { toppers: readonly BoardTopper[] }) {
  const [selectedPage, setSelectedPage] = useState(0);
  const carousel = useRef<HTMLDivElement>(null);
  const drag = useRef<{ pointerId: number; x: number; left: number } | null>(null);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const byYear = new Map<number, BoardTopper>();
  for (const topper of toppers) {
    const featured = byYear.get(topper.year);
    if (!featured || percentileRank(topper.score) > percentileRank(featured.score)) {
      byYear.set(topper.year, topper);
    }
  }
  const featuredToppers = [...byYear.values()].sort((a, b) => b.year - a.year);
  if (!featuredToppers.length) return null;
  const pageCount = Math.ceil(featuredToppers.length / pageSize);
  const page = Math.min(selectedPage, pageCount - 1);
  const pages = Array.from({ length: pageCount }, (_, index) =>
    featuredToppers.slice(index * pageSize, (index + 1) * pageSize),
  );

  function goToPage(index: number, interaction: 'drag' | 'indicator') {
    const element = carousel.current;
    if (!element) return;
    cancelAnimationFrame(frame.current);
    const from = element.scrollLeft;
    const target = index * pageStep(element);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(target - from) < 1) {
      element.scrollLeft = target;
      element.style.scrollSnapType = '';
      return;
    }

    // Keep snapping disabled until the animation reaches the page boundary.
    element.style.scrollSnapType = 'none';
    const started = performance.now();
    const distance = Math.abs(target - from);
    const fromIndicator = interaction === 'indicator';
    const duration = fromIndicator
      ? Math.min(600, 350 + distance / 5)
      : Math.min(320, 160 + distance / 3);
    const animate = (now: number) => {
      const progress = Math.min(1, (now - started) / duration);
      const eased = fromIndicator
        ? progress ** 2 * (3 - 2 * progress)
        : 1 - (1 - progress) ** 3;
      element.scrollLeft = from + (target - from) * eased;
      if (progress < 1) frame.current = requestAnimationFrame(animate);
      else element.style.scrollSnapType = '';
    };
    frame.current = requestAnimationFrame(animate);
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || event.button !== 0 || pageCount < 2) return;
    const element = event.currentTarget;
    cancelAnimationFrame(frame.current);
    drag.current = { pointerId: event.pointerId, x: event.clientX, left: element.scrollLeft };
    element.style.scrollSnapType = 'none';
    element.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (start?.pointerId !== event.pointerId) return;
    const element = event.currentTarget;
    const position = start.left + start.x - event.clientX;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      element.scrollLeft = position;
    });
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (start?.pointerId !== event.pointerId) return;
    const element = event.currentTarget;
    drag.current = null;
    const distance = event.type === 'pointerup' ? start.x - event.clientX : 0;
    if (event.type === 'pointerup') element.scrollLeft = start.left + distance;
    const step = pageStep(element);
    const startPage = Math.round(start.left / step);
    const closestPage = Math.round(element.scrollLeft / step);
    const threshold = Math.min(90, element.clientWidth * 0.2);
    const nextPage = Math.abs(distance) >= threshold && closestPage === startPage
      ? startPage + Math.sign(distance)
      : closestPage;
    goToPage(Math.max(0, Math.min(nextPage, pageCount - 1)), 'drag');
  }

  return (
    <section aria-labelledby="topper-stories-heading" className="mt-20 border-t border-brand-border pt-16">
      <p className="text-xs font-semibold text-brand-indigo">Student &amp; Parent Voices</p>
      <h2 id="topper-stories-heading" className="mt-2 text-3xl font-bold tracking-tight text-brand-ink sm:text-4xl">
        Every board result has a personal story.
      </h2>
      <div
        id="topper-story-cards"
        ref={carousel}
        role="region"
        aria-label="Topper stories"
        tabIndex={pageCount > 1 ? 0 : undefined}
        onScroll={({ currentTarget }) => {
          if (currentTarget.clientWidth > 0) {
            setSelectedPage(Math.round(currentTarget.scrollLeft / pageStep(currentTarget)));
          }
        }}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        className={`relative mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto overscroll-x-contain [scrollbar-width:none] ${pageCount > 1 ? 'cursor-grab select-none active:cursor-grabbing' : ''}`}
      >
        {pages.map((toppersOnPage, index) => (
          <div key={index} className="grid w-full min-w-0 shrink-0 snap-start content-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {toppersOnPage.map(topper => {
              const board = topper.cls === '10' ? 'SSC' : 'HSC';
              const review = topper.personalReview?.trim();
              const spotlight = academySpotlights[topper.id] ??
                `Congratulations to ${topper.name} on a standout ${board} result. We’re proud to feature this achievement among our ${topper.year} board results.`;

              return (
                <article key={topper.id} className="flex min-w-0 flex-col justify-between rounded-2xl border border-brand-border bg-white p-7 transition-shadow hover:shadow-md hover:shadow-brand-indigo/5 [overflow-wrap:anywhere]">
                  {review ? (
                    <blockquote className="whitespace-pre-line text-base leading-relaxed text-slate-700">
                      “{review}”
                    </blockquote>
                  ) : (
                    <div>
                      <p className="mb-2 text-xs font-semibold text-brand-indigo">Academy spotlight</p>
                      <p className="text-base leading-relaxed text-slate-700">{spotlight}</p>
                    </div>
                  )}
                  <footer className="mt-6 border-t border-brand-border pt-5">
                    <h3 className="text-sm font-bold text-brand-ink">{topper.name}</h3>
                    <p className="mt-0.5 text-xs text-slate-500">Class {topper.cls} · {board} {topper.year}</p>
                    <p className="mt-3 flex items-start gap-2 text-xs font-semibold text-brand-indigo">
                      <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-brand-red" aria-hidden="true" />
                      <span>{topper.score} · {topper.distinction}</span>
                    </p>
                  </footer>
                </article>
              );
            })}
          </div>
        ))}
      </div>
      {pageCount > 1 && (
        <nav aria-label="Topper review pages" className="mt-6 flex flex-wrap justify-center">
          {Array.from({ length: pageCount }, (_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Page ${index + 1} of ${pageCount}`}
              aria-controls="topper-story-cards"
              aria-current={index === page ? 'page' : undefined}
              onClick={() => goToPage(index, 'indicator')}
              className="grid size-7 place-items-center rounded focus-visible:outline-2 focus-visible:outline-brand-indigo"
            >
              <span
                aria-hidden="true"
                className={`size-3 rounded-xs ${index === page ? 'bg-brand-indigo' : 'bg-slate-500'}`}
              />
            </button>
          ))}
        </nav>
      )}
    </section>
  );
}
