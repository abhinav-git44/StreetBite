# StreetBite: Product Strategy (Junior PM case study)

*Discover. Rate. Eat local.*

**Labels used throughout:** **[Requirement]** from the brief · **[Hypothesis]** untested belief · **[Decision]** my product choice · **[Built]** implemented and tested in the prototype · **[To validate]** needs real research.
**No user research has been conducted yet.** Personas, thresholds and pilot numbers are hypotheses. All vendors and reviews in the prototype are fictional demo data.

Companion documents: [Validation Strategy](StreetBite_Product_Validation_Strategy.md) · [MVP and Pilot Plan](StreetBite_MVP_and_Pilot_Plan.md) · [Analytics](StreetBite_Product_Analytics.md) · [Risk Register](StreetBite_Risk_Register.md) · [QA Report](StreetBite_QA_Report.md)

---

## 1. Executive summary

StreetBite helps people choose a street-food stall they haven't tried, using ratings broken down into **taste, hygiene, value and portion**. It's a guest-first native mobile app (React Native + Expo). The bet is that stall-level information for street food is scarce and hard to trust, and that a focused, honest ratings product can fill that gap.

**Recommendation:** run Phase 1 only. That means interviews and usability tests on this prototype, then a **3-week, single-locality Bengaluru pilot with 25–30 consented, ground-verified vendors**. The deciding question is whether **≥15% of users will rate a stall unprompted**. Without that, no ratings product sustains itself.

| Deliverable [Requirement] | Where |
|---|---|
| Clickable working prototype | Mobile app; browser preview link (README); Expo Go / Android APK |
| How to validate the idea | Section 12 + Validation Strategy |
| Bare-minimum MVP to pilot | Sections 13–14 + MVP and Pilot Plan |

## 2. Problem statement

**[Hypothesis]** *People who want street food in an area they don't know well can't tell which nearby stalls are worth it, especially whether they're clean, because there is little reliable, comparable, stall-level information.*

| # | Candidate problem | Ranking rationale | MVP role |
|---|---|---|---|
| 1 | **Can't confidently choose a stall** | Happens at the moment of eating; nothing else matters if this isn't solved | **Primary** |
| 2 | Hard to discover stalls | Mostly a coverage problem, solved by listing | Supporting |
| 3 | Hard to compare quality and price | Follows from structured ratings | Supporting |
| 4 | No structured feedback for vendors | Needs user traction first | Later |
| 5 | Low visibility of small vendors | Outcome of 1–3; monetisation angle | Later |

## 3. Target audience

**[Hypothesis]** Beachhead: **students and young working professionals who eat street food several times a week**, in one Bengaluru locality. They're frequent, phone-first and price-sensitive, so they're likely both to read and to write ratings. New residents and travellers have the sharpest need but visit less often.

## 4. User personas *(hypotheses to test in interviews)*

| | Enthusiast | Student / professional | New resident / traveller |
|---|---|---|---|
| Goal | Find standout stalls, share finds | Eat well and cheaply near college or office | Eat local food safely in an unfamiliar area |
| Pain | Good stalls hidden; tips scattered across reels and chats | Tight budget and time; one bad meal hurts | Doesn't know which stalls are clean |
| Behaviour | Follows creators, explores weekends | 4–7 street meals a week, decides in minutes | Relies on Maps and colleagues |
| Motivation | Being "the one who knows" | Value, reliability | Confidence, safety |
| Expects | Rich reviews, credit | Fast nearby list, price | Hygiene signal, directions |
| Role | Top contributor | Core user | Heavy reader |

## 5. Jobs to be done

1. **When** I'm in an unfamiliar area and want street food, **I want** nearby stalls with genuine ratings **so that** I can choose confidently.
2. **When** my friends and I are choosing between two stalls, **I want** to compare taste, price and cleanliness at a glance **so that** we decide fast.
3. **When** I'm worried about getting sick, **I want** others' hygiene impressions **so that** I can avoid risky stalls.
4. **When** I find a great unknown stall, **I want** to add and rate it **so that** others benefit and I get credit.
5. **When** I hear about a place I can't visit today, **I want** to save it **so that** I can find it later.

## 6. Core product hypothesis

**[Hypothesis]** People want to discover good local street food, but lack reliable, accessible information to decide which vendors to visit. Structured, trustworthy ratings will change their choice, and enough of them will contribute to keep the product useful.

| ID | Sub-hypothesis | Test |
|---|---|---|
| H1 | Choosing an unfamiliar stall is frequent and felt | Interviews |
| H2 | Structured ratings (esp. hygiene) change where people go | Usability task 4; pilot "Did you go?" |
| H3 | ≥15% of actives rate unprompted | Pilot contribution rate |
| H4 | One locality can be listed and kept current at reasonable cost | Pilot ops log |

## 7. Competitive landscape

| Capability | Google Maps | Zomato / Swiggy | Instagram creators | WhatsApp / local groups | **StreetBite** |
|---|---|---|---|---|---|
| Street-food discovery | General map; anyone can add a place | Restaurant- and delivery-led; govt street-vendor onboarding programmes exist | Viral picks, not searchable by place | Ask and wait | Food- and locality-first |
| Coverage of carts | Depends on someone adding them **[To validate]** | Delivery-ready vendors only | A few famous stalls | Hyper-local, scattered | Ground-verified in one locality |
| Ratings | Single star + text | Single star (orders) | Likes | None structured | Overall + 4 categories |
| Hygiene info | Buried in text | FSSAI registration for onboarded delivery vendors | Anecdotal | Anecdotal | Dedicated, labelled as opinion |
| Price | Price level | Menu prices (delivery) | Rare | Sometimes | Dish prices as reported |

**Differentiation [Hypothesis]:** (1) built for the eat-in-person decision, not ordering; (2) hygiene as its own clearly labelled signal; (3) carts with no fixed address, verified on the ground. **Main threat:** Google Maps, so StreetBite must win on focus and depth of trust in one locality, not breadth. Sources (checked Dec 2026; reverify before quoting): [Google Maps: Contribute](https://support.google.com/maps/answer/9678350) · [Local Guides points](https://support.google.com/local-guides/answer/6225851?hl=en-gb) · [PIB: MoHUA × Swiggy street vendors](https://pib.gov.in/PressReleseDetailm.aspx?PRID=1661766) · [FSSAI registration at onboarding (PTI)](https://www.udayavani.com/english-news/swiggy-to-onboard-36000-street-vendors-under-pm-svanidhi-scheme-in-first-phase) · [Zomato street-food programme (Business Standard)](https://business-standard.com/article/companies/zomato-partners-with-govt-for-street-food-project-ropes-in-300-vendors-121020501777_1.html)

## 8. Proposed solution

A **native mobile app**. **[Decision]** The decision happens on the street, on a phone. GPS, camera-at-the-stall, maps hand-off, the share sheet (to WhatsApp) and a home-screen icon are native strengths. The same codebase exports to a web preview for reviewers and as a fallback rating page for QR scanners who won't install.

Core loop: **Discover → Evaluate → Decide (save / directions / share) → Contribute (rate / suggest)**. Guests can do everything without signing up.

## 9. Product features [Built]

| Area | Features |
|---|---|
| Onboarding | Proposition, GPS with reason shown, manual locality fallback, guest start, skip |
| Home | Search, categories, Nearby, Recommended (only after a save or review), Top rated (3+ ratings), Trending this week, Trending categories, Popular, Recently reviewed, New and waiting for ratings, dismissible 3-step tip, demo-content notice |
| Search | Name, dish, category, locality; suggestions and recent searches; filters (rating, price, distance, category, popularity); 4 sorts; empty and no-result states |
| Vendor | DEMO LISTING label, rating + count + price, **Directions · Save · Share**, distribution, 4 category bars, "Not verified" hygiene notice, location and hours, dishes, visitor photos, reviews (sort, photo filter, report) |
| Rate | Required overall star; optional 4 categories, dish, text, photo (camera or gallery); progress strip; validation (length, links, phone numbers); offline retry; success screen shows recalculated average; edit and delete own review |
| Saved / Profile | Saved list; profile edit; counts; review history; contributions (pending); recently viewed |
| Suggest | Required-field legend, duplicate warning, pending verification |
| Prototype tools | About and limitations, event log, network-failure simulation, reset |

## 10. User journey

```mermaid
flowchart LR
  A[Open app] --> B{Location}
  B -- GPS allowed --> C[Home: Nearby]
  B -- denied/skip --> B2[Pick locality] --> C
  C --> D[Search / category / rail]
  D --> E[Vendor profile]
  E --> F{Decide}
  F -- Save --> G[Saved list]
  F -- Directions --> H[Maps app]
  F -- Share --> I[WhatsApp etc.]
  H --> J[Eat]
  J --> K[Rate: overall + optional details]
  K --> L[Recalculated rating shown]
  C --> M[Suggest missing stall] --> N[Pending verification]
```

## 11. Feature prioritisation

**Impact × effort** (impact on testing H1–H3; effort for the pilot build):

| | **Low effort** | **High effort** |
|---|---|---|
| **High impact** | Nearby discovery · overall + category ratings · QR-to-rate · "few ratings" honesty · report and hide | Phone-OTP posting · moderation queue · ground-verified listings |
| **Low impact** | Saved list · share · photo upload · recommendations | Ordering, payments, social feed, AI recommendations, multi-city (**Won't**) |

The full MoSCoW table is in the MVP and Pilot Plan.

## 12. Validation strategy (summary)

| Stage | Method | Sample | Pass signal [Hypothesis] |
|---|---|---|---|
| 1 Problem discovery | Behaviour-based interviews | 15–20 eaters + 5 vendors | ≥60% recent uncertain choice; ≥40% raise hygiene unprompted |
| 2 Analysis | Affinity map; frequency × severity | Interview notes | Clear top pain point that alternatives fail on |
| 3 Usability | 7 moderated tasks on the prototype | 10–15 | ≥80% task success; review in < 60 s |
| 4 Demand | Live pilot, event funnel | 100–150 users | See section 15 |
| 5 Decision | GO / ITERATE / NO-GO | — | Pre-registered thresholds |

## 13. MVP definition

**Must:** locality discovery, basic search, vendor profiles, overall + category ratings, written reviews, vendor suggestions (pending → verified), basic moderation, **phone-OTP to post**.
**Should:** saved, photos, rating breakdown, analytics. **Could:** personalisation, rewards, richer maps. **Won't:** ordering, payments, delivery, loyalty, vendor ads, multi-city, AI recommendations, social network.

## 14. Pilot plan (summary)

One Bengaluru locality (chosen by walk-and-count) · 25–30 consented vendors with QR stickers · 100–150 users from the stall QR, college and office groups, and unpaid creators · 3 weeks live · Android APK via EAS internal link, with a web rating fallback · daily manual moderation · exit interviews in week 6.

## 15. Success metrics (KPI scorecard)

| KPI | Target [Hypothesis] | Type |
|---|---|---|
| **North Star: weekly decision-makers** (profile view + save, directions, share, review start or 20 s dwell) | ≥ 40% of weekly actives | North Star |
| % users who submit a review | ≥ 15% | Supply (H3) |
| Genuine reviews per vendor by week 3 | ≥ 3 | Supply |
| Review form completion | ≥ 60% | UX |
| Search → profile conversion | ≥ 50% | Discovery |
| Week-2 retention | ≥ 25% | Habit |
| Report rate | ≤ 3% | Trust guardrail |
| "It helped me choose" | ≥ 60% yes | Value (H2) |

## 16. Risk assessment (top 5; full register in the Risk Register)

| Risk | P | I | Key mitigation |
|---|---|---|---|
| Low contributions (cold start) | H | H | QR-at-stall rating; 1 required field; honest "few ratings"; never fake |
| Thin vendor coverage | H | H | Team-verified listings before launch; one locality |
| Fake reviews | M | H | One per user per vendor; OTP; reports; pattern checks |
| Hygiene read as certification | M | H | "Not verified" on every profile; no badges without evidence |
| Install friction at the cart | M | H | Measure scan → install; web rating fallback |

## 17. Product roadmap

| Phase | Goal | Contents | Gate |
|---|---|---|---|
| 1 Validate (wk 1–6) | Prove problem + loop | Research, usability, single-locality MVP | GO thresholds |
| 2 Improve (mo 2–3) | Trust and retention | QR visit check-in, Kannada/Hindi, open-now, digests, vendor reply | Week-4 retention ≥ 20%, reports ≤ 3% |
| 3 Expand (mo 4+) | Grow carefully | Neighbouring localities, vendor claim, personalisation, then monetisation tests | Unit economics per locality |

## 18. Technical architecture

| Layer | Prototype [Built] | Pilot [Proposal] |
|---|---|---|
| Client | React Native 0.88, Expo SDK 58, TypeScript, React Navigation (tabs + stack) | Same |
| Device | expo-location, expo-image-picker (+ manipulator), expo-haptics, Share, Linking; browser fallbacks (file upload, clipboard share, maps link) | Same + push notifications |
| State and data | AsyncStorage store mirroring the planned tables; ratings computed from reviews; Bayesian rank | Supabase Postgres (`docs/schema.sql`), row-level security, storage for photos |
| Auth | Guest only | Guest browse, phone OTP to post |
| Analytics | Local event log, in-app viewer | `events` table / analytics tool |
| Distribution | Expo Go; web preview (static, Vercel-ready); APK via EAS | EAS internal APK; TestFlight if needed |
| Quality | TypeScript; Playwright suite (56 checks) on the web build | + device testing on Android |

## 19. Known limitations

- No backend or accounts: data lives on one device or browser; one person could reinstall and review again; visits aren't verified, so no review is labelled "verified visit".
- All vendor data and seeded reviews are fictional; the map card is illustrative; directions use demo coordinates.
- Moderation is simulated (no admin queue); English only.
- Automated tests ran on the web build only. GPS, camera, haptics, the native share sheet and maps hand-off still need a test on a physical Android device.
- No research has been conducted; all personas and targets are hypotheses.

## 20. Final recommendation

Run Phase 1. Validate the problem with behaviour-based interviews, fix what usability tests reveal, then pilot in **one** dense Bengaluru locality with verified listings and QR-at-stall rating. Decide GO / ITERATE / NO-GO on pre-set thresholds, with **review contribution (H3)** and **week-2 retention** as the two that can end the idea. Do not build ordering, payments, social features or multi-city until those two are proven.
