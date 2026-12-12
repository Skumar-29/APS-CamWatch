# APS T-CAM Australia

Camera awareness for Australian truck drivers. The app shows officially documented camera
locations, tells drivers the next camera ahead during a journey, and keeps a passing log on
the phone so drivers can cross-check their work diary.

**Version 1.0.0** (12 December 2026)

## What version 1 does

| Feature | Status |
| --- | --- |
| Australia-wide map with camera markers, filters and camera details | Working |
| NSW fixed and red-light speed cameras from official Transport for NSW open data (347 camera points) | Working |
| Live Camera Journey: next camera, distance, last passed, spoken alerts, screen kept awake | Working (while the app is on screen) |
| Direction-aware camera passing (ignores cameras facing the other way and roads 400 m away) | Working, with automated tests |
| Demo drive to try Live Journey without driving | Working |
| Passing log kept on the phone for 30 days (not a work diary) | Working |
| Coverage page: what is and is not covered in each state, with official sources | Working |
| South Australian Safe-T-Cam sites | Listed on the coverage page; not yet on the map (no official positions) |
| Other states, route checker, community reports, accounts, admin area | Planned for later versions |

## Important limits

- Only cameras with an official published position are on the map. Coverage is not complete.
- iPhones stop GPS for web apps when the screen locks or another app is in front.
- Distances in version 1 are straight-line, not along the road.
- The passing log is not a work diary and does not calculate legal limits.

## For Prince: everyday guide

See `docs/HOW-TO-UPLOAD-AND-DEPLOY.md` for step-by-step instructions to put this on GitHub
and Vercel, and `docs/CHANGELOG.md` for what changed in each version.

## For developers

```bash
npm install          # install packages
npm run dev          # run locally at http://localhost:3000
npm test             # run automated tests
npm run lint         # check code style
npm run build        # production build
npm run import:nsw   # refresh NSW camera data from official open data
```

Key folders:

- `src/app` pages (map, journey, log, coverage, about)
- `src/components` screen parts
- `src/lib/journey.ts` the journey engine (pure logic, fully tested)
- `src/data` camera data produced by the import scripts (never edit by hand)
- `scripts` import scripts for official sources
- `tests` automated tests

Map tiles: OpenFreeMap (© OpenMapTiles, data © OpenStreetMap contributors).
NSW camera data: Transport for NSW, Creative Commons Attribution.
