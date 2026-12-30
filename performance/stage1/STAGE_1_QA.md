# NULL//ACCESS Build 0.7F — Stage 1 core performance optimization
Date: 2026-12-30. Baseline blob 4f2d401e626cd74f449f539c363b23fc0d7a3e83. Candidate blob 33f2ee2b26e2812444a323f866327c99c102256e.
Separate HTML artifact; no change to production, Firestore rules, authentication schema, financial rules, quests, assets or worker code. The 0.7E file is untouched.

## Changes
- Synchronous command scopes merge repeated presentation renders. Existing explicit persist calls, account checkpoint validation and conflict protection remain synchronous and unchanged.
- Selective refresh uses explicit view dependency keys; finance state transitions replace the validated model and mode/quote/mission eligibility/story/checkpoint dependencies are keyed separately. All visible and floating panel data are updated on relevant changes; closed panels do not rebuild when unchanged. Direct bank-input, recovery and navigation handlers remain immediate. Recovery proof refresh runs even when finance markup is unchanged.
- Reuse currency formatter and unchanged mission, dashboard, marketplace, contract, profile, feed, chapter picker and editor-highlight markup. No change to autocomplete or execution workers.
- Terminal appends one output batch per synchronous command and scrolls once. Recent 400 output entries stay visible; up to 4,000 entries are retained in memory for Export log (older entries counted as omitted). Clear removes visible output but not session archive; reset, chapter rewind and account change discard archive. Log is not sent or persisted.
- No save-model compaction, deferred cloud scheduling, warm runtime reuse, external video packaging or animation edits in this stage.

## Reproducible benchmark
Run `node performance/stage1/profile_stage1.cjs` with both HTML artifacts present. Actual app JS in instrumented Node v24.24.0 VM, simulated DOM and Map storage, mocked Firebase; no browser layout, real storage I/O, WAN, live WASM or device frame timing. Same seeded traces, 8 warmups and 60 guest/40 account samples. Benchmark full 20-quest synthetic campaign uses proof fixtures for live-coded quests; exact serialized bundle parity asserted (before detective hire, $43,700 and 70 virtual days).
| Scenario | 0.7E median ms | 0.7F median ms | 0.7E p95 ms | 0.7F p95 ms |
|---|---:|---:|---:|---:|
| Fresh status | 1.993 | 0.106 | 3.047 | 0.394 |
| Fresh pwd | 2.831 | 0.114 | 3.802 | 0.454 |
| Q17 status | 6.998 | 0.775 | 10.019 | 1.458 |
| Q17 pwd | 9.675 | 0.711 | 13.779 | 1.884 |
| Q17 mock account status | 6.223 | 1.686 | 9.198 | 2.059 |
| Q17 mock account pwd | 16.131 | 2.078 | 25.823 | 3.465 |

For 60 Q17 guest pwd commands: actual full refresh calls 120 -> 60, finance renderer and forecasts 120 -> 0, guest local writes 120 -> 60, scrollHeight reads 120 -> 60, bytes passed to Map storage 10,054,062 -> 5,027,031. Render *requests* count is not the count of executed redraws. With 500 extra late-campaign status commands, live output nodes 1,318 -> 400; persisted checkpoint size identical, 101,784 bytes. Signed-in Q17 pwd still performs 80 local cache writes for 40 commands due to existing dual-cache protections. Stage 2 must tackle serialization without harming conflict handling. Editor/auto-completion timings show no reliable speed-up in the isolated rerun; improvements are primarily reduced repeated token/DOM work. 
Raw metrics: stage1_results.json. Combined regression evidence in regression-results.log (individual log sections named after the suites). Benchmarks are not claims of physical phone or browser latency.

## Regression matrix
| Test | Result | Evidence |
|---|---|---|
| Stage 4E experience including native CPython and six MP4 decodes | 13 passed | experience.log |
| Full campaign integration and recovery | 31 passed | campaign.log |
| Stage 4D experience | 12 passed | prior.log |
| Account / cloud simulated Firebase | 16 passed | account.log |
| Banking | 29 passed | bank.log |
| Financial distress / bankruptcy | 36 passed | distress.log |
| Stage 4C native interpreters | 20 passed | runtime.log |
| Stage 4D native interpreter and worker protocol | 13 passed | challenge.log |
| Stage 1 focused presentation, cache, terminal, cross-account, rollback, mobile-mode, save compatibility | 12 passed | focused.log |
| HTML duplicate IDs | 334 unique | static check |
| Node inline script syntax checks | 2 passed | node --check |
| Browser on-device responsiveness, actual floating windows, mobile touch and viewport, downloads, browser WASM, real Firebase synchronization | not run | Local browser binary unavailable; user live QA still required. |
Total 182 automated scenarios, including 170 pre-existing. Initial interrupted test attempt was due to the new mock firstElementChild affecting the legacy toast fixture; limited the mock getter to terminal, reran all tests successfully. No production issue observed from that attempt.

## Test commands
```sh
python performance/stage1/build_stage1.py
node missions/stage4e/experience-tests.cjs NULL_ACCESS_Build_0_7F.html
node missions/stage4e/campaign-regression.cjs NULL_ACCESS_Build_0_7F.html
node missions/stage4e/prior-experience-regression.cjs NULL_ACCESS_Build_0_7F.html
node economy/live/account-regression.cjs NULL_ACCESS_Build_0_7F.html
node economy/bank-tests.cjs
node economy/distress-tests.cjs
node missions/stage4c/runtime-tests.cjs
node missions/stage4d/challenge-tests.cjs
node performance/stage1/stage1-tests.cjs
node performance/stage1/profile_stage1.cjs
```
Existing tests have optional path parameters; the original fixture gained terminal-only child removal. Rollback: open unchanged 0.7E on the same authorized host; original save keys, profiles, schema and data remain compatible. Keep candidate on development only until live QA.
