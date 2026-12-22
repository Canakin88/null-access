# NULL//ACCESS 0.7 — Stage 1: economic model and balancing

**Status:** proposed design and executable cash-flow model, not an installed gameplay change. Stable Build 0.6.1 remains deployed. Stage 2 integrates lending only after approval of the economics.

## Design brief
The player is a technical operator trying to rescue GHOST. The loop is **read a contract → forecast cash and required workstation capabilities → solve a simulated challenge → collect net income/pay expenses → reinvest or reserve cash → progress**. Reward sound technical problem-solving and liquidity decisions. Never punish learning speed, hints, wrong code or opening the app. Target 70 virtual days for a normal campaign; real playtime is unrestricted.

The 20 main quests remain required, and the final objective remains $40,000 paid to the detective. All existing Python, SQL, terminal, story, and account features are preserved.

## Baseline verified against Build 0.6.1
Source blob: 7699df0cda0d113917417cfee70be9470c8dd483 (main).
- Starting cash $1,000; first 10 core rewards $18,000; last 10 $54,500; total $72,500.
- 20 bonuses: first ten $190, last ten $310, total $5,000. Three existing side contracts total $400 (additional to bonus total).
- 70 virtual days: quests 1–2 are 4 days each, 3–16 are 3 days each, 17–20 are 5 days each.
- Base weekly costs $850 ($300 rent, $150 living, $75 electricity, $50 internet, $125 server, $100 software and $50 maintenance).
- All four upgrades at list price $12,000. Forensics Suite currently gates Quest 4; the other upgrades have limited enforceable economic value.
- All quests, all upgrades, no bonus/side contracts: final cash before hiring $53,000; after hiring $13,000. No loan or random market cost in the baseline.

## Proposed financial parameters
USD values are entirely simulated fictional in-game money. No real money payment or external trading.

| Setting | Assisted | Standard (default) | Expert |
|---|---:|---:|---:|
| Starting cash | 1,000 | 1,000 | 1,000 |
| Fixed component / week | 450 | 450 | 450 |
| Market-sensitive component / week at normal prices | 200 | 400 | 600 |
| Normal total / week | 650 | 850 | 1,050 |
| Mission-cost factor vs standard | 0.75 | 1.00 | 1.35 |
| Quest payouts | same | same | same |
| Detective fee | 40,000 | 40,000 | 40,000 |

Existing itemization is retained in Standard: rent and living fixed; electricity, internet, servers, software and maintenance market-sensitive. Difficulty modifies spending only and is fixed per new campaign, with explicit opt-in migration rules for legacy saves.

| Chapter | Quests | Standard settlement cost per quest (normal market) | Chapter total |
|---|---|---:|---:|
| 1 | 1–4 | 100 | 400 |
| 2 | 5–8 | 200 | 800 |
| 3 | 9–12 | 350 | 1,400 |
| 4 | 13–16 | 500 | 2,000 |
| 5 | 17–20 | 650 | 2,600 |
| Total | 20 | | 7,200 |

Pay mission work costs once from the quest's gross reward on completion, never before receiving the reward. Difficulty and the market multiplier apply to the fee. The quoted fee is based on the market when the quest starts and is locked until settlement. Bonus rewards and core quest rewards do not fluctuate. Economy announcements disclose prices, next bill and required capabilities before players choose.

### Market
Each virtual week is a separate, stable seeded draw: quiet 25% (0.90x), normal 50% (1.00x), shortage 25% (1.15x). Apply the multiplier only to the market-sensitive weekly expense component and the mission settlement fee; fixed living/rent, upgrade purchase prices, rental quotes, upkeep and player income are unchanged. This means Standard weekly operating expense varies $810–$910 before upkeep. At normal prices it remains $850. Seed and algorithm version are part of campaign saves; reloading cannot reroll the market. Show future quoted bills and market state in the Signals application. Actual randomness distribution and expected costs are synthetic design assumptions, not real market data.

### Upgrade purchase vs rental
Keep existing purchase prices; add simulated ongoing upkeep and a rental option which is **charged only from a successfully completed relevant quest**. Do not restrict the free Academy, code editor, hints or normal command practice. Rental supplies the fictional investigation capability, not a real software subscription. The required capability and cost must be shown in the briefing. Player chooses owned tool or explicitly accepts rental; rental is available even when wallet is low, so Quest 4 cannot hard-lock progress.

| Tool | Purchase | Weekly upkeep | Rental per applicable quest | Applicable quest numbers | All rentals |
|---|---:|---:|---:|---|---:|
| Forensics Suite | 2,500 | 45 | 800 | 4,11,15,20 | 3,200 |
| Memory Expansion | 1,800 | 25 | 220 | 6,7,8,9,10,13,14,17,18,19 | 2,200 |
| Multi-core Processor | 3,200 | 40 | 750 | 13,14,17,18,19 | 3,750 |
| Network Toolkit | 4,500 | 60 | 1,650 | 15,16,20 | 4,950 |
| Total | 12,000 | 170 | | | 14,100 |

A full rental campaign costs slightly more over the full horizon but avoids upfront capital and upkeep. Standard purchase plan: suite before Q4, RAM before Q6, CPU before Q13, network before Q15. Total modeled upkeep $1,045 under this plan. No forced purchases in new design. The no-rental legacy comparison illustrates the under-incentivized upgrade system; it is not the recommended new economy. Potential further benefits such as faster virtual completion, optional contract unlocks and fewer forensic steps should be assessed later, not double-counted in this model.

### Time and settlement
- Advance virtual time only when a core quest is completed (preserve original durations), or on clearly confirmed optional activities that declare their virtual duration. Real absence, browser reloads and unsuccessful terminal/code attempts never advance time.
- Payments triggered on day 7, 14, etc. One charge per boundary. If a mission also completes that day, settle its reward/net fees and earned bonus before the day's bill. Earlier weekly bills still occur before the mission payout.
- Rounds cash entries to integer dollars in this prototype; use integer cents in production when interest is added. Every payment/charge has unique transaction ID, virtual date, category and reference. No duplicate earnings or expenses on retries or cloud reload.
- Weekly upkeep applies to owned tools at bill time, in addition to base maintenance (which covers the starter workstation). No double charge for rented tools.

## Reference model results
Run `node economy/economy-model.cjs`. No dependencies, network, player data or Firebase. All scenario math and deterministic 1,000-seed sensitivity samples are reproducible. `simulation-results.txt` is the output. Models additional stress with 7-day deliberate delays before quests 4, 11 and 16 and front-loaded purchases; this is a hypothetical bad strategy (not an actual legal sequence without funding). The signed cash minimum is an unmet funding gap, not an allowed wallet overdraft.

| Case (normal market unless noted) | Day | Cash before detective | Surplus / shortfall after $40k | Peak temporary funding gap |
|---|---:|---:|---:|---:|
| Assisted, all purchases, half bonuses + contracts | 70 | 51,451 | 11,451 | 0 |
| Standard, all rental, no bonus | 70 | 43,700 | 3,700 | 0 |
| Standard, suite owned, other tools rented, no bonus | 70 | 43,995 | 3,995 | 0 |
| Standard, all purchases, no bonuses | 70 | 44,755 | 4,755 | 0 |
| Standard, all purchases, half bonuses + contracts | 70 | 47,655 | 7,655 | 0 |
| Standard, all purchases, all bonuses + contracts | 70 | 50,155 | 10,155 | 0 |
| Standard, all purchases, continuous shortage | 70 | 43,079 | 3,079 | 0 |
| Reckless early purchases, +21 days, continuous shortage | 91 | 39,599 | -401 | 8,025 |
| Expert, all purchases, no bonuses | 70 | 40,231 | 231 | 255 |
| Expert, all purchases, half bonuses + contracts | 70 | 43,131 | 3,131 | 0 |

Sampled market outcomes: 1,000/1,000 Standard planned-purchase no-bonus and 1,000/1,000 Standard all-rental no-bonus routes reach $40k with no temporary liquidity shortfall. 1,000/1,000 Expert planned purchase plus half bonuses and existing contracts reach target without finance. Expert planned-buy with zero bonuses has early cash gaps across the sampled seeds; using rental, changing purchase dates, earned bonuses, or future finance is preferable. This is a fixed-policy simulation, not a measured player win rate. No interest, late fees, emergency income, equipment lifespan, time-saving upgrades, or new loan proceeds are included.

## Stage 2 and 3 — next mechanic, not implemented
Propose a fictional banking application (NULL//BANK). Design exact lending terms, credit scores, risk tiers and repayment schedules with additional cash-flow modeling. One bounded loan at a time; balance, scheduled due date and principal/interest shown separately. Allow loans after Q2 so funds can cover Q4 if required; payment affordability and credit caps prevent infinite refinancing. Costs and debt service cannot make wallet negative: pay available amount and track unpaid billed expenses/loan arrears explicitly. Priority: overdue bills → scheduled debt → optional spend. Inability to pay triggers warning/distress, capped recovery contracts or a restructuring choice; bankruptcy must not erase the user's account or saved game without consent. Set final hiring gate: all 20 quests, cash ≥ $40,000, no outstanding loan principal or arrears (cannot borrow the detective fee). Assess final debt terms, restructuring, loan limits, and emergency payouts during Stages 2–3. No forced waiting, no uncapped income farming.

### Save compatibility and UI
Production Stage 4: keep 0.6.1 local and Firestore checkpoint untouched, create versioned 0.7 local and cloud slots with explicit one-time copy migration. The existing Firestore rules only permit the old campaign path: a new 0.7 path requires reviewed matching rules; do not weaken privacy or publish rules now. Preserve earlier purchases, quests, code edits, and evidence. Do not retroactively bill migrated campaigns; initialize new liabilities and market data as of the migration day, start the next weekly charge from the next boundary, and keep original dated historical transactions. New campaign difficulty is explicit; migrated campaigns default to Standard. Consider financial stats for migrated players separately from fresh runs because sunk historical costs differ. Private profiles and verified email rules remain intact. No client-authoritative leaderboard.

Add a finance dashboard with opening/closing cash, operating income, costs by category, rental/upgrade spend, debt balances, upcoming dues, funding-to-objective progress, a 7-day forecast and transaction history. No redundant modal menus; all return to desktop/terminal. Mobile layout has large tap targets and readable forecast. Difficulty/onboarding should explain no real money, virtual time, fixed vs market-sensitive costs, and how to recover.

### Acceptance gates
1. Exact legacy budget totals + all 20 missions preserved; no changed stable main files before release.
2. Same market seed and virtual week give same price after reload.
3. No double charges at weekly boundaries, no double rewards on replay, and cash reconciliation holds.
4. Planned Standard purchase route and all-rental route can win without borrowing across the tested market sample; Expert has a viable bonus-assisted route.
5. Mission rewards pay before same-day bill and rental is deducted only once; poor players can access required fictional tools without prior purchase.
6. No negative wallet in actual implementation; show arrears and explicit financing options, not a fake overdraft. Debt principal separate from income, principal repayments separate from expenses.
7. Actual UI, mobile, live Firestore isolation, migration/reload and full campaign playthrough are separate future QA; this prototype does not claim them.
