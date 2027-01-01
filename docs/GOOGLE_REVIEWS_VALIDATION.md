# Google Reviews implementation report

**Status — implemented locally, release conditional.** The academy owner must confirm republication permissions before the JSON and site are published. No remote push or deployment was performed.

## Architecture and changes

| File | Change |
|---|---|
| `public/assets/data/google-reviews.json` | Canonical static asset, byte-identical to the supplied desktop file |
| `src/lib/googleReviews.ts` | Data validation, safe link handling, optional fields and duplicate-ID handling |
| `src/components/GoogleReviews.tsx` | Local fetch, swipeable carousel, searchable collection and accessible native detail dialog |
| `src/components/GoogleReviews.css` | Responsive cards, deterministic avatar treatment, focus, motion and dialog styles |
| `src/components/HomeView.tsx` | Review section immediately before the existing admissions action |
| `docs/GOOGLE_REVIEWS_MANAGEMENT.md` | Owner maintenance and deployment instructions |
| `docs/GOOGLE_REVIEWS_VALIDATION.md` | Engineering results |
| `docs/review-screenshots/{390,768,1440}.png` | Local mobile, tablet and desktop captures |

The previous working copy at `src/data/googleReviews.json` was retired. The review feature adds zero project dependencies, paid services or recurring infrastructure charges. Playwright and Lighthouse were used as local QA tools. Manual carousel navigation avoids timed transitions and autoplay controls.

## Verification

- The supplied 20 unique cards retained their original order, names and complete text. No aggregate values were present. Links use the supplied Maps search URL. Its final destination has not been independently verified.
- Chrome/Playwright verified the expected column count and absence of horizontal page overflow at 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920 CSS pixels.
- Browser checks passed for next/previous controls, emulated touch swipe, full-text dialog, focus wrapping, Escape dismissal, all-testimonials browsing, name search, empty search state and the existing admission button navigating to the contact page. No live enquiry was submitted.
- Reduced-motion browser checks reported no console or page errors. Invalid JSON produced the unavailable state. A separate fixture verified Gujarati, Hindi, English and emojis, a repeated ID, missing name, blank text, out-of-range rating and missing Maps link.
- TypeScript and the production build passed. The existing Node suite passed 7 of 12 tests. The same five failures were recorded before this integration: admin publishing returned 400 instead of 201, three enquiry tests failed validation and the public-content test expected a name absent from the rendered fixture.

## Local mobile Lighthouse audit

| Whole-homepage metric | Measured | Target |
|---|---:|---:|
| Performance | 53 | 95 |
| Accessibility | 96 | 95 |
| Best Practices | 100 | 95 |
| SEO | 100 | 95 |
| CLS | 0.093 | ≤ 0.1 |
| Largest Contentful Paint | 9.3 s | |
| Total Blocking Time | 190 ms | |

One headless Chrome mobile run against the local production build. The home page transferred approximately 2,148 KiB in this run. The same-origin review JSON was 13,566 bytes decoded. There is no before/after performance baseline. The performance target remains open.

The automated accessibility audit flagged contrast outside the review section, redundant image alt text and accessible-name mismatches on faculty buttons. Keyboard checks exercised the detail dialog. Manual screen-reader and physical-device testing remain unverified.

## Release decisions

Obtain owner confirmation of republication permission and verify that the supplied Maps search resolves to the intended listing. Address the existing suite failures and the homepage performance shortfall before marking all acceptance criteria complete.
