# StreetBite: Product Risk Register

Probability and impact are **judgement calls before any research** (H = high, M = medium, L = low). Review them after Stage 1 interviews and weekly during the pilot.

The two risks most likely to end the product are **cold start (R2, R3)** and **trust (R1, R10)**. Everything else mainly makes those two worse.

| # | Risk | Description | Prob. | Impact | Mitigation (✓ = built in prototype) | Owner |
|---|---|---|---|---|---|---|
| R1 | **Fake reviews** | Vendors boosting themselves, rivals attacking, or bulk spam | M | H | One review per user per vendor ✓; links and phone numbers blocked ✓; report → hide ✓; pilot: phone-OTP to post, rate limits, auto-hide at 3+ independent reports, pattern checks (same device, bursts); never label a review "verified visit" without proof | PM + moderation |
| R2 | **Low review contributions (cold start)** | Too few people rate, so profiles stay thin and nobody trusts them | H | H | Rating opens straight from the stall QR; only the overall star required ✓; impact shown after submit ✓; "New and waiting for ratings" rail ✓; honest "few ratings" label ✓; **never seed fake ratings** | PM + growth |
| R3 | **Insufficient initial vendor coverage** | The pilot area has too few listed stalls to be useful | H | H | Team onboards 25–30 vendors in person before launch; one dense locality only; user suggestions ✓ | Ops |
| R4 | **Duplicate vendor listings** | Same cart added twice under different names | M | M | Name-similarity + locality warning at suggestion ✓; suggestions stay pending until verified ✓; manual merge in the queue | Ops |
| R5 | **Incorrect vendor locations** | Carts with no fixed address; GPS pin or landmark wrong | H | M | GPS captured at onboarding; landmark text alongside the pin ✓; "Still here?" prompt in reviews (pilot); users can report wrong info | Ops |
| R6 | **Outdated vendor information** | Prices, hours or dishes change; cart moves or closes | H | M | Prices labelled "approximate, reported by users" ✓; unknown hours shown as unknown ✓; re-verification walk every 2 weeks; "last verified" date; flag listings with no activity for 30 days | Ops |
| R7 | **Poor user retention** | People try it once and return to old habits | M | H | Saved list ✓; nearby-first home ✓; "because you liked…" ✓; pilot: weekly "new stalls near you" digest; measure week-2 retention from week 1 | PM |
| R8 | **Inappropriate review content** | Abuse, personal data, off-topic posts | M | M | Text filters ✓; report with reasons ✓; daily manual queue; published content guidelines | Moderation |
| R9 | **Location permission denied** | User refuses GPS, so distances are wrong or onboarding stalls | H | L | Manual locality picker as a full path ✓; reason shown ("Only used to sort stalls by distance") ✓; app never blocks on permission ✓ | Design |
| R10 | **Trust and hygiene misinformation** | Users read hygiene stars as an official certification, or one bad review stigmatises a clean vendor | M | H | Every profile says "Hygiene is customer opinion, not an inspection… Food safety status: Not verified" ✓; no certification badges without verified evidence ✓; hygiene shown with rating count ✓; vendor right of reply (phase 2) | PM + legal review |
| R11 | Vendor backlash | Vendors object to being rated publicly | M | M | Consent before listing; constructive categories; reply feature in phase 2 | Ops |
| R12 | App install friction | QR scanners won't install an app at the cart | M | H | Measure scan → install; fall back to a web rating page from the same codebase | PM + eng |

## Cold-start playbook (R2 + R3)

1. **Supply before demand:** list 25–30 verified stalls *before* any user marketing. A listing with dishes, prices, hours and a photo helps even with zero reviews.
2. **Concentrate:** one locality. Three reviews on each of 25 stalls beats one review on each of 300.
3. **Capture at the moment:** the QR at the cart opens straight into rating that stall.
4. **Be honest about thin data:** "few ratings" label; Top rated requires 3+; Bayesian ranking (prior 3.6, weight 4) stops a single 5★ review from topping the list.
5. **Never manufacture ratings:** no seeding, no paid reviews, no star-dependent rewards. The prototype's 142 demo reviews exist only for demonstration and are labelled "Demo".

## Trust playbook (R1 + R10)

- Separate **opinion** (stars, hygiene impressions) from **fact** (team-verified listing details) from **certification** (only if officially evidenced, never inferred).
- Show the **count** next to every average.
- Make moderation status visible ("Published · not yet moderated").
- Keep reporting one tap away on every review.
