export const ACADEMY_MAPS_QUERY = 'Akshar Academy Gotri Road Vadodara';

export function buildGoogleMapsFallback(placeId) {
  const maps = new URL('https://www.google.com/maps/search/');
  maps.searchParams.set('api', '1');
  maps.searchParams.set('query', ACADEMY_MAPS_QUERY);
  if (placeId) maps.searchParams.set('query_place_id', placeId);
  return { googleMapsUri: maps.href };
}

export async function fetchGooglePlaceReviews(env = process.env, fetchImpl = fetch) {
  const placeId = env.GOOGLE_PLACE_ID?.trim() || '';
  const apiKey = env.GOOGLE_PLACES_API_KEY?.trim() || '';
  const fallback = buildGoogleMapsFallback(placeId);

  if (!placeId || !apiKey) {
    return { data: fallback, live: false };
  }

  try {
    const response = await fetchImpl(
      `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`,
      {
        headers: {
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask': 'rating,userRatingCount,reviews,googleMapsUri,googleMapsLinks',
        },
        signal: AbortSignal.timeout(5000),
      }
    );
    if (!response.ok) return { data: fallback, live: false };
    const place = await response.json();
    return {
      live: true,
      data: {
        rating: place.rating,
        userRatingCount: place.userRatingCount,
        reviews: place.reviews,
        googleMapsUri: place.googleMapsLinks?.reviewsUri || place.googleMapsUri || fallback.googleMapsUri,
      },
    };
  } catch {
    return { data: fallback, live: false };
  }
}
