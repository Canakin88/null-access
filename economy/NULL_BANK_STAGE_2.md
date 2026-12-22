# Build 0.7 — Stage 2: NULL//BANK reference implementation

**Status:** Approved Stage 1 economy unchanged. Fixed-term lending and credit engine implemented as a standalone simulation, not yet integrated into the live game or Firebase. No real money is involved.

## Approved selections
- Unlock after Quest 2.
- One active fixed-term loan with weekly installments.
- Rate depends on dynamic credit score, locked when the loan is accepted.
- Full or partial early repayment without penalty.
- Detective hiring requires all 20 quests, at least $40,000 cash, zero debt and zero arrears.

## Proposed numerical assumptions for review
Starting credit score 600 (range 300–850). On-time operating bills before bank unlock count toward the score; after Quest 2, the usual starting score is 608, provided the first bill was paid.

| Credit tier | Score | Weekly locked rate | Tier principal cap |
|---|---:|---:|---:|
| Excellent | 750–850 | 1.25% | $8,000 |
| Good | 670–749 | 2.00% | $6,000 |
| Fair | 580–669 | 3.00% | $3,500 |
| Watch | 500–579 | 4.00% | $1,500 |
| Restricted | 300–499 | Not eligible | $0 |

Loan amount $500 minimum, $100 increments. Actual initial credit limit is the lower of the tier cap and 75% of cumulative *gross core quest income*, rounded down to the nearest $100. Bonus earnings, loans and incidental contracts do not enlarge this cap. E.g. with $1,800 quest earnings after Q2, the fair-score cap is $1,300; after Q3 with $3,000 earned it is $2,200. New loan is denied if a loan already exists, overdue obligations exist, the campaign is complete/won, the amount or term is invalid, or the prior loan closed on the same virtual day. Do not treat borrowing as revenue, reward, credit score improvement or progress toward the detective.

Term choices: 2, 4 and 6 virtual weeks (14/28/42 virtual days). Equal principal amortization, with interest on the declining balance. This is a fixed-term, fixed-rate, declining total repayment schedule, not an equal total-payment annuity. First payment exactly seven virtual days after disbursement, independent of the operating-bill calendar. Principal is split in whole cents, with the final payment settling any rounding difference. No origination or prepayment fee.

Interest accrues simply each virtual day: outstanding principal cents × locked weekly basis points ÷ 70,000. Accumulate the fractional-cent numerator until a scheduled due date or prepayment, then round to the nearest cent. No interest on interest. Full or partial prepayment pays accrued interest first; unchanged principal installments shorten the remaining term. Same-day full payoff is interest-free and does not improve the score or permit another loan that day. If overdue principal is repaid between installments, settle elapsed-day interest as well. After maturity, any unpaid principal continues to accrue simple interest at the locked rate; late interest and principal separately due, never capitalized. No arbitrary late fees at this stage.

### Quote example — Fair credit, $1,000 / 4 weeks
Borrow after Q2, game day 8. The initial credit limit is $1,300.

| Due day | Principal | Interest | Total installment | Remaining principal |
|---:|---:|---:|---:|---:|
| 15 | 250.00 | 30.00 | 280.00 | 750.00 |
| 22 | 250.00 | 22.50 | 272.50 | 500.00 |
| 29 | 250.00 | 15.00 | 265.00 | 250.00 |
| 36 | 250.00 | 7.50 | 257.50 | 0.00 |
| Total | 1,000.00 | 75.00 | 1,075.00 | |

For the same amount at Fair credit, 2/4/6 weeks cost $45/$75/$105 in scheduled interest. A full payoff after 3 elapsed virtual days costs $12.86 interest, no penalty. Never automatically originate a loan based on a hint or an inaccessible tool: the actual UI will require a clear quote and player confirmation.

## Credit score behavior (proposed numerical weights)
| Event | Score change |
|---|---:|
| Operating bill paid on time | +8 |
| Scheduled loan installment paid in full on time | +12 |
| Operating bill overdue at its due-day close | −30 |
| Scheduled loan installment overdue at its due-day close | −45 |
| All pre-existing arrears cured | +5 |
| Taking a loan, prepayment, repeated opening/login, coding/hint attempts | 0 |

Clamp 300–850. Each scheduled event counts at most once per calendar event and cure only after a genuine prior arrears episode. A loan's rate does not change upon later credit score changes. In a no-loan 70-day campaign with all bills on time, score goes 600→680; one 4-week loan fully repaid on time adds 48 points. This is fictional game telemetry, entirely separate from real credit or lending systems.

## Calendar / payment order / distress interfaces
No wallet below zero. At each virtual day, accrue elapsed-day interest; if a quest settles that day, credit gross reward, deduct all mission/rental fees from the settlement, credit earned bonus/contract, and apply existing arrears. At the weekly operating boundary, post the operating and upkeep bill; separately, if the loan installment is due, make interest and scheduled principal payable. Apply any available cash to operating arrears, then loan interest, then due principal. Remaining unpaid obligations are explicit arrears. Check payment outcomes and update scores once per event. New income automatically clears existing arrears; do not generate recurring cash by flipping loans. Optional upgrade purchases blocked while overdue; simulated rentals and core/bonus quests stay available. No game-over or bankruptcy implemented yet.

The prototype aggregates operating/upkeep payables, with cash movement ledger and operating-charge total. Production integration will preserve individual invoice categories and unique event IDs. All math uses integer cents; for UI, display dollars to two decimals. Ledger separates loan proceeds, loan principal payments, interest payments, quest income, operating payments, mission expenses, rentals, upgrades and detective fee. Cash flow and outstanding principal must reconcile to the cent. Final detective hiring is atomic and single-use; only after Q20, with cash ≥ $40,000 and all loan and operating obligations zero. A loan does not qualify as earned wealth.

## UI specification for the integration stage
The NULL//OS bank application should include:
- Balance, available credit, score, tier, active principal, accrued interest, overdue balance and next dates.
- Select amount and term, display full weekly installment schedule, rate, total interest and cash forecast, confirm loan; deny with specific reason.
- Full/partial early repayment quote with accrued interest and resulting balance. Show benefits of reduced interest and warn against draining cash below the next expense forecast.
- Payment ledger with separate principal/interest; score event history; overdue banner and available recovery paths.
- Detective fund: cash minus outstanding debt and arrears; display explicit requirement of zero debt and zero arrears; final action disabled until all criteria.
- Mobile readable inputs and repayment rows; return to game / desktop. No real-world time, payment, financial data, or monetary rewards.

## Simulation evidence
Run `node economy/bank-tests.cjs` then `node economy/bank-simulation.cjs`. No dependencies, network, player data or Firebase. The source imports the approved Stage 1 assumptions. Results and test output in `bank-results.txt`.

### Deterministic scenarios, normal market unless stressed
Net buffer is cash minus $40,000 minus unpaid principal/interest and operating arrears at Quest 20 (before spending on the detective). A positive buffer is not by itself sufficient to hire; the zero-debt and actual cash conditions must also hold. All loans were paid off in the listed scenarios, including stressed cases, but stressed cash can still fall short. Model permits a player to rent when an intended purchase cannot be afforded, unlike the signed-cash funding-gap diagnostic in Stage 1.

| Strategy | Loans drawn | Interest paid | Cash before fee | Net buffer | Final score | Can hire |
|---|---:|---:|---:|---:|---:|---|
| Standard planned buys, no bonuses | 0 | 0 | 44,755 | 4,755 | 680 | Yes |
| Standard all rental | 0 | 0 | 43,700 | 3,700 | 680 | Yes |
| Standard half bonuses + optional contracts | 0 | 0 | 47,655 | 7,655 | 680 | Yes |
| Standard Q2 draw $1,000 / 4 weeks | 1,000 | 75 | 44,680 | 4,680 | 728 | Yes |
| Same draw, repay after Q3 | 1,000 | 12.86 | 44,742.14 | 4,742.14 | 680 | Yes |
| Expert rent when purchase unavailable | 0 | 0 | 40,031 | 31 | 680 | Yes |
| Expert finance equipment shortfall | 500 | 37.50 | 40,193.50 | 193.50 | 728 | Yes |
| Expert with half bonus + contracts | 0 | 0 | 43,131 | 3,131 | 680 | Yes |
| Stress: early purchases, +21 days, shortage | 700 | 53.59 | 39,340.41 | −659.59 | 700 | No |
| Same stress with half bonuses + contracts | 500 | 37.50 | 42,256.50 | 2,256.50 | 752 | Yes |

Stress scenario recorded one missed installment, peak $126.75 cash-payment arrears, minimum wallet exactly $0 and three rental fallbacks. It finishes debt-free but still needs $659.59 to hire. The apparent difference from the earlier $8,025 unfunded Stage 1 gap is explained by blocking purchases that cannot be financed and falling back to rental, not by extinguishing unpaid debt.

### Market sensitivity: six 1,000-seed scenario runs
| Fixed strategy | Hire criteria met | Loan used | Missed ≥1 installment | Median buffer |
|---|---:|---:|---:|---:|
| Standard planned buy | 1000/1000 | 0 | 0 | 4,619.00 |
| Standard all rental | 1000/1000 | 0 | 0 | 3,564.00 |
| Expert rent fallback | 349/1000 | 0 | 0 | −183.00 |
| Expert finance purchase gap (4 weeks) | 485/1000 | 1000 | 121 | −14.50 |
| Expert bonus-assisted | 1000/1000 | 0 | 0 | 2,936.00 |
| Expert borrow with $300 reserve, prepay when cash permits | 372/1000 | 1000 | 0 | −164.86 |

Borrowing is helpful for bridge liquidity, not a way to fund the ending or improve profits by itself. In Expert mode, taking bonus jobs is more robust than indiscriminately borrowing. The simulation's purchase-gap borrower is a fixed heuristic that may incur arrears; it is not automatically recommended by the future UI. Final debt payoff is assumed if affordable. No emergency income, payment holidays, policy changes, restructuring, bankruptcy, or time-saving equipment benefits assumed. Outcomes are modeled fixed policies, not empirical game success rates.

## Technical checks and scope
29 focused tests pass, including 3,000 seeded comparisons. Separate six-strategy sensitivity experiment is 6,000 runs (some overlapping scenario/seed combinations). Tests validate quote math, input rejection, score tiers, one-loan rule, exact due dates, full/partial early payoff, pay-order and arrears, maturity interest, nonnegative cash, no double purchases, score caps, synthetic JSON state recovery, detective gate, Stage 1 comparisons. A between-installment late payoff edge case was found and fixed; regression test covers accrued interest when curing final principal.

No actual UI, browser, cloud, mobile, live Firestore or full-game playthrough has been performed for 0.7. The simulation module is a reference implementation with trusted fixture calls; live engine must make transitions atomic/idempotent across retries and validate loaded state. Do not expose unrestricted credit/score helper calls as player actions. Use versioned 0.7 local/cloud slots and explicit one-time migration, keep 0.6.1 unchanged and avoid retroactive charges. Preserve all account privacy/verification rules; review new Firestore path and matching rules before deploying. Real-time absence never accumulates interest or bills.

## Next: Stage 3 — distress and bankruptcy
Agree trigger and recovery design. Add explicit warnings, a restricted-spending distress state, capped recovery income/side contracts with costs and virtual time, a one-time bounded restructuring offer or recovery checkpoint, and a bankruptcy state that never destroys an account or deletes a save without consent. Design a route for otherwise solvent players finishing without enough cash (e.g. limited supplementary investigations) and prevent unlimited grinding. Simulate affordability before game integration.
