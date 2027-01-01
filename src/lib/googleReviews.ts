const string = (value: unknown) => typeof value === 'string' ? value : '';
const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' ? value as Record<string, unknown> : {};

function https(value: unknown) {
  try {
    const url = new URL(string(value));
    return url.protocol === 'https:' ? url.href : '';
  } catch { return ''; }
}

function rating(value: unknown) {
  return typeof value === 'number' && value >= 1 && value <= 5 ? value : null;
}

export function parseGoogleReviews(input: unknown) {
  const data = record(input);
  const seen = new Set<string>();
  const reviews = (Array.isArray(data.reviews) ? data.reviews : []).flatMap((item, index) => {
    const row = record(item);
    const text = string(row.text);
    const id = string(row.id) || `row-${index}`;
    if (!text.trim() || seen.has(id)) return [];
    seen.add(id);
    return [{ id, text, author: string(row.author).trim() || 'Google reviewer',
      date: string(row.date), rating: rating(row.rating), profile: https(row.authorUrl),
      photo: https(row.authorPhotoUrl) }];
  });
  return { reviews, maps: https(data.googleMapsUri), rating: rating(data.rating),
    updated: string(data.lastUpdated),
    count: Number.isSafeInteger(data.userRatingCount) && Number(data.userRatingCount) >= 0 ? Number(data.userRatingCount) : null };
}

export type Review = ReturnType<typeof parseGoogleReviews>['reviews'][number];
