# NULL//ACCESS 0.7L — Stage 3 Runtime Optimization

Baseline: 0.7K (blob 4067c37b0a8bb41320489132b1283178c6dee5d8). Separate development build; no production deployment.

## Compatibility-first implementation

- One common worker host and lazy broker across campaign Python/SQL, Code Studio practice, editable mission scripts, recovery contracts, and Programming Academy. The six prior runner source literals remain unchanged; the legacy practice runner is wrapped to close its database after each job.
- SQL caches its initialized SQL.js module only. Every job uses a newly constructed route closure and disposable database(s). Recovery/campaign SQL remain read-only with existing scalar and independent dataset checks. Practice can still modify its disposable DB; mutations cannot carry into a later run.
- Python reuses an initialized engine only before executing learner code, through optional Prepare runtime. After any learner job, successful or failed, the worker is retired to avoid reuse of potentially modified interpreter modules, builtins, files and JS state. Existing per-dataset namespaces and refreshed fixture files remain. This is safer than reusing an interpreter after arbitrary code, and is an intentional departure from persistent warm Python for every repeat run. The training runtime is not a hardened hostile-code sandbox; arbitrary Python side effects inside one validation job are not guaranteed isolated. No API key, account state or economy records are sent to runtimes.
- No automatic preloading on startup; opt-in Prepare runtime in four code workspaces. SQL idle limit 90 seconds; prepared Python idle limit 30 seconds. Hidden page clears idle sessions; pagehide/reset/account swap kill all. Stop cancels pending execution or unused preparation. Time limits are unchanged (45 seconds academy, 60 seconds elsewhere). Concurrent busy apps may receive a disposable overflow worker rather than sharing state.
- Each request carries an independent lease ID, final/progress distinction and ready status. Late replies do not validate subsequent jobs. Existing mission proof, separate terminal submit, contract settlement, account, checkpoint, financial and cloud save schemas are unchanged.
- The game stays a standalone HTML artifact with all cinematics and other assets intact. Four new button IDs; all 404 existing IDs, six original worker source strings and account module preserved.

## Measured performance

Actual 0.7K and 0.7L JavaScript/UI scripts, generated workers in Node v24.24.0 VM, mocked DOM/storage/Firebase, native SQLite and CPython test adapters, AMD EPYC 9V74. Ten identical SELECT COUNT(*) FROM payments practice runs.

| Metric | 0.7K | 0.7L |
|---|---:|---:|
| Worker creations | 10 | 1 |
| SQL module initializations | 10 | 1 |
| SQL script imports | 10 | 1 |
| Fresh DB creations | 10 | 10 |
| Explicit DB close calls | 0 (freed by terminating worker) | 10 |
| Identical visible result | yes | yes |

90% fewer initialization/import events, not a measured 90% time reduction. Test adapter elapsed time fluctuated (each native query launches a subprocess); latest run 426.39 ms vs 528.05 ms. Do not infer browser speed from these proxy timings; actual CDN/browser cold and warm timings remain to measure. The preparation test verifies one Python initialization during preparation, none during first execution, and new initialization for the subsequent job. No background network work on startup. Engine memory is bounded by idle expiry and explicit cleanup.

## Verification

300 automated scenarios passed: all 276 prior scenarios and 24 focused Stage 3 checks with actual worker host and native SQLite/CPython adapters. Focused checks cover startup, Q17 valid/invalid alternate datasets, separate submission, disposable SQL mutations, all four code routes, recovery proof, prewarm + immediate run, stale reply/cancellation/timeout, overflow, idle eviction, background cleanup, account isolation, failed/offline prepare, Python Expert and repeated-run benchmark. Legacy transport tests are run in temporary copies with only an envelope adapter, not changed expected results, plus a candidate filename override. All earlier source tests are unchanged. Inline script and generated host syntax checked.

No actual browser WASM, mobile phone, live Firebase or CDN latency test: local Chromium launcher cannot find its binary. No live production deployment. Keep development QA open until actual desktop and mobile testing.

## Reproduce / rollback
From repository root:
- python performance/stage3/build_stage3.py
- node performance/stage3/runtime-tests.cjs
- python performance/stage3/run_legacy.py
See runtime-results.json and regression-results.log.
Open unchanged 0.7K to roll back; no save migration.
