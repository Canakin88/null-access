# NULL//ACCESS 0.7 — Stage 3: financial distress and bankruptcy

**Status:** standalone executable reference mechanics, not yet integrated into the playable HTML, UI, Firebase or mobile build. All Stage 1 and 2 files remain unchanged. The live 0.6.1 game is not deployed or modified.

## Approved design and new tuning decisions

- Three consecutive unpaid weekly closing balances trigger bankruptcy.
- Emergency contracts and one-time loan restructuring are available when eligible.
- Bankruptcy requires a chapter checkpoint restart, rather than deleting the campaign or account.
- After Quest 20, at most three additional recovery contracts can address a genuine funding shortfall.
- All existing 20 main quests, bonus rewards, original side contracts, weekly charges, market, upgrades/rentals, and detective hiring criteria remain unchanged. The added contract rewards are a distinct limited emergency category, not a change to the original $5,000 bonus budget.
- New numerical values below (three contracts in each category, fees, virtual time, six-week restructuring, score penalty) are proposed balance assumptions for approval.

## Distress rules

| State | Condition | Player action / feedback |
|---|---|---|
| Current | No overdue obligations | Normal gameplay |
| Warning | Overdue obligation before first unpaid weekly close | Show overdue amount and next close |
| Distress | First unpaid weekly close | Warn that two more consecutive closing deficits trigger bankruptcy; recovery options |
| Critical | Second unpaid weekly close | Prominent final warning, show days to next close and recovery preview |
| Bankrupt | Third unpaid weekly close | Freeze financial and mission progression, present confirmed checkpoint retry |

Only virtual justified time advances the calendar; idle real time, reload, wrong attempts, hints, Academy and editing never incur bills or bankruptcy. A day closes after crediting completed mission/contract net income, settling prior obligations, posting scheduled bills and installments, then collecting available cash (operating costs, interest, principal in that priority). Any remaining operating arrears, billed loan interest or due principal qualifies. The outstanding but not-yet-due loan balance itself does not. Count once on game days 7,14,21,…, regardless of how many bills were missed. Full cure resets the streak immediately; partial payments do not. If genuinely old arrears are cleared before new same-day weekly costs are posted and new arrears remain, that weekly close starts a new streak of one. No new credit or purchases with arrears; rental continues from net mission settlement. The game freezes on bankruptcy even if a mission spans the third close; a reward due on that date settles first and may prevent bankruptcy. Nothing is charged twice by reload. Preview a mission/contract's projected settlement and warn if bankruptcy would occur before payout. No debt is written off automatically.

## Emergency and final recovery contracts

These are original fictional lab tasks; the mechanics model a successful action, not the actual coding validator. Stage 4 will author isolated datasets, mission briefings, hints, Python/SQL and terminal exercises, and acceptance tests. No external targets, player account information or real financial transactions.

| ID | Name | Unlock | Gross | Fee | Net | Days |
|---|---|---|---:|---:|---:|---:|
| E1 | Restore a damaged lab log | Start | 700 | 100 | 600 | 1 |
| E2 | Reconcile incident records with SQL | After Q4 | 1,000 | 150 | 850 | 2 |
| E3 | Repair the monitoring script | After Q8 | 1,500 | 200 | 1,300 | 2 |
| P1 | Audit archive integrity | After Q20 | 1,500 | 200 | 1,300 | 2 |
| P2 | Analyze synthetic transaction records | After Q20 | 2,000 | 300 | 1,700 | 3 |
| P3 | Build an evidence validation script | After Q20 | 2,500 | 400 | 2,100 | 3 |

Each is a one-time completed action per surviving campaign timeline. Emergency contracts open only during active arrears and before Q20, capped at $2,750 net before extra weekly operating/interest costs (five additional virtual days). Final contracts open only after Q20 when cash minus total outstanding debt and operating arrears is below $40,000; they cannot be farmed when paying existing debt would leave enough to hire. Cap $5,100 net before extra bills/interest (eight additional virtual days). All costs come out of the reward once, then cash automatically services overdue liabilities. Stop offering supplementary contracts as soon as the detective is financially affordable. Original unclaimed optional objectives remain revisitable according to the existing game behavior; future UI must preserve their own separate IDs and earned flags. In this reference campaign simulator original bonuses are modeled at quest settlement, as in Stage 2.

## One-time restructuring

Available if a loan has **overdue principal**, one time in the surviving campaign timeline. No fresh cash, no forgiven principal or interest, no capitalization or arbitrary fee. Preserve loan identity, original amount, principal repaid, interest paid, locked rate and accrued interest. Reschedule all remaining principal across six weekly installments from acceptance (first due seven days later), using equal principal and last-installment cent rounding; prior billed interest and operating arrears remain immediately due. Accrued but not-billed interest remains accrued. The existing interest rate remains locked, and longer repayment can increase total interest. Score penalty −15, no +5 cure bonus for paperwork alone. All arrears must actually be gone (or principal-only arrears validly rescheduled) for the streak to reset. Stage 2 rules apply to other payments, prepayment, and credit availability. The quote is read-only and discloses remaining principal, old due amount, retained arrears, rate, next date and estimated first principal installment. Stage 4 should display the full projected weekly payment schedule, accumulated interest and total cost before accepting.

## Checkpoints and save continuity

In the simulator a full financial snapshot is saved at new campaign, Q4, Q8, Q12, and Q16 **only at current/solvent chapter entries** (an active up-to-date loan is allowed). If a chapter boundary is unsafe, the last solvent entry remains the default. Checkpoints include virtual day/market seed and mode, credit score/events, cash, inventory, loan accrual and payment schedule, original quest/bonus history through the snapshot ledger, all recovery usage IDs, one-time restructuring flag, and distress state. The earlier saved chapter can be selected if latest is not viable; bankruptcy always requires confirmation and explains which quests/rewards/expenses will rewind. A final shortage can also trigger a confirmed checkpoint retry if chosen; no infinite recovery income after the three contracts. A winning state is locked. Restoring replaces the whole timeline; no rewards or purchases carried from the abandoned attempt. One-time actions used before a chosen checkpoint remain used; actions after it rewind along with every associated dollar, cost, and day. Keep a separate attempt summary for final performance report, never a financial reward source. Reload cannot reroll prices, reset a streak, or duplicate rewards. Checkpoint validation checks same seed and ledger/event prefixes. The model accepts trusted synthetic inputs and detects selected invalid/corrupt states; this is not an anti-cheat or hostile save security boundary.

Production integration should also snapshot all campaign flags, evidence, original bonus progress, Python/SQL file versions, cinematic state and quest/contract availability at each chapter checkpoint. Profile, account identity and preferences must survive retries; preserve the abandoned progress as an optional diagnostic/backup, do not delete existing 0.6.1 save slots. Use separate versioned 0.7 local and cloud data with migration once, no retroactive interest/costs, conflict handling and reviewed Firestore rules. Live player actions must be validated and idempotent and only commit settlements after validated challenge completion; never expose test fixture functions to gameplay. Original home, terminal and window navigation, mobile usability, account/cloud save, cinematics and programming engine are not touched in this stage.

## Simulation and regression evidence

Commands from repo root:
- node economy/economy-model.cjs
- node economy/bank-tests.cjs
- node economy/distress-tests.cjs
- node economy/distress-simulation.cjs

36 focused Stage 3 tests pass (including 2,000 seeded comparisons against Stage 2); all 29 Stage 2 tests pass again, Stage 1 assertions pass. The separate sensitivity run covers 10 fixed policies × 1,000 market sequences (overlapping seeds, not 10,000 independent human players). Full console output in distress-results.txt.

Deterministic example: no mission completion/time stress, normal market, $1,000 starting wallet:
day 7 pays $850, cash $150 and no arrears; day 14 has $700 arrears and streak 1; day 21 has $1,550 arrears and streak 2; day 28 has $2,400 arrears and streak 3, bankrupt. This is a deliberately synthetic test, not idle real-time charges.

| Scenario | Quest completion | Cash before detective | Recovery | Hire gate |
|---|---:|---:|---|---|
| Standard planned upgrades | 20 | 44,755 | None | Pass |
| Standard all rental | 20 | 43,700 | None | Pass |
| Expert rent fallback | 20 | 40,031 | None | Pass |
| Expert loan-assisted | 20 | 40,193.50 | None | Pass |
| Stage 2 stressed route, shortage, +21 days | 20 | 39,340.41 | None | Fail |
| Same stress + final contract P1 | 20 | 40,640.41 | 1 final | Pass |
| Expert loan, bought suite early, +28 virtual days before Q4 | 4 | 0 | None; bankruptcy day 42 | Fail |
| Same + recovery/restructure policy | 20 | 40,827.07 | 2 emergency, restructuring, 3 final; day 109 | Pass |
| Extreme +35 days before Q4 with same assistance | 3 | 0 | 1 emergency and restructuring; bankruptcy day 49 | Fail |

The recovery engine does not guarantee success. Standard normal strategies remain exactly matched to Stage 2. Expert failure from modest final cash shortage is curable, at the cost of more gameplay. Strong recovery may ease Expert mode; tune after actual user playtests, not solely simulated gate rates.

| Seeded scenario | Eligible without / with assistance | Bankruptcy without / with assistance |
|---|---:|---:|
| Expert rent fallback | 349 / 1000 | 0 / 0 |
| Expert finance | 485 / 1000 | 0 / 0 |
| Expert 28-day bridge stress | 0 / 654 | 988 / 247 |
| Expert 35-day extreme stress | 0 / 0 | 1000 / 1000 |

Each column entry is a count out of 1,000; other losses may finish Q20 without enough funds. In the 28-day assisted stress 753 players' simulated runs finish all 20 quests, 654 clear the hire gate, 99 finish short and 247 bankrupt. No real-time idle delay is assumed; extra delays are synthetic, deliberate virtual stress fixtures, not a newly added game feature. Stage 4 must determine exactly which optional actions advance time and display the costs first.

## Next: Stage 4 — integration

Integrate the approved rules into a separate Build 0.7 development HTML/PWA (do not overwrite stable main), including a dashboard, banking app, expenses and rental controls, warning notifications, recovery jobs with real simulated educational mission validators, checkpoint/retry UI, and financial performance report. Ensure all applications return to NULL//OS, preserve desktop and mobile layouts, and run browser playthroughs and live cloud-save/migration tests after reviewed security rules. No Firebase changes/deployment in Stage 3. No claim that players have completed a real 0.7 playthrough.
