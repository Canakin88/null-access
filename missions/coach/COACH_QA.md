# NULL//ACCESS 0.7I — Mission coding guidance and validation feedback
Date: 2026-12-31. Base 0.7H blob `299c37eefaa6dbe7c5b0e49be106b1f2897eb978`; candidate `9a4d94fa333304b7e126786a379d0d21a2fbd3e7`. Development branch only.

## Reproduced issue
The Standard/Assisted Python worker previously returned the original dataset output and a single boolean. Its UI displayed "Execution complete" even if the alternate dataset failed. A hardcoded print of the visible username produces the expected first output, but cannot pass all datasets. The actual user's alternative source was not supplied, so its exact cause remains unknown.

## Changes
- All five coding quests (13, 14, 17, 18, 19) now have a visible coding guide with objective, exact output contract, method, prerequisites, progressive hints (five or six), relevant Academy lesson, optional full worked solution and explicit load confirmation. Loading a solution does not complete the quest. Hints do not replace the output.
- RELAY and mission objectives explain the two or three datasets and "Run & validate". The output and guide show individual visible/additional PASS, FAIL, ERROR or missing result; a correct initial result with a failed alternate has targeted advice. No hidden expected answers are revealed without the explicit worked-solution action. After passing, the player is directed to Terminal and still must submit the visible evidence.
- Standard/Assisted and Expert campaign Python use the same fresh-global multi-dataset protocol via a dedicated disposable worker. The checker uses the final non-empty stdout line, trims surrounding whitespace, allows earlier debugging prints, reports missing output and per-dataset exceptions, and preserves all required expected results. Q14 alternate datasets include additional successful-login decoys so counting all rows cannot accidentally pass. Same number of validation cases (2/3), mission goals, answers and proof gate. SQL uses the existing read-only typed-result worker with clearer result feedback.
- New job serial and owner guard prevent late results from a stopped worker or operator/language change. No save-schema, reward, calendar, cloud, financial, Academy curriculum, original terminal worker or cinematic changes. Code remains persisted in the existing Studio file. No runtime reuse yet (Stage 3).

## QA
| Suite | Passed |
|---|---:|
| Experience | 13 |
| Campaign integration | 31 |
| Prior experience | 12 |
| Mock account/Firebase | 16 |
| Banking model | 29 |
| Distress model | 36 |
| Native interpreter/runtime | 20 |
| Expert/recovery worker | 13 |
| Stage 2 compatibility | 22 |
| Academy compatibility | 20 |
| Mission Coach focused tests | 23 |
| Total | 235 |

The existing campaign test previously asserted exactly three Q13 hints; broadened it to at least three (no answer disclosure test unchanged). The focused suite ensures Q14 has at least six. Reproduced visible admin pass/alternate fail, decoy filtering, two different valid Q14 implementations, all difficulty levels, formatting/missing print, alternate-only error, stale worker rejection, proof and separate submit, other Python missions, SQL feedback, mobile-mode navigation, and no financial mutation before settlement. Native CPython executed actual new worker protocol via adapter. Static checks: both inline scripts and worker parse, 404 unique HTML IDs. Actual browser/CDN/WASM, mobile viewport and live Firebase not tested in this environment; native and simulated tests do not replace live play.

## Reproduction
From root:
```sh
python missions/coach/build_coach.py
node missions/coach/coach-tests.cjs
node missions/stage4e/experience-tests.cjs NULL_ACCESS_Build_0_7I.html
node missions/stage4e/campaign-regression.cjs NULL_ACCESS_Build_0_7I.html
node missions/stage4e/prior-experience-regression.cjs NULL_ACCESS_Build_0_7I.html
node economy/live/account-regression.cjs NULL_ACCESS_Build_0_7I.html
node economy/bank-tests.cjs
node economy/distress-tests.cjs
node missions/stage4c/runtime-tests.cjs
node missions/stage4d/challenge-tests.cjs
# Reuse Stage 2 and Academy tests with candidate path substitution:
sed "s/variant==='baseline'?'F':'G'/variant==='baseline'?'F':'I'/" performance/stage2/profile_stage2.cjs > performance/stage2/profile_coach_temp.cjs
sed "s@require('./profile_stage2.cjs')@require('./profile_coach_temp.cjs')@" performance/stage2/stage2-tests.cjs > performance/stage2/coach_compat_temp.cjs
node performance/stage2/coach_compat_temp.cjs
rm performance/stage2/profile_coach_temp.cjs performance/stage2/coach_compat_temp.cjs
sed 's/NULL_ACCESS_Build_0_7H.html/NULL_ACCESS_Build_0_7I.html/' academy/academy-tests.cjs > academy/coach_compat_temp.cjs
node academy/coach_compat_temp.cjs
rm academy/coach_compat_temp.cjs
```
Evidence: regression-results.log. Rollback to unchanged 0.7H; game/account saves and academy progress keys unchanged.
