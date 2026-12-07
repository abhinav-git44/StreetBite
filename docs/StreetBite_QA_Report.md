# StreetBite: QA Report

**Build tested:** StreetBite 2.0 mobile app (Expo SDK 58 / React Native 0.88), web export at a 390 × 844 phone viewport, plus 360 px and 1280 px desktop checks.  
**Date:** 7 Dec 2026 · **Tool:** Playwright (Chromium, touch + mobile emulation) · **Script:** `docs/qa_e2e_mobile_test.py`  
**Result:** **56/56 automated checks passed** in the final run. Every row below was executed; nothing is reported that wasn't run.

## 1. Build and static checks

| Check | Command | Expected | Actual | Status |
|---|---|---|---|---|
| TypeScript | `npm run typecheck` | 0 errors | 0 errors | PASS |
| Web export | `npm run export:web` | Builds `dist/` with relative paths | Built; 1 JS bundle of 1.1 MB (was 3.4 MB) + 6 brand font files (Manrope ×5, Pacifico) | PASS |
| Served from a sub-path | Static server at `/app/` | App loads, assets resolve | Loads; no 404s | PASS |
| Hosted artifact viewer | Published build opened in the artifact viewer; clicked Get started → Jayanagar → Start exploring | App starts, onboarding completes, Home renders, no errors | Started; Home rendered inside the phone frame; 0 errors | PASS |
| Browser console | Whole automated run | 0 errors | 0 errors, 0 warnings in the smoke run | PASS |

## 2. Journeys and edge cases (automated)

| ID | Area | Test case | Expected result | Actual result | Status |
|---|---|---|---|---|---|
| J1.1 | J1 Onboarding | Welcome shows proposition | Tagline and Get started visible | as expected | PASS |
| E1 | Edge | Location permission denied | Friendly fallback to manual area | as expected | PASS |
| J1.2 | J1 Onboarding | Continue disabled until area picked | Button says select an area | as expected | PASS |
| J1.3 | J1 Onboarding | Lands on Home for selected area | Home shows Koramangala + Nearby | as expected | PASS |
| J1.4 | J1 Onboarding | First-time tip shown | 3-step tip card visible | as expected | PASS |
| H1 | Home | Trending vendors row | Trending this week visible | as expected | PASS |
| H2 | Home | Tip dismissable | Tip hidden after dismiss | as expected | PASS |
| J2.1 | J2 Search | Category chip from Home | 2 momo vendors | 2 vendors | PASS |
| J2.2 | J2 Search | Search suggestions | Suggestions list appears | as expected | PASS |
| J2.3 | J2 Search | Search by food item 'dosa' | 3 vendors | 3 vendors for "dosa" | PASS |
| J2.4 | J2 Search | Search by vendor name 'Thatte' | 1 vendor | 1 vendor for "Thatte" | PASS |
| J2.5 | J2 Search | Search by locality 'Malleshwaram' | 4 vendors | 4 vendors for "Malleshwaram" | PASS |
| J2.6 | J2 Search | Rating 4+ and price ₹ filters | Fewer than 26 results, all cheap and well rated | 4 vendors | PASS |
| E2 | Edge | No search results | Empty state with clear + suggest actions | as expected | PASS |
| J2.7 | J2 Search | Clear filters | All 26 vendors back | 26 vendors | PASS |
| J2.8 | J2 Search | Sort by nearest | Koramangala vendor first | Tashi Momo Point, 350 m away | PASS |
| J2.9 | J2 Search | Open vendor profile | Vendor page with 12 ratings | as expected | PASS |
| V1 | Vendor | Demo listing labelled | DEMO LISTING chip near name | as expected | PASS |
| V2 | Vendor | Hygiene not presented as certification | 'Not verified' disclaimer | as expected | PASS |
| V3 | Vendor | Directions on web | Real link to Google Maps | https://www.google.com/maps/search/?api=1&query=12.93745,77. | PASS |
| V4 | Vendor | Share fallback in browser | Text copied + toast | Tashi Momo Point (Momos) in Koramangala, Bengaluru | PASS |
| E3 | Edge | Missing photographs | Illustration labelled 'no photos yet' | as expected | PASS |
| J4.1 | J4 Save | Save from profile | Button shows Saved + toast | as expected | PASS |
| J3.1 | J3 Review | Submit without star | Error asks for overall rating | as expected | PASS |
| J3.2 | J3 Review | Progress indicator updates | Shows Details 1/4 | as expected | PASS |
| J3.3 | J3 Review | Too-short text | Min 10 characters error | as expected | PASS |
| J3.4 | J3 Review | Phone number in text | Blocked with message | as expected | PASS |
| J3.5 | J3 Review | Link in text | Blocked with message | as expected | PASS |
| E4 | Edge | Invalid image file | Error shown, no preview | as expected | PASS |
| J3.6 | J3 Review | Valid photo upload | Preview shown | as expected | PASS |
| J3.7 | J3 Review | Confirmation with recalculated rating | Success + new average from 13 ratings | 4.1 New average from 13 ratings | PASS |
| J3.8 | J3 Review | Vendor rating recalculated | Average drops after 1★, count 13 | 4.3 -> 4.1 | PASS |
| E5 | Edge | Duplicate review | Second attempt opens edit of the same review | as expected | PASS |
| E5b | Edge | Edit does not duplicate | Still 13 ratings | as expected | PASS |
| T1 | Trust | Report review | Hidden, queued, rating recalculated to 12 | as expected | PASS |
| J4.2 | J4 Save | Saved list shows vendor | Tashi Momo Point listed | as expected | PASS |
| J5.1 | J5 Suggest | Required-field validation | Errors for missing fields | as expected | PASS |
| J5.2 | J5 Suggest | Duplicate vendor warning | Warns it is already listed | as expected | PASS |
| J5.3 | J5 Suggest | Pending confirmation | Pending verification message | as expected | PASS |
| E6 | Edge | Duplicate vendor suggestion | Warns it was already suggested | as expected | PASS |
| J6.1 | J6 Profile | Review history | My review of Tashi listed | as expected | PASS |
| J6.2 | J6 Profile | Contribution history | Suggestion shown as pending | as expected | PASS |
| J6.3 | J6 Profile | History links to vendor | Opens vendor profile | as expected | PASS |
| J7.1 | J7 About | Limitations explained | Trust limits + demo data text | as expected | PASS |
| J7.2 | J7 About | Analytics event log | review_submitted, vendor_shared, maps_opened logged | as expected | PASS |
| E7 | Edge | Network failure on submit | Offline error, draft kept, retry offered | as expected | PASS |
| E8 | Edge | Browser refresh keeps onboarding | Goes straight to app, not welcome | as expected | PASS |
| E9 | Edge | Tip dismissal persists | Tip stays hidden after reload | as expected | PASS |
| E10 | Edge | Saved persists after reload | Tashi still saved | as expected | PASS |
| E11 | Edge | Empty saved list | Empty state with CTA | as expected | PASS |
| E12 | Edge | Reviews and suggestions persist after reload | Contribution + review counts kept | as expected | PASS |
| E13 | Edge | Vendor with no reviews | 'No ratings yet' + first-review prompt | as expected | PASS |
| L1 | Layout | No horizontal overflow at 390px | scrollWidth <= 390 | 390 | PASS |
| L2 | Layout | Small phone 360px | scrollWidth <= 360 | 360 | PASS |
| L3 | Layout | Desktop phone frame | Side panel text visible | as expected | PASS |
| L4 | Console | No JavaScript errors in whole run | 0 errors | 0 errors | PASS |

Journey coverage: **J1** onboarding → location → home · **J2** home → search → filter → vendor · **J3** vendor → rate → submit → updated rating · **J4** vendor → save → saved list · **J5** suggest → submit → pending · **J6** profile → contribution history · **J7** About → limitations → analytics.

## 3. Defects found and fixed in this upgrade

| # | Defect | Severity | How found | Fix applied | Verified by |
|---|---|---|---|---|---|
| D1 | Web bundle 3.4 MB: the whole icon library (~5,000 icons) was bundled, so the preview loaded slowly on mobile data | Medium | Audit (bundle grep) | Per-icon imports via `src/components/icons.ts`; bundle now 1.1 MB | Export size + full suite |
| D2 | Share silently failed in browsers without the Web Share API | Medium | Audit (web API review) | `src/lib/device.ts → shareText`: Web Share, else copy to clipboard with a toast, else an error toast | V4 |
| D3 | Directions used `window.open`, which pop-up blockers and sandboxed frames often block | Medium | Audit | On web, Directions is now a real link to Google Maps; native still opens the maps app | V3, J7.2 |
| D4 | "Take a photo" on web opened a file picker (misleading label) | Low | Audit | Web shows "Upload a photo" plus an explanatory note; native keeps camera + gallery | J3.6, E4 |
| D5 | Directions and Share sat far down the vendor page; the demo label was only at the bottom | Medium (UX) | Audit | Summary + action row (Directions · Save · Share) under the hero; DEMO LISTING chip next to the name | V1, V3, J4.1 |
| D6 | Review flow had no progress cue; success didn't show the effect on the rating | Low (UX) | Audit | Progress strip ("Only the overall rating is required"); success shows "New average X from N ratings" | J3.2, J3.7 |
| D7 | First-run home: the tip card + demo banner pushed Nearby below the fold | Low (UX) | Screenshot review during QA | Nearby moved above the tip and banner | Screenshot + J1.3 |
| D8 | Brand tokens differed from spec | Low | Audit | Superseded by D9 | — |
| D9 | App didn't follow the StreetBite brand guidelines (palette, Manrope type scale, Pacifico logo, navy secondary, orange chips, gold stars, 16/12 radii, 20/24 spacing, vendor-card layout) | Medium (brand) | Brand guidelines supplied | `theme.ts` tokens; `components/Text.tsx` maps weights to Manrope files; new cart logo + wordmark; restyled buttons, chips, cards, tab bar, headers; regenerated app icon and favicon | Full suite + screenshot review |
| D10 | Tab labels clipped at the bottom with Manrope metrics | Low | Screenshot review | Tab label line-height + bar height | Screenshot |
| D11 | Rating screen's vendor name clipped at the top (negative margin) | Low | Screenshot review | Removed negative margin, Body L style | Screenshot |
| D12 | Welcome headline repeated the logo tagline | Low (copy) | Screenshot review | Headline now "Street food worth walking to." | Screenshot + J1.1 |
| D13 | Unused font weights (200, 300) bundled | Low (perf) | Export log | Per-weight font imports | Export log: 6 font files |
| D14 | Small orange and secondary text below WCAG AA on Ivory | Medium (a11y) | Contrast calculation | Text-only variants #A84A0A and #6F675E; fills keep brand colours | Contrast ratios 5.45:1 and 5.27:1 |

Test-script issues (not app defects) fixed during earlier rounds: ambiguous locators and one wrong expected count ("dosa" returns 3 vendors, not 4).

## 4. Not executed (known gaps)

| Area | Why not run | Plan |
|---|---|---|
| Physical Android/iOS devices (real GPS, camera, haptics, native share sheet, maps app) | No device in the build environment | Run J1–J7 on an Android phone via Expo Go before the pilot |
| Location **granted** path | Headless browser denies geolocation | Covered in the device test |
| Vercel production deployment | No Vercel credentials in this environment | `vercel.json` added; deploy steps in the README; verify the live URL after deploying |
| Screen-reader audit (TalkBack/VoiceOver) | Needs devices | Labels and roles are set on all controls; audit on device |
| Low-end device performance | Needs devices | Test on a budget Android phone |
| White labels on Orange buttons (2.8:1) | Brand decision, not a code defect | Open question for brand: darker button (#C4560B) or Charcoal labels |
