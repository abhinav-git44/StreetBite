# StreetBite: Product Analytics

## Prototype vs production: read this first

| | Prototype (today) | Production / pilot (planned) |
|---|---|---|
| Where events go | An array in the device's local storage (`src/lib/store.ts → track()`), capped at 500 events | Supabase `events` table (`docs/schema.sql`) or a product-analytics tool |
| Who is counted | Only the person using that device | All users, with an anonymous ID; user ID after OTP sign-in |
| Where to see it | In-app: **Profile → Pilot analytics** (live counts, two funnel ratios, latest 30 events) | Dashboard with weekly cohorts |
| What it proves | That the tracking plan is implemented and the events fire at the right moments | Actual user behaviour |

**No production tracking exists.** The prototype's numbers describe one tester's clicks and must never be presented as user data.

---

## Event taxonomy (as implemented)

Every event has `name`, `at` (ISO timestamp) and optional `props`. This list was checked against the code (`grep "track("`).

| Event | Trigger (exact) | Props | Purpose | Product question it answers |
|---|---|---|---|---|
| `app_opened` | "Get started" on first run; every later launch after onboarding | `first` | Session start; denominator | How many sessions? Do people come back (week-2 retention)? |
| `location_selected` | Finishing onboarding, or changing area on Home | `localityId`, `method` (gps/manual) | Activation | Do people allow GPS? Which localities matter? |
| `search_performed` | Search text stays unchanged for 0.8 s (debounced) | `q` (first 40 chars) | Intent-driven discovery | What do people look for, and what do we lack (zero-result queries)? |
| `filter_applied` | A filter sheet is applied, a category chip is used in Search, or a Home category is tapped | `count` or `category`, `from` | Comparison behaviour | Which attributes matter when choosing (price, rating, distance)? |
| `vendor_profile_viewed` | Vendor screen opens | `vendorId` | Discovery reached a decision page | Does discovery lead to evaluation? Which vendors draw interest? |
| `vendor_saved` / `vendor_unsaved` | Bookmark toggled on any card or profile | `vendorId` | Intent to visit later | Do people plan visits? Is the saved list used? |
| `maps_opened` | "Directions" tapped on a vendor | `vendorId` | Strongest in-app "going there" signal | Did the profile lead to a decision to go? |
| `vendor_shared` | "Share" tapped on a vendor | `vendorId` | Word-of-mouth | Do recommendations travel (e.g. to WhatsApp)? |
| `review_started` | Review form opens | `vendorId`, `editing` | Willingness to contribute | How many who consider rating actually start? |
| `review_submitted` | Review successfully saved (not on validation or network failure) | `vendorId`, `overall`, `dims` (count), `hasText`, `hasPhoto`, `edit` | Supply side of the loop | What % of users rate? How rich are reviews? Form completion rate? |
| `review_deleted` | User deletes their own review | `vendorId` | Regret / correction | Are people unhappy with what they posted? |
| `review_reported` | A report is submitted | `reviewId`, `reason` | Trust health | How much content is problematic, and why? |
| `vendor_suggested` | Suggestion successfully submitted | `category`, `localityId`, `hasPhoto` | Coverage growth | Will users grow coverage? Where are the gaps? |

### Derived funnels

```
app_opened → location_selected → (search_performed | rail tap) → vendor_profile_viewed
           → vendor_saved | maps_opened | vendor_shared          (decision)
           → review_started → review_submitted                   (contribution)
```

Shown in the prototype: **profile → review started %** and **review form completion %**.

---

## North Star Metric

> **Weekly decision-makers:** weekly users who discover a vendor and show meaningful engagement with its profile.

**Meaningful engagement (exact definition)** = in the same session as a `vendor_profile_viewed`, at least one of:

1. `vendor_saved`
2. `maps_opened`
3. `vendor_shared`
4. `review_started`
5. ≥ 20 s on the profile *(needs a `vendor_profile_left` event with dwell time, to add for the pilot)*

**Why this metric:** it counts the moment StreetBite exists for, a person using ratings to decide where to eat. It rises only if both sides work: discovery brings people to good profiles, and profiles are rich enough (thanks to contributions) to act on. Raw installs or page views would not show that.

**Guardrail metrics:** reviews per vendor (supply health), report rate ≤ 3% (trust), week-2 retention (habit).

---

## Gaps to close before the pilot

| Gap | Why it matters | Fix |
|---|---|---|
| No dwell time on profiles | Part of the North Star definition | Add `vendor_profile_left` with `ms` |
| No home-rail attribution | Can't tell which rails drive discovery | Add `source` prop to `vendor_profile_viewed` |
| No anonymous user ID | Can't compute retention across devices or sessions | Generate one on first launch |
| No QR attribution | Install funnel can't be measured | `campaign=qr&vendor=…` deep link → `app_opened.source` |
| Local only | No cross-user data | Batch-send to the Supabase `events` table |
