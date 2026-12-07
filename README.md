# StreetBite: street food ratings mobile app

> Find the street food stalls worth walking to, rated by people who ate there, on **taste, hygiene, value and portion**, not just stars.

A React Native + Expo prototype for the ROCKED Junior Product Manager assignment. It covers guest-first discovery of nearby stalls in a Bengaluru locality, transparent multi-category ratings, a 30-second rating flow with photo, saved vendors, vendor suggestions, and lightweight trust and moderation.

> **Demo data disclaimer:** all 26 vendors, their landmarks, coordinates, prices and the 142 seeded reviews are **fictional** and labelled "Demo"/"DEMO LISTING" in the app. Locality names are real Bengaluru neighbourhoods, used only to make the pilot framing concrete. No vendor is a real business, and no vendor is shown as hygiene-certified. Replace everything with verified data before a real pilot.

## Assignment deliverables

| Deliverable | Where |
|---|---|
| **Submission summary (PDF, 6 pages)** | [`docs/StreetBite_Assignment_Solution.pdf`](docs/StreetBite_Assignment_Solution.pdf): problem, solution, validation, MVP, Phase 2 Reels |
| Clickable working prototype | **Live on GitHub Pages: https://abhinav-git44.github.io/StreetBite/** · also at https://claude.ai/artifact/UUU953WKcxXASKKfZQeWTR · or run it via Expo Go / Android APK (below) |
| Product strategy (case study) | [`docs/StreetBite_Product_Strategy.md`](docs/StreetBite_Product_Strategy.md) |
| How to validate the idea | [`docs/StreetBite_Product_Validation_Strategy.md`](docs/StreetBite_Product_Validation_Strategy.md) |
| Bare-minimum MVP and pilot | [`docs/StreetBite_MVP_and_Pilot_Plan.md`](docs/StreetBite_MVP_and_Pilot_Plan.md) |
| Analytics plan | [`docs/StreetBite_Product_Analytics.md`](docs/StreetBite_Product_Analytics.md) |
| Risk register | [`docs/StreetBite_Risk_Register.md`](docs/StreetBite_Risk_Register.md) |
| QA report | [`docs/StreetBite_QA_Report.md`](docs/StreetBite_QA_Report.md) |
| Target database schema | [`docs/schema.sql`](docs/schema.sql) |

## Setup

Requirements: Node 20+ and npm. For phones, install the **Expo Go** app.

```bash
npm install
npm start               # Expo dev server; scan the QR with Expo Go (Android) or the Camera app (iOS)
```

## Development commands

| Command | What it does |
|---|---|
| `npm start` | Expo dev server (Expo Go / emulator / web) |
| `npm run android` / `npm run ios` | Open on an Android emulator or device / iOS simulator (macOS) |
| `npm run web` | Dev server in the browser |
| `npm run typecheck` | TypeScript check (runs `tsc` with a larger Node stack; TS 6 overflows the default on React Navigation types) |
| `npm run export:web` | Production web build into `dist/` with relative asset paths |

## Browser preview

```bash
npm run export:web
npx serve dist          # or any static server; works from a sub-path too
```

On a wide screen the app is shown inside a phone frame. On a phone browser it fills the screen. Browser fallbacks: haptics are skipped; photos come from file upload ("Upload a photo"); Share uses the Web Share API or copies to the clipboard; Directions is a link to Google Maps; location uses browser geolocation, or the manual locality picker if denied. Data persists in the browser's `localStorage`.

## Deployment

### GitHub Pages (live)
The web preview is served from the `gh-pages` branch at **https://abhinav-git44.github.io/StreetBite/**. To redeploy after changes, run:
```bash
npm run deploy:gh-pages
```
This builds `dist/`, adds `.nojekyll` (so the bundled fonts under `assets/node_modules/` are served), and force-pushes it to `gh-pages`.

### Vercel (web preview)
`vercel.json` is included: install `npm ci`, build `EXPO_OFFLINE=1 npm run export:web`, output `dist/`, long-cache headers for hashed bundles.

```bash
npm i -g vercel
vercel            # first deploy: link or create the project, accept the detected settings
vercel --prod     # production deploy
```

Or import the Git repo in the Vercel dashboard; the settings come from `vercel.json`. After deploying, open the URL on a phone and desktop and run through J1–J7 (QA report). No live Vercel URL exists yet; this repo hasn't been deployed from the build environment.

### Android APK (pilot distribution)
```bash
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview   # gives a shareable install link
```
iOS: `eas build -p ios` + TestFlight (needs an Apple Developer account).

## Project structure

```
src/
  App.tsx              navigation (tabs + stack), hydration, web phone frame
  nav.ts               route types
  theme.ts             design tokens from the brand guidelines (colours, type scale, radii, spacing)
  components/          ui kit, vendor cards, logo, icons (per-icon imports)
  data/                demo vendors, localities, categories, deterministic demo reviews
  lib/store.ts         state, AsyncStorage persistence, analytics events, simulated network
  lib/ratings.ts       mean + Bayesian rank (prior 3.6, weight 4), cold-start threshold (3), distance
  lib/device.ts        maps / share with browser fallbacks
  lib/image.ts         camera / gallery picker + on-device resize
  screens/             Onboarding, Home, Search, Vendor, ReviewForm, Saved, Suggest, Profile, About + Analytics
docs/                  strategy documents, schema, QA script and report
vercel.json, eas.json, app.json
```

## Design system

Implements the StreetBite brand guidelines (`docs/brand/StreetBite_Brand_Design_System.png`). All values live in `src/theme.ts`.

| Token | Value | Use |
|---|---|---|
| Street Orange | `#F47721` | Primary buttons, active chips and tabs, icons |
| Deep Navy | `#173F68` | Headers, secondary buttons, sort chips, toasts |
| Warm Ivory | `#FFF8EC` | App background |
| Charcoal | `#292929` | Primary text |
| Warm Sand | `#E9E0D2` | Borders, dividers |
| Spice Tan / Peach | `#E7A05A` / `#FCE4CE` | Accent / subtle surfaces ("Popular" chips, DEMO tags, selected states) |
| Success / Rating / Error / Muted | `#32845B` / `#F4B942` / `#D94C3D` / `#82796F` | Status, stars, errors, placeholders |
| Type | Manrope 400–800 (Display 32 · H1 28 · H2 22 · H3 18 · Body L 16 · Body 14 · Caption 12 · Micro 10 · Button 14) | All UI text, via `components/Text.tsx` |
| Logo | Pacifico wordmark + cart mark (`components/Logo.tsx`) | Logo only |
| Radius / spacing | Card 16 · input 12 · base 4 · screen 20 · section 24 | Layout |

**Accessibility adjustments (documented deviations):** small orange text uses `#A84A0A`, and secondary text uses `#6F675E`, so both reach WCAG AA (4.5:1) on Ivory. The brand Orange (2.65:1) and Muted (4.05:1) fall short for small text. Fills keep the exact brand colours. White labels on Orange buttons are 2.8:1, below AA for 14–16 px text. They are kept because the guidelines specify them, and flagged for a brand decision: either darken the button to about `#C4560B` (4.5:1) or use Charcoal labels (5.2:1).

## Key product decisions
- **Guest first:** browse and contribute without sign-up (the pilot adds phone OTP for posting only).
- **Honest ratings:** every score is computed from reviews; fewer than 3 ratings shows "few ratings" and stays out of Top rated; Bayesian ranking.
- **Hygiene is opinion:** every profile states "Not verified"; no certification badges.
- **Trust:** one review per user per vendor (resubmitting edits it), double-submit guard, links and phone numbers blocked, report → hidden and queued, vendor suggestions held as pending, duplicate warnings.
- **Native mobile:** GPS, camera at the stall, maps hand-off, share sheet, haptics; the same code exports to web for reviewers.

## Prototype tools (Profile tab)
About and limitations · Pilot analytics (live event log) · Simulate network failure · Reset demo data

## Known limitations
- No backend or accounts: data stays on one device or browser; visits aren't verified (no "verified visit" labels).
- Fictional data; the map card is illustrative; directions use demo coordinates.
- Moderation is simulated (no admin queue). English only.
- Automated QA (56 checks) ran on the web build. Native GPS, camera, haptics, share sheet and maps hand-off still need testing on a physical device.
- Navigation uses React Navigation (not Expo Router), so the web preview runs from any hosted sub-path without URL routing.
