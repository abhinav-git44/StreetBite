# StreetBite: Product Validation Strategy

**Status:** proposed plan. **No interviews, usability tests or pilots have been run yet.** Every number below is a target or an assumption to test, not a finding.

Legend: **[Hypothesis]** belief to test · **[Proposal]** planned activity · **[Decision]** chosen approach.

---

## A. Problem hypothesis

> **[Hypothesis]** People want to discover good local street food, but lack reliable and easily accessible information to make confident decisions about which vendors to visit.

### Why this is a hypothesis, not a fact

| Assumption inside the statement | Why it might be false | How we test it |
|---|---|---|
| People often face an *uncertain* choice of stall | Many people go only to stalls they already know and never feel uncertain | Stage 1: how often did they last try a new stall, and how did they choose? |
| The current information is *unreliable or hard to access* | Google Maps, friends and Instagram may already be "good enough" | Stage 1: current alternatives and how often they fail |
| Better information would *change behaviour* | People may trust a friend over strangers whatever ratings say | Stage 3–4: do ratings change which stall people pick or save? |
| Enough people will *contribute* ratings | Rating a ₹40 snack may feel pointless | Stage 4: share of active users who rate unprompted |
| Hygiene is a key concern | It may matter less to regular street-food eaters than to newcomers | Stage 1: is cleanliness raised *unprompted*? |

We break the hypothesis into four sub-hypotheses, each tested separately:

| ID | Sub-hypothesis | Riskiest because… | Tested in |
|---|---|---|---|
| H1 Problem | Choosing an unfamiliar stall is a frequent, felt problem | If it's rare or mild, nothing else matters | Stages 1–2 |
| H2 Value | Structured ratings (especially hygiene) change where people go | People may trust friends over strangers | Stages 3–4 |
| H3 Supply | ≥15% of active users rate a stall without being paid | Ratings products die from cold start | Stage 4 |
| H4 Coverage | One locality's stalls can be listed and kept current at reasonable cost | Carts move, close and rename often | Stage 4 + pilot ops |

---

## B. User research plan

**[Proposal]** 15–20 semi-structured interviews (30–40 min) plus 5 short vendor conversations.

| Segment | Target n | Why this segment | Where to recruit (Bengaluru) |
|---|---|---|---|
| Students | 5 | High frequency, price-sensitive, likely early contributors | College gates, hostel/PG groups |
| Working professionals | 5 | Eat out near offices on weekdays | Co-working spaces, office-area food streets |
| Street-food enthusiasts | 4 | Likely power contributors | Local food communities and pages |
| New residents / travellers | 4 | Strongest "unfamiliar area" need | Newcomer groups, PG and co-living spaces |
| Vendors (separate guide) | 5 | Willingness to be listed; fear of bad reviews | In person in the pilot locality |

### Interview questions (eaters)

These ask about **past behaviour**, never "would you use…".

1. Tell me about the last time you ate street food. Where was it, and how did you end up at that stall?
2. In a typical week, how often do you eat street food? Where do you usually go?
3. Think of the last time you tried a stall for the first time. What made you choose it?
4. Have you ever walked away from a stall without eating? What happened?
5. Tell me about a bad street-food experience. What went wrong? What did you do afterwards?
6. When you're in an area you don't know, how do you find somewhere to eat?
7. Which apps, accounts or people have you used to find food in the last month? What did each do well or badly?
8. Before you trust a new stall, what do you look at or notice?
9. When did you last tell someone about a stall, good or bad? How did you tell them?
10. Have you ever written a review or rating anywhere? What made you do it, or what stopped you?
11. How do you decide whether a stall's price is fair?
12. Is there anything about choosing street food you wish were easier? *(asked last, open)*

**Avoid:** "Would you use an app that rates street food?" and "Is hygiene important to you?" Both are leading questions that get polite yeses.

**Vendor guide (short):** how customers find them today; any experience with being listed online; how they'd feel about public ratings; what would make a listing useful to them; consent to be listed in a pilot.

---

## C. Research methodology

| Step | What we do | Output |
|---|---|---|
| Recruitment | Screener: age 18+, ate street food in the last 2 weeks, lives or works in the pilot area. Balance across segments. Small thank-you (e.g. a ₹100 food voucher) for any interview, not tied to answers | Participant list (anonymised IDs) |
| Interviews | One interviewer + one note-taker; recorded only with consent; ask for specific recent stories ("last time…") | Raw notes per participant |
| Documentation | Each session → atomic observations (one fact or quote per line, tagged with participant ID and segment) in a shared sheet | Observation log |
| Pain-point analysis | Affinity mapping into themes. Score each pain point on **frequency** (weekly / monthly / rarely) and **severity** (1 annoyance · 2 wasted money or time · 3 health worry) | Pain-point matrix |
| Current alternatives | Tally what people actually used (friends, Maps, Instagram, walk-by judgement) and where it failed | Alternatives table |
| Opportunity identification | Pain points scoring high on frequency × severity, that current alternatives fail on, become opportunity statements ("How might we…") | Ranked opportunities |
| Contribution signal | Count participants who *actually* rated or recommended food in the last 3 months (Q9–Q10) | % past contributors |

**Proceed to usability testing if [Hypothesis]:** ≥60% of eaters describe a recent uncertain first-time choice; ≥40% raise cleanliness *unprompted*; ≥30% have rated or recommended food somewhere in the last 3 months.

---

## D. Prototype usability testing

**[Proposal]** 10–15 moderated, think-aloud sessions (~20 min) on the participant's own phone, using the StreetBite prototype (Expo Go or the web preview).

| # | Task (said to the participant) | Success criterion |
|---|---|---|
| 1 | "You're in Koramangala. Set up the app for that area." | Reaches Home with the right locality, no help |
| 2 | "Find a stall near you that you might try tonight." | Opens a nearby vendor profile in < 60 s |
| 3 | "You're craving momos. Find a good place." | Uses search or a category chip, opens a momo vendor |
| 4 | "Pick between these two stalls and tell me why." | States a choice and a reason that uses the ratings data |
| 5 | "What does this vendor's rating tell you?" | Correctly explains the score, the count, the hygiene label and "few ratings" |
| 6 | "You just ate here. Leave a rating." | Submits without help; notices the updated average |
| 7 | "Save this stall for later and find it again." | Reaches it from Saved |

| Measure | How we capture it |
|---|---|
| Task completion | Completed without help / with help / failed |
| Time to completion | Seconds from instruction to success |
| Navigation errors | Wrong taps, backtracking |
| User confusion | Hesitation > 5 s, "where is…", misreading a label |
| Task success | Binary per task + overall success rate |
| Qualitative feedback | Think-aloud notes; one closing question: "What would stop you using this?" |
| Confidence | "How sure are you about your choice?" (1–5) after task 4 |

**Pass [Hypothesis]:** ≥80% complete each task; median time to submit a review < 60 s; ≥70% interpret the hygiene label correctly (opinion, not certification).

---

## E. Demand validation

Usability shows people *can* use it. Demand validation shows they *do*, during the pilot (see the MVP and Pilot Plan).

| Signal | Metric (event-based) | What it tells us | Target [Hypothesis] |
|---|---|---|---|
| Discovery engagement | Sessions with ≥1 `search_performed` or rail tap ÷ sessions | Is discovery useful? | ≥ 50% |
| Vendor profile engagement | `vendor_profile_viewed` per active user per week; % followed by save / directions / 20 s dwell | Do profiles help decide? | ≥ 4 views; ≥ 30% meaningful |
| Review contribution | Users with ≥1 `review_submitted` ÷ active users; `review_submitted` ÷ `review_started` | H3: supply | ≥ 15%; ≥ 60% completion |
| Repeat usage | Users active in ≥2 separate weeks ÷ users | Habit or novelty? | ≥ 25% |
| Saved vendor usage | Users who save ≥1 vendor, and later re-open a saved vendor | Intent to visit | ≥ 30% save; ≥ 40% re-open |
| Behaviour change | "Did you go?" survey 24 h after a save | H2: changed where they ate | ≥ 50% "yes" |
| Install friction (app) | QR scan → install link → installed → first rating | Is the app install a barrier? | ≥ 30% scan → install |

---

## F. Decision framework

All thresholds are **experimental targets** set before the data, to avoid moving the goalposts. They are not industry benchmarks.

| Outcome | Evidence required | Next step |
|---|---|---|
| **GO** | H1 confirmed in interviews **and** in the pilot: week-2 retention ≥ 25%, ≥ 15% of active users submit a review, ≥ 3 genuine reviews per listed vendor by week 3, ≥ 60% say it helped them choose | Expand to 2–3 neighbouring localities; add accounts, moderation tooling, vendor claim |
| **ITERATE** | Users see value (profile views, saves, survey) **but** reviews < 15%, usability task success < 80%, or trust issues recur (reports > 3%, confusion about hygiene) | Fix the biggest friction (e.g. QR-at-stall rating, fewer fields, Kannada UI, web rating fallback) and re-run a 2-week cycle |
| **NO-GO** | Interviews show the problem is rare or mild, **or** after one iteration week-2 retention < 10% and reviews < 5% | Stop, or pivot (e.g. curated street-food guide, vendor-side tools) |

**Decision owner:** PM, with the research note-taker as a second reader of all evidence. Disconfirming evidence is logged as prominently as confirming evidence.
