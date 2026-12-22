# NULL//ACCESS Build 0.7C — advanced missions and programming
Development branch only. Rebuild with `python missions/stage4c/build_stage4c.py` from repository root. Generator verifies the exact 0.7B input blob. No production Pages deployment or Firebase rule publication.

## Changes and invariants
- Six limited recovery contracts now require genuine source code in the temporary recovery workspace in Code Studio, with educational objectives, starter files, syntax highlighting, source data, hints, execution status and a settlement forecast. Four Python contracts use `solve(path)` with CSV inputs, two SQL contracts use single read-only SELECT/WITH queries. P3 tests deduplication, P1 compares checksum columns. All records and monetary amounts are fictional. No actual network targeting or live cyber tooling is introduced.
- Each code solution is run against two isolated datasets. The independent main-game validator compares typed scalar outputs with both expected values; the worker gets data but not expected outputs. No typed result entry awards a contract. The first result and each pass/fail are shown; the second dataset is not exposed via the interface. As with all client-side games, the fixtures are not a security boundary or anti-cheat guarantee.
- Proofs are ephemeral and tied to the exact code, active save and finance checkpoint. Edits, stopped/timed-out workers, account switches, checkpoint restores, changes in economy state and stale callbacks cannot authorize settlement. Confirmation is required; the Stage 3 engine retains all gates, time, rewards, fees, repayment priority and bankruptcy behavior.
- Existing campaign editor files remain untouched by the recovery workspace; temporary drafts last only for the current operator session. They are intentionally excluded from local/cloud checkpoints. Campaign code, saves, Firebase identity, cinematics, and the 20 original quest definitions remain intact. Quest 13/17 SQL now validates an alternate payment dataset (not a single literal result). Original practice/Python worker remains unchanged; a separate worker handles recovery and the two upgraded SQL missions.
- Contextual file previews, optional confirmed mission starter code, chapter narrative dispatches, 20 skill-focused mission dossiers and three-stage hints, and four per-sector mission buttons in the existing map support navigation and learning. Locked missions remain inaccessible. No new geographic data or external map service.
- No new storage keys or save schema changes. The same 0.7 guest slots and private `campaign07` cloud documents allow resume from 0.7B. Existing production 0.6.1 and original campaign save are unaffected; Stage 4B candidate rules remain unpublished by this work.
- The separate recovery pane uses responsive native controls, a scrollable code editor, status feedback, keyboard shortcuts, existing accessibility preferences and touch-friendly buttons. Visual behavior needs actual-browser QA.

## Executed tests
```sh
python missions/stage4c/build_stage4c.py
node missions/stage4c/runtime-tests.cjs
node missions/stage4c/integration-tests.cjs
node economy/live/account-regression.cjs NULL_ACCESS_Build_0_7C.html
node economy/bank-tests.cjs
node economy/distress-tests.cjs
```
- **20** native interpreter / Worker protocol tests passed. Real CPython and SQLite execute the actual academic solutions on both datasets via test-only adapters. Hardcoded outputs, shape errors, mutating/multiple SQL, missing return and syntax errors are rejected. Also validates original 13/17 SQL.
- **31** Stage 4C integration scenarios passed: preserved full campaign settlement, recovery proof requirements, cancellation, stale worker, account switching, checkpoint/outstanding obligations, map navigation, mobile-mode fixture, two core SQL objectives, actual 0.7B-created guest checkpoint resumes without losing the financial timeline or code. Campaign coding proof flags and injected Worker transport are test fixtures, not a live-browser pass.
- **16** account regression scenarios passed with simulated DOM/Firebase; 29 banking + 36 distress reference-model cases passed. Total 132 automated cases, including 5,000 seeded comparisons from the reference suites.
- HTML parsed with no duplicate IDs (277 unique IDs).
- Attempted launching installed Chromium via Playwright. The launcher was present but its binary /usr/lib/chromium/chromium was missing and Playwright had no installed browser executable. Therefore no real desktop/mobile visual QA or real Pyodide/sql.js CDN/WebAssembly execution is claimed. Native tests validate the actual Python/SQL calculations and worker protocol, not WASM compatibility. Existing SDK/network dependencies are unchanged.
- Live Firebase not exercised; no rules changes. Browser/CDN runtime, visual layout/touch, full campaign playthrough and live cloud testing remain Stage 4D priorities.

## Suggested manual testing
1. Open the separate HTML as a guest. Dismiss opening transmission, inspect map and locked sector buttons; complete Quest 1 and verify the node updates.
2. On a disposable run, use Finance → optional standby for two weeks to trigger an overdue obligation. Open E1 in Code Studio, try a wrong answer or syntax error, inspect the hints, then implement the function. Confirm both datasets pass before settlement.
3. Verify that only settlement advances time or changes cash; original Python/SQL drafts should be unchanged. Test stopping and resetting a draft and cancelling settlement.
4. Test E2/E3 after required campaign progress plus overdue obligations; test P1/P2/P3 in a final funding shortfall. No contract may pay twice.
5. On desktop and mobile, reopen an existing 0.7B save; check original terminal, academy, code studio, cinematic, loans, recovery, checkpoint and detective gate.
6. Only with separately approved HTTPS dev hosting and matching Stage 4B rules, test live sign-in and cloud sync.
