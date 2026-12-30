# NULL//ACCESS Build 0.7G — Stage 2 save optimization
Date: 2026-12-30. Baseline 0.7F blob `33f2ee2b26e2812444a323f866327c99c102256e`; candidate 0.7G blob `40e1ecbd5a88dcf65f4b78fc1ed7bbed943d80dc`. Separate build; development branch only. No production deployment, Firebase rules or authentication configuration changes.

## Implementation
- Keep schema 1, existing guest/account save keys, Firestore campaign07 document, 200,000-byte cap, revision-based conflict handling, synchronous local durability, per-tab and shared account recovery copies, all financial journals, and code drafts.
- Remove duplicated nonfinancial zero-amount command rows and explicitly inactive known flags from serialized saves and chapter snapshots. Keep the last 100 persisted terminal commands and Stage 1’s 4,000-entry in-memory export archive; older duplicate entries no longer survive reload. Preserve every monetary record and rollback checkpoint. False/missing known objective flags are equivalent to existing gameplay.
- Memoize JSON for validated, unchanged finance state and immutable checkpoint snapshots. Validate every finance transition before replacement, and validate all external input and full cloud uploads; ordinary trusted saves avoid cloning and revalidating the complete ledger. Retry storage failures; skip writes only when checkpoint content is identical and prior write succeeded. Group saves within synchronous command scopes without delaying financial or mission changes.
- Retain the original campaign, runtime worker code, artwork, cinematics, user interface, cloud protocol and economy mechanics. No new dependency.

## Benchmark
Actual HTML scripts in Node v24.24.0 on AMD EPYC 9V74, instrumented simulated DOM, Map-backed localStorage and mocked Firebase. Eight warmups, 60 guest or 40 account observations per test. No real browser layout, storage I/O, WASM startup or network timing. Repeat benchmark after the regression suites; raw measurements in stage2_results.json. Timing samples fluctuate between runs; stored byte counts are deterministic.

| Q17 scenario | 0.7F median ms | 0.7G median ms | 0.7F p95 ms | 0.7G p95 ms |
|---|---:|---:|---:|---:|
| guest varied | 0.474 | 0.348 | 0.948 | 1.299 |
| guest identical | 0.886 | 0.759 | 1.596 | 3.473 |
| account varied | 2.701 | 0.742 | 4.941 | 1.529 |
| account identical | 2.790 | 0.321 | 5.678 | 1.070 |

Guest p95 did not improve in the repeat run (the identical-command test also had a higher total runtime despite no writes); the robust improvement is less serialization volume and zero duplicate writes. Do not extrapolate to mobile latency. All account median and p95 values improved in this run.

| Scenario | 0.7F bytes | 0.7G bytes | Reduction |
|---|---:|---:|---:|
| New save | 3,285 | 2,569 | 21.8% |
| After quest 4 | 14,593 | 7,553 | 48.2% |
| After quest 8 | 31,084 | 14,424 | 53.6% |
| After quest 12 | 53,244 | 23,711 | 55.5% |
| After quest 16 | 81,141 | 35,580 | 56.2% |
| After quest 20 | 86,103 | 38,122 | 55.7% |
| Late mock cloud save | 88,647 | 36,312 | 59.0% |
| Completed campaign after 500 extra early commands | 169,292 | 41,311 | 75.6% |

Each normal completed campaign retains 73 financial ledger rows, 5 checkpoints, 70 virtual days and $43,700 cash before hiring the detective. Full normalized semantic save parity asserted; the only omitted values are duplicate zero-value command rows and explicit inactive flags. Under 500 extra early commands the guest checkpoint uses 20.7% of the cloud payload limit rather than 84.6%. The authenticated payload differs slightly from guest serialization.

| Workload | 0.7F local writes | 0.7G local writes | 0.7F total bytes written | 0.7G total bytes written |
|---|---:|---:|---:|---:|
| guest varied | 60 | 60 | 4,950,922 | 2,134,701 |
| guest identical | 60 | 0 | 5,260,980 | 0 |
| account varied | 80 | 80 | 7,566,764 | 3,424,442 |
| account identical | 80 | 0 | 8,017,280 | 0 |

The dual account writes remain on actual changes; identity-equal saves skip them. Forty varied account commands go from 40 redundant financial validations to zero, while an explicit cloud flush validates complete data.

## Verification
| Suite | Checks passed |
|---|---:|
| Stage 4E experience | 13 |
| Full campaign regression | 31 |
| Stage 4D experience | 12 |
| Account / mocked Firebase | 16 |
| Banking | 29 |
| Financial distress | 36 |
| Native interpreter / worker | 20 |
| Stage 4D native interpreter / worker protocol | 13 |
| Stage 2 focused regression | 22 |
| Total | 192 |

Static checks: both inline scripts parse with node --check; identical 334 unique HTML IDs. Focused tests verify older build migration and reverse continuation; lossless finance, code draft and checkpoint persistence; synchronous loan/payoff and mission saving; storage quota retry; corruption rejection without destroying original bytes; cross-device conflict rejection; 1,500-command stress and complete simulated cloud campaign with detective hiring ($3,700 remaining).

Full browser playthrough, browser WASM runtime, touch, actual mobile devices and live Firebase were not tested in this environment. Native runtime/protocol and simulated DOM/transport test results are not substitutes for those tests. Keep production unchanged until live QA.

## Reproduction
Run from repository root. Full regression suite details and individual result evidence in regression-results.log.
```sh
python performance/stage2/build_stage2.py
node missions/stage4e/experience-tests.cjs NULL_ACCESS_Build_0_7G.html
node missions/stage4e/campaign-regression.cjs NULL_ACCESS_Build_0_7G.html
node missions/stage4e/prior-experience-regression.cjs NULL_ACCESS_Build_0_7G.html
node economy/live/account-regression.cjs NULL_ACCESS_Build_0_7G.html
node economy/bank-tests.cjs
node economy/distress-tests.cjs
node missions/stage4c/runtime-tests.cjs
node missions/stage4d/challenge-tests.cjs
node performance/stage2/stage2-tests.cjs
node performance/stage2/profile_stage2.cjs
```
Rollback: open unchanged 0.7F on the same authorized host; both guest and account saves have the same schema and keys. 0.7F was tested loading compact files and continuing a quest. Duplicate command history pruned from storage cannot be recovered from compact saves; the rest of the game state remains compatible.
