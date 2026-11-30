import { useEffect, useRef, useState } from 'react';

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

export function GoogleReviews() {
  const section = useRef<HTMLElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [place, setPlace] = useState<PlaceReviews | null>(null);

  useEffect(() => {
    if (!section.current || !('IntersectionObserver' in window)) {
      setNearViewport(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNearViewport(true);
        observer.disconnect();
      }
    }, { rootMargin: '200px' });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!nearViewport) return;
    const controller = new AbortController();
    fetch('/api/google-reviews', { signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(result => {
        if (!controller.signal.aborted) setPlace(result);
      })
      .catch(() => { /* The Google Maps link is always available. */ });
    return () => controller.abort();
  }, [nearViewport]);

  return (
    <section ref={section} aria-labelledby="google-reviews" className="mt-12 rounded-2xl border border-brand-border bg-white p-6 sm:p-8">
      <h2 id="google-reviews" className="text-2xl font-bold text-brand-ink">Google Reviews</h2>
      {typeof place?.rating === 'number' && (
        <p className="mt-3 text-slate-700">
          <strong>{place.rating} out of 5</strong>
          {typeof place.userRatingCount === 'number' && ` · ${place.userRatingCount.toLocaleString()} Google ratings`}
        </p>
      )}
      {!!place?.reviews?.length && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {place.reviews.map(review => (
            <blockquote key={review.name} className="rounded-xl border border-brand-border p-5">
              <p className="font-semibold text-brand-ink">
                {review.authorAttribution.uri
                  ? <a className="underline underline-offset-4" href={review.authorAttribution.uri}>{review.authorAttribution.displayName}</a>
                  : review.authorAttribution.displayName}
              </p>
              <p className="mt-1 text-sm text-slate-600">
                {review.rating} out of 5{review.relativePublishTimeDescription && ` · ${review.relativePublishTimeDescription}`}
              </p>
              {review.text?.text && <p className="mt-3 whitespace-pre-line text-slate-700">{review.text.text}</p>}
            </blockquote>
          ))}
        </div>
      )}
      {place?.rating != null && <p translate="no" className="mt-4 text-sm text-[#5f6368]">Google Maps</p>}
      <a href={place?.googleMapsUri || academyMapsSearch} target="_blank" rel="noreferrer" className="mt-4 inline-block font-semibold text-brand-indigo underline underline-offset-4">
        Read All Reviews on Google
      </a>
    </section>
  );
}
