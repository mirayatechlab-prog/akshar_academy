import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createWorkerHandler } from '../worker/index.js';

const validPayload = (extra = {}) => ({
  submissionId: randomUUID(),
  name: 'Aarav Patel',
  phone: '+91 90165 46909',
  email: 'parent@example.com',
  selectedClass: 'Class 10 (Board Batch)',
  demoSlot: '4:30 PM to 6:30 PM',
  message: 'CBSE English medium, Maths & Science demo.',
  turnstileToken: 'valid-token',
  ...extra,
});

test('worker serves /api/content, validates Turnstile + fields, and sends Resend emails', async () => {
  const fetchCalls = [];
  const worker = createWorkerHandler(async (url, init) => {
    fetchCalls.push({ url, init });
    if (url.includes('challenges.cloudflare.com')) {
      const body = new URLSearchParams(init.body);
      return { ok: true, json: async () => ({ success: body.get('response') === 'valid-token' }) };
    }
    return { ok: true, status: 200 };
  });

  const env = {
    APP_ORIGIN: 'https://akshar-academy.in',
    RESEND_API_KEY: 're_test_123',
    RESEND_FROM: 'admissions@noreply.akshar-academy.in',
    ENQUIRY_EMAIL: 'arunkumarpatel2225@gmail.com',
    TURNSTILE_SECRET_KEY: 'secret_123',
    ASSETS: { fetch: async (req) => new Response(`asset:${new URL(req.url).pathname}`, { status: 200 }) },
  };

  const contentRes = await worker.fetch(new Request('https://akshar-academy.in/api/content'), env);
  assert.equal(contentRes.status, 200);
  const contentJson = await contentRes.json();
  assert.ok(Array.isArray(contentJson.content.teachers));

  const badOriginRes = await worker.fetch(
    new Request('https://akshar-academy.in/api/enquiries', {
      method: 'POST',
      headers: { Origin: 'https://evil.example', 'Content-Type': 'application/json' },
      body: JSON.stringify(validPayload()),
    }),
    env
  );
  assert.equal(badOriginRes.status, 403);

  const badTurnstileRes = await worker.fetch(
    new Request('https://akshar-academy.in/api/enquiries', {
      method: 'POST',
      headers: { Origin: 'https://akshar-academy.in', 'Content-Type': 'application/json' },
      body: JSON.stringify(validPayload({ turnstileToken: 'bad-token' })),
    }),
    env
  );
  assert.equal(badTurnstileRes.status, 400);

  fetchCalls.length = 0;
  const okRes = await worker.fetch(
    new Request('https://akshar-academy.in/api/enquiries', {
      method: 'POST',
      headers: {
        Origin: 'https://akshar-academy.in',
        'Content-Type': 'application/json',
        'cf-connecting-ip': '203.0.113.10',
      },
      body: JSON.stringify(validPayload()),
    }),
    env
  );
  assert.equal(okRes.status, 201);
  const okJson = await okRes.json();
  assert.match(okJson.referenceId, /^AK-[A-F0-9]{12}$/);
  assert.equal(fetchCalls.length, 3); // Turnstile + Admin Resend + User Resend

  const assetRes = await worker.fetch(new Request('https://akshar-academy.in/about'), env);
  assert.equal(await assetRes.text(), 'asset:/about');
});

test('worker serves /api/google-reviews fallback and live Places API data', async () => {
  const baseEnv = {
    APP_ORIGIN: 'https://akshar-academy.in',
    ASSETS: { fetch: async () => new Response('ok', { status: 200 }) },
  };

  const fallbackWorker = createWorkerHandler(async () => {
    throw new Error('Should not call external API without credentials');
  });
  const fallbackRes = await fallbackWorker.fetch(
    new Request('https://akshar-academy.in/api/google-reviews'),
    baseEnv
  );
  assert.equal(fallbackRes.status, 200);
  assert.equal(fallbackRes.headers.get('cache-control'), 'no-store');
  const fallbackJson = await fallbackRes.json();
  assert.match(fallbackJson.googleMapsUri, /^https:\/\/www\.google\.com\/maps\/search\//);

  const liveWorker = createWorkerHandler(async (url, init) => {
    assert.match(url, /^https:\/\/places\.googleapis\.com\/v1\/places\/place-123$/);
    assert.equal(init.headers['X-Goog-Api-Key'], 'key-abc');
    return {
      ok: true,
      json: async () => ({
        rating: 4.9,
        userRatingCount: 120,
        googleMapsUri: 'https://maps.google.com/?cid=1',
        googleMapsLinks: { reviewsUri: 'https://maps.google.com/reviews' },
        reviews: [{ name: 'r1', rating: 5, authorAttribution: { displayName: 'Parent A' } }],
      }),
    };
  });
  const liveRes = await liveWorker.fetch(
    new Request('https://akshar-academy.in/api/google-reviews'),
    { ...baseEnv, GOOGLE_PLACE_ID: 'place-123', GOOGLE_PLACES_API_KEY: 'key-abc' }
  );
  assert.equal(liveRes.status, 200);
  assert.equal(liveRes.headers.get('cache-control'), 'public, max-age=600, s-maxage=3600');
  const liveJson = await liveRes.json();
  assert.equal(liveJson.rating, 4.9);
  assert.equal(liveJson.userRatingCount, 120);
  assert.equal(liveJson.googleMapsUri, 'https://maps.google.com/reviews');
  assert.equal(liveJson.reviews.length, 1);
});
