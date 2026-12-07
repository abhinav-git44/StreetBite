# StreetBite: MVP and Pilot Plan

**Status:** proposal. Pilot sizes and targets are **planning assumptions**, not market data.

**MVP in one line:** the smallest real product that lets people in one Bengaluru locality find a nearby stall, judge it on taste, hygiene and value, and rate it. It's enough to test whether people use ratings to decide (H2) and contribute them (H3).

---

## 1. MoSCoW prioritisation

The prototype contains more than the MVP needs. Being built is not a reason to ship it.

| Priority | Feature | Why | In prototype |
|---|---|---|---|
| **Must** | Locality-based vendor discovery | The core "what's near me" moment | ✓ |
| **Must** | Basic search (dish, name, locality) | People arrive with a craving | ✓ |
| **Must** | Vendor profiles (dishes, price, landmark, hours) | Where the decision happens | ✓ |
| **Must** | Overall rating + written reviews | Minimum trust signal | ✓ |
| **Must** | Basic category ratings (taste, hygiene, value, portion) | The differentiator being tested | ✓ |
| **Must** | Vendor suggestions → pending → verified | Tests coverage (H4) | ✓ (pending only) |
| **Must** | Basic moderation: report, hide, admin queue | Trust floor for a public pilot | Partial (no admin queue) |
| **Must (pilot add)** | Phone-OTP sign-in to *post* (browsing stays open) | Enforces one review per person | ✗ |
| **Should** | Saved vendors | Intent-to-visit signal; cheap | ✓ |
| **Should** | Food photos | Raise trust; but slow to moderate | ✓ |
| **Should** | Rating breakdown (distribution, per-category bars) | Transparency | ✓ |
| **Should** | Basic analytics (event log → backend) | Needed for the GO/NO-GO call | ✓ local only |
| **Could** | Advanced personalisation | Too little data at 25 vendors | Basic "because you liked…" |
| **Could** | Rewards / badges | Risks rewarding volume over honesty | ✗ |
| **Could** | Social sharing improvements | Share sheet is enough for now | Basic share ✓ |
| **Could** | Advanced map (clusters, live map) | List + directions solve the job | ✗ |
| **Won't** | Online ordering, delivery | Swiggy and Zomato do this; we test the eat-in-person choice | ✗ |
| **Won't** | Payments | Carts run on cash and UPI; nothing to test | ✗ |
| **Won't** | Loyalty subscriptions | Can't tell real retention from paid retention | ✗ |
| **Won't** | Vendor advertising | Undermines rating trust before trust exists | ✗ |
| **Won't** | Multi-city expansion | Density beats reach for a ratings product | ✗ |
| **Won't** | Advanced AI recommendations | No data to learn from; "nearby + top rated" suffices | ✗ |
| **Won't** | Social networking (follows, feeds) | Big build; the hypothesis is about decisions, not community | ✗ |

---

## 2. Pilot design

| Parameter | Plan [assumption] |
|---|---|
| Locality | One Bengaluru locality chosen by a walk-and-count (target ≥ 40 active stalls within 1 km, plus a college or office cluster). Shortlist: a VV Puram–style evening food street, or Koramangala-style student and office density |
| Vendors | 25–30, onboarded in person with consent |
| Users | 100–150 |
| Duration | 3 weeks live (within the 2–4 week envelope), after ~3 weeks of research and build |
| Platform | Android app via an EAS internal install link (no store review delay); TestFlight only if interviews show enough iPhone users; web rating page as the fallback for QR scanners who won't install |

### Timeline

| Week | Activity |
|---|---|
| 1–2 | Interviews + synthesis; locality walk-and-count; prototype fixes from findings |
| 3 | Usability tests; MVP backend (Supabase, OTP, moderation queue); vendor onboarding |
| 4 | Launch: QR stickers live, acquisition push |
| 5–6 | Steady state; weekly metric review; exit interviews in week 6 |
| End of 6 | GO / ITERATE / NO-GO (Validation Strategy, section F) |

### Vendor onboarding

1. The team walks the locality and introduces StreetBite to each vendor in Kannada, Hindi or English.
2. With the vendor's **consent**, we record the name, dishes, prices, hours, a landmark, GPS and a photo. Vendors who decline are not listed. **[Decision]** This avoids surprising them with public ratings.
3. A "Rate us on StreetBite" QR sticker goes on the cart.
4. Every listing is marked "verified by team on <date>". It is re-checked every 2 weeks (carts move).

### Initial user acquisition

| Channel | Why | Expected share [assumption] |
|---|---|---|
| QR at the stall | Person is there and just ate: highest intent to rate | 40% |
| College and office WhatsApp groups, hostel and PG boards | Dense target segment, free | 40% |
| 2–3 local food creators, **unpaid and unscripted** | Credibility with enthusiasts | 20% |

### Review contribution strategy (cold start)

- **Ask at the right moment:** the QR opens straight into the rating form for that stall.
- **Minimum effort:** only the overall star is required; details are optional.
- **Show impact:** the success screen shows the recalculated average ("New average 4.1 from 13 ratings"), and "Be one of the first 3" on new stalls.
- **Honest cold start:** fewer than 3 ratings shows "few ratings" and the vendor stays out of Top rated. Listings stay useful with zero reviews thanks to ground-verified dishes, prices, hours and photos.
- **Never** seed fake reviews, buy reviews, or reward star levels.

### Moderation operations

| Item | Pilot process |
|---|---|
| Automatic checks | Links and phone numbers blocked (built); one review per user per vendor (built); OTP rate limit (pilot) |
| Reports | A reported review is hidden for the reporter (built). 3+ independent reports auto-hide it pending review (pilot) |
| Queue | Daily manual review by the PM (≈15 min/day at pilot scale); decisions logged |
| Vendor disputes | A vendor can flag a review; same queue; no paid removal |
| New vendor suggestions | Pending until a team member confirms on the ground |

### User feedback collection

- In-app "How was StreetBite?" (1 question) after the 2nd session.
- "Did you go?" prompt 24 h after a save.
- 8–10 exit interviews in week 6 (mix of active and churned users).
- Weekly vendor check-in: "Have customers mentioned StreetBite?"

---

## 3. Success metrics (pilot scorecard)

All targets are **[Hypothesis]** for ~150 users over 3 weeks.

| Metric | Definition | Target | If missed, we… |
|---|---|---|---|
| Active users | ≥1 session in the week | 100+ in week 4 | < 50: look at acquisition and the install funnel |
| North Star: weekly decision-makers | Users with a profile view + save, directions or 20 s dwell in the week | ≥ 40% of weekly actives | Check discovery and profile content |
| Search → profile conversion | Searches followed by a profile view | ≥ 50% | Fix relevance or coverage gaps |
| Reviews submitted | Published genuine reviews | ≥ 90 (≈ 3 per vendor) | < 3/vendor: cold start unsolved; test QR-only flow |
| % users who review | Users with ≥1 review ÷ actives | ≥ 15% | Core H3 test |
| Review form completion | `review_submitted` ÷ `review_started` | ≥ 60% | Simplify the form |
| Repeat activity | Active in ≥2 separate weeks | ≥ 25% | < 10%: novelty, not habit |
| Review quality | % with a category rating or 20+ chars; % reported | ≥ 60%; ≤ 3% | Raise moderation before expanding |
| Install conversion | QR scan → installed | ≥ 30% | Switch QR to the web rating page |
| Satisfaction | "It helped me choose" yes/no | ≥ 60% yes | Compare stated vs actual behaviour |

**How results drive the next decision:** see the GO / ITERATE / NO-GO table in the Validation Strategy. A single missed metric doesn't kill the idea; a missed **H3 (reviews)** or **retention** metric after one iteration does.
