import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Star } from 'lucide-react';
import { AcademicBgMotifs } from './AcademicBgMotifs';
import { ScrollReveal } from './MotionPrimitives';

const academyMapsSearch = 'https://www.google.com/maps/search/?api=1&query=Akshar+Academy+Gotri+Road+Vadodara';

interface GoogleReview {
  name: string;
  rating: number;
  text?: { text: string };
  relativePublishTimeDescription?: string;
  authorAttribution: { displayName: string; uri?: string };
}

interface PlaceReviews {
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  reviews?: GoogleReview[];
}

function RatingStars({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const filledCount = Math.round(Math.max(0, Math.min(5, rating)));
  const iconClass = size === 'md' ? 'h-5 w-5' : 'h-4 w-4';
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          aria-hidden="true"
          className={`${iconClass} ${
            index < filledCount ? 'fill-amber-400 text-amber-400' : 'fill-slate-100 text-slate-300'
          }`}
        />
      ))}
    </span>
  );
}

export function GoogleReviews() {
  const section = useRef<HTMLElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [place, setPlace] = useState<PlaceReviews | null>(null);

  useEffect(() => {
    if (!section.current || !('IntersectionObserver' in window)) {
      setNearViewport(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!nearViewport) return;
    const controller = new AbortController();
    fetch('/api/google-reviews', { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((result) => {
        if (!controller.signal.aborted) setPlace(result);
      })
      .catch(() => {
        /* The Google Maps link is always available. */
      });
    return () => controller.abort();
  }, [nearViewport]);

  const mapsHref = place?.googleMapsUri || academyMapsSearch;
  const hasReviews = Boolean(place?.reviews?.length);
  const hasRating = typeof place?.rating === 'number';

  return (
    <section
      ref={section}
      id="reviews"
      aria-labelledby="google-reviews"
      className="relative overflow-hidden border-t border-brand-border bg-brand-canvas py-16 lg:py-20"
    >
      <AcademicBgMotifs preset="toppers" variant="light" />
      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8">
        <ScrollReveal>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-brand-indigo">Parent &amp; Student Feedback</p>
              <h2 id="google-reviews" className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-brand-ink">
                Google Reviews
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                Read what parents and students say about Akshar Academy on Google Maps.
              </p>
            </div>

            <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
              {hasRating && (
                <div className="inline-flex items-center gap-3 rounded-xl border border-brand-border bg-white px-4 py-2.5">
                  <span className="font-mono text-2xl font-bold text-brand-ink tabular-nums">
                    {place!.rating!.toFixed(1)}
                  </span>
                  <div className="flex flex-col">
                    <RatingStars rating={place!.rating!} size="sm" />
                    <span className="mt-0.5 text-xs text-slate-600">
                      {typeof place?.userRatingCount === 'number'
                        ? `${place.userRatingCount.toLocaleString()} Google ratings`
                        : 'Google rating'}
                    </span>
                  </div>
                </div>
              )}

              <a
                href={mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-brand-border bg-white px-4 py-3 text-sm font-semibold text-brand-indigo transition-colors hover:border-brand-indigo/40 hover:bg-brand-indigo-soft/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-indigo"
              >
                Read All Reviews on Google
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
        </ScrollReveal>

        {hasReviews && (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {place!.reviews!.map((review) => (
              <blockquote
                key={review.name}
                className="flex flex-col justify-between rounded-2xl border border-brand-border bg-white p-6 transition-colors duration-150 hover:border-brand-indigo/35"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <RatingStars rating={review.rating} />
                    {review.relativePublishTimeDescription && (
                      <span className="text-xs text-slate-500">
                        {review.relativePublishTimeDescription}
                      </span>
                    )}
                  </div>
                  {review.text?.text && (
                    <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                      {review.text.text}
                    </p>
                  )}
                </div>

                <footer className="mt-5 flex items-center justify-between gap-2 border-t border-brand-border pt-4 text-sm">
                  <span className="font-semibold text-brand-ink">
                    {review.authorAttribution.uri ? (
                      <a
                        className="hover:text-brand-indigo underline underline-offset-4"
                        href={review.authorAttribution.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {review.authorAttribution.displayName}
                      </a>
                    ) : (
                      review.authorAttribution.displayName
                    )}
                  </span>
                  <span translate="no" className="text-xs text-[#5f6368]">
                    Google Maps
                  </span>
                </footer>
              </blockquote>
            ))}
          </div>
        )}

        {hasRating && !hasReviews && (
          <p translate="no" className="mt-6 text-sm text-[#5f6368]">
            Google Maps
          </p>
        )}
      </div>
    </section>
  );
}
