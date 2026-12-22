# NULL//ACCESS Build 0.7B — economy integration
Development branch only. Rebuild with `python economy/live/build_stage4b.py` from repository root; the generator verifies the original 0.7A3 blob. No third-party economy libraries or new remote runtime dependencies. The Stage 1–3 reference models are embedded without edits.

## What changed
- The player starts with $1,000. The 20 core quests pay $72,500 gross, and mission fees and missing equipment rentals are deducted at settlement. Bonus rewards retain the approved $5,000 campaign total. Owned equipment costs recurring upkeep. All cash calculations use integer cents.
- Standard estimated weekly expense is $850 before market movement/upkeep; Assisted and Expert adjust variable costs. Market changes are deterministic per save, mission fees lock to the entry quote. Only completed missions, recovery contracts and explicitly confirmed seven-day standby advance time. Failed attempts, hints, navigation and real-time inactivity are free.
- NULL//BANK opens after Quest 2: one fixed-term loan at a time (2, 4 or 6 weeks), credit-score-dependent weekly interest, automatic amortization, early repayment without penalty, and overdue payment priority. Marketplace purchases are blocked during arrears.
- Three consecutive unpaid weekly closes trigger bankruptcy. A full genuine cure resets the streak. Three finite emergency and three finite post-campaign contracts require correct results from fictional data before payment. One-time debt restructuring preserves principal and the original interest rate.
- Detective hiring requires all 20 quests, $40,000 cash, zero debt and zero arrears. Restore a chapter checkpoint if bankrupt or stuck after the final quest: cash, days, debt, fee quotes, purchases, coding files, quest flags and rewards roll back together; retry summaries remain. Earlier migrated campaigns begin checkpoint tracking at their imported position.
- Existing terminal, original Python and SQL worker, chapter and Matrix cinematics, task data, themes, network map, mobile layout and authentication code are retained. The finance and bank surfaces are added to the existing shell, with responsive cards and accessible native controls.
- Legacy guest and cloud progress may be copied, not moved. Isolated guest keys `nullaccess_07_*` and private account document `players/{uid}/saves/campaign07` protect existing campaign saves. Old balance and progress are carried over, with no retroactive economic charges. Earlier transaction records remain read-only. Damaged current local checkpoint is retained; user can start an explicit fresh campaign.
- Candidate `firestore-stage4b.rules` permits the isolated campaign07 document while preserving the original private verified-user/alias and revision controls. Do not publish without separate review. Existing deployed rules are unchanged; cloud saving to the new document may be denied until permitted.

## Test results
Run:
```sh
node economy/bank-tests.cjs
node economy/distress-tests.cjs
node economy/live/integration-tests.cjs
node economy/live/account-regression.cjs
```
- 29 banking tests and 36 distress tests pass (including 5,000 seeded comparisons combined).
- 19 game-integration scenarios pass in a simulated DOM, including the full 20-quest settlement flow, rentals, early repayment, missed installments/restructure, bankruptcy, checkpoint restoration, limited final recovery, guest save and legacy cloud migration, damaged-save preservation and a sample full campaign within the 200 KB cloud payload limit. Standard normal-market all-rental scenario with no bonuses/borrowing: day 70, $43,700 before detective; $3,700 afterward.
- 16 account regression scenarios pass with fake Firebase, including verification, alias, guest copy, auto/manual saving, conflict/reload, second-device/mobile-mode fixture and offline isolation. Original mission definitions, coding worker and stories are unchanged.
- Not yet verified in a real browser: rendering/layout, pointer/touch controls, actual Pyodide/SQL execution, actual Firebase rules and cross-device cloud saves. The integration harness uses proof flags for live-coding missions only; no fabricated live-runtime pass. Recovery contracts in this stage are result-based puzzles, not additional code-editor execution challenges.
- No production merge, Pages deployment or Firebase rule publication. Test the standalone build via local browser; live account QA requires a separately approved HTTPS dev host + candidate rule deployment. The game is a fictional single-player simulation and its local/client save is not authoritative for an eventual competitive leaderboard.

## Manual QA before release
1. Download/open the HTML as a guest. Check desktop and mobile layouts and app navigation.
2. Complete Quests 1–2 and open NULL//BANK. Confirm quote, repay, weekly bill and credit score.
3. Compare upfront rental and ownership options on Quest 4, including accepted rental at settlement.
4. Trigger an overdue bill using standby; inspect and complete recovery, then test bankruptcy/checkpoint on a disposable run.
5. Exercise actual Python/SQL, cinematics and final detective gate; verify the page refresh preserves local progress.
6. Only after separately enabling the isolated cloud path and development hosting, check Google/email sign-in, copy old cloud checkpoint, manual/auto save, conflict handling and desktop/mobile restoration.
