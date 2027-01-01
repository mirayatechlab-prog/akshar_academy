# Managing Google reviews

Edit `public/assets/data/google-reviews.json`. The homepage reads this same-origin file. Vite copies it to `dist/assets/data/google-reviews.json` during the normal build.

1. Before publication, have the academy owner confirm appropriate republication permissions for every selected testimonial and any profile photograph. Record confirmation privately. Remove entries whose permissions are withdrawn.
2. Add or remove entries in the `reviews` array. Give each entry a unique, stable ID. Array order determines display order. Copy the name, review text, star rating and original date exactly. Encode paragraph breaks as `\n`. Save as UTF-8. Keep relative dates as supplied. Set unavailable URLs to null.
3. Check the academy's actual Google Maps listing before changing the overall `rating` or `userRatingCount`. Set unknown values to null. Update `lastUpdated` when the collection is verified. Never derive either aggregate from the selected reviews.
4. Check that `googleMapsUri` opens the correct academy. The feedback action uses this link. The supplied URL searches for the academy on Maps. The owner can substitute a confirmed listing URL.
5. Validate syntax with `python3 -m json.tool public/assets/data/google-reviews.json > /dev/null`. Run `npm run lint` and `npm test`. Preview locally, checking the carousel, complete text and admission button. After owner approval, follow the existing deployment procedure in the project README.
6. If reviews are unavailable, inspect the browser Network response for `/assets/data/google-reviews.json`. It must return JSON and HTTP 200. Check the deployed asset, JSON syntax, stale caches and any rewrite returning the homepage in place of the file. Blank text and repeated IDs are skipped. Invalid ratings and absent links are hidden. Missing names use “Google reviewer”.

The carousel uses manual navigation, native scrolling and responsive scroll snapping. All selected testimonials can be browsed and searched locally. No API credentials, paid widgets or additional services are involved.
