# Thailand with a Toddler

A small, static, mobile-first family guide for Thailand with a toddler, in Hebrew and English. The main focus is **Hua Hin**: day trips from home, family cafés and farms, water play and short outings. A separate **Chiang Mai** section holds a six-day, nature-first trip plan (Mon Jam: alpacas, oranges and the Flower Castle; a flat day of sand, kids’ cars and a garden lunch, Royal Park and Ginger Farm, Doi Suthep and Doi Pui).

## Sections

- **Hua Hin** (the default): day trips (`#daytrips`) and short outings (`#attractions`), grouped by drive time and toddler suitability.
- **Trips outside Hua Hin** (`#trips`, currently Chiang Mai only). Chiang Mai: daily plan with transport notes, restaurants and an alternate plan per day (`#plan`), day-bag checklist (`#packing`) and toddler tips (`#safety`).
- **Hiking trails** (`he/trails/`, `en/trails/`): 30 walking/trail routes around Hua Hin, the coast south, Khao Sam Roi Yot, Cha-am and Kaeng Krachan, each with distance, gain, trailhead coordinates, the story of the place (geography, wildlife, legends) and a toddler/dad-solo/full-day tag. Nine routes have a downloadable GPX in `dist/trails/gpx/`; the page draws them as a local inline SVG (no map tiles, keeping the same-origin CSP).

The switch at the top of the page changes section, and the bottom bar shows only that section's tabs. Each view and nav button is tagged with `data-section="huahin"` or `data-section="away"` in the HTML.

A reversible archive hides the Chiang Mai plan after the trip; its card in the trips list then offers a restore. The trip can be restored from the archive screen.

## Structure

```text
dist/
  index.html   # Picks /he/ or /en/ (saved choice, then browser language)
  lang.js      # Language redirect for the root page
  router.js    # Shared: per-item URLs, share buttons, language switch
  he/          # Hebrew: index.html + app.js, trails/ = hiking trails page
  en/          # English: same markup and code, translated text
  trails/gpx/  # downloadable GPX files linked from the trails pages
```

## URLs

Every view, Chiang Mai day and Hua Hin trip/café/attraction has its own link. The part after `#` is the same in both languages, so the language switch keeps you on the same item.

- `/he/#plan`, `/en/#plan/day-3`
- `/en/#daytrips/wfft-wildlife-rescue` (a day trip)
- `/he/#daytrips/black-mountain-water-park` (a café or water park)
- `/en/#attractions/khao-wang`

Each card has a share button that copies its link. Slugs come from the `data-slug` attributes in the HTML.

## Two languages

`he/` and `en/` must stay in sync: same tags, classes, `data-*` attributes and code; only the visible text differs. When you change content, change both files. CSS uses logical properties (`inset-inline-start`, `padding-inline-start`) so the same styles work right-to-left and left-to-right.

The app intentionally has no build system, framework, server, API key or database. It is deployable as static files.

## Run locally

Any static file server will work. For example:

```bash
cd dist
python3 -m http.server 4173   # or: npx serve -l 4173
```

Then open `http://localhost:4173`.

## Editing content

- Update the Chiang Mai daily plan, alternate plans and meal choices in `dist/he/app.js` and `dist/en/app.js`.
- Update the Hua Hin home trips, cafés, water activities and the app layout in `dist/he/index.html` and `dist/en/index.html`.
- Each Chiang Mai stop and restaurant carries its own Google Maps target as the last item of its array: an exact place name + area (opened through the Google Maps URLs format `maps/search/?api=1&query=`), or a direct `maps.app.goo.gl` place link when one is known. Do not use GPS coordinates unless there is no other way, and do not link only to a vague area or lake. Each stop also needs a short instruction about the arrival point and what to do there.
- Before adding a venue, confirm that it is currently operating, has a distinct Maps destination and is suitable for the stated toddler use case. For restaurants, prioritize both strong rating and meaningful review volume.

## Browser-local state

The app uses `localStorage` only for:

- Packing checklist checks (`cm0`, `cm1`, …).
- The archive state (`cm-trip-chiangmai-2026-archived`).

This state is local to a browser/device. It is not shared, transmitted or recoverable on another device. Restoring the trip clears only the archive state; it does not delete the trip content or the packing checklist.

## Mobile guardrails

- Page-wide horizontal overflow is disabled. Only day selectors can scroll horizontally.
- Day-trip selector clicks change cards without triggering forced smooth scrolling.
- Keep new cards and navigation content constrained to the viewport; test around 390px width before publishing.

## Security and privacy

- No credentials, API keys, tracking scripts, forms or remote data requests are used.
- Content Security Policy permits only same-origin scripts/styles and Google Maps links opened by the user.
- Do not add secrets, access tokens, booking references or personal contact data to source files or commits.

## Deployment

The site is plain static files: deploy the `dist/` folder to any static host.

1. Make and test changes locally.
2. Check JavaScript syntax: `node --check dist/he/app.js dist/en/app.js dist/router.js`.
3. Review the diff and commit it.
4. Upload `dist/` to the static host.

The live app is public, so repository changes should be reviewed as if they will be public too.
