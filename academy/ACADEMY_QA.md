# NULL//ACCESS 0.7H — Academy expansion (before performance Stage 3)
Date: 2026-12-30. Candidate blob `299c37eefaa6dbe7c5b0e49be106b1f2897eb978`; baseline 0.7G blob `40e1ecbd5a88dcf65f4b78fc1ed7bbed943d80dc`. Non-destructive development-branch artifact. No production deployment.

## Features and scope
- 48 original lessons: 24 Python, 24 SQLite SQL. Three levels per track (8 lessons per level). Each lesson has an explanation, three instructional points, syntax, runnable example, reference output, common mistake, exercise starter, two hints, and revealable worked solution.
- Search across levels, track/level filtering, previous/next, progress indicators, mission-relevant recommendations. Terminal, Command Dictionary, Code Studio links and Academy shortcut in Code Studio.
- Dedicated syntax-highlighted editor with separate temporary example/exercise drafts, keyboard shortcuts, explicit reset, stop, error/status feedback. The initial data is a fictional CSV, JSON and Base64 text file for Python; SQL has events, operators and devices with keys and constraints. Every run gets a fresh worker and data. SQL checks the final result set (typed values, row order and column count; the aliases lesson also checks column name). Python checks printed output. Checks are educational fixed-data checks, not a secure or generalizable code assessment; the campaign retains its existing mission validation.
- Practice exercises give no money, do not advance virtual days or missions, and never overwrite Studio or mission scripts. No schema or Firestore rules changes. Completed exercise IDs store under `nullaccess_academy_v1:guest` or per authenticated operator UID; not synchronized to cloud or across devices. Editing drafts stay in the session. Profile progress is isolated from guest and other accounts. References work offline; live code requires the existing CDN runtimes, and no synthetic output is presented as an executed run.
- Lazy Academy initialization and no execution worker until Run; reference content increases single-file HTML from 894,798 bytes to 983,973 bytes (89,175 bytes, ~10%). Runtime reuse is intentionally deferred to Stage 3.

## Verification
| Suite | Result |
|---|---:|
| Stage 4E experience | 13 passed |
| Campaign | 31 passed |
| Prior Stage 4D experience | 12 passed |
| Account (simulated Firebase) | 16 passed |
| Banking model | 29 passed |
| Financial distress model | 36 passed |
| Native interpreter/worker | 20 passed |
| Stage 4D interpreter/worker | 13 passed |
| Stage 2 save/performance compatibility (same assertions targeting 0.7H) | 22 passed |
| Academy focused (simulated DOM, native worker adapters) | 20 passed |
| Total regression scenarios | 212 passed |
| Native reference code runs (examples and solutions) | 96 passed |
| Academy solutions run through actual worker protocol with native adapters | 48/48 passed (included in focused suite) |

Static: 383 unique HTML IDs, both inline scripts and dedicated worker parse. Existing mission definitions, campaign worker sources, cinematics and account module byte-identical. The focused tests check browse/search/navigation, draft switching, hints, answer checks, output limits, stop/late response rejection, offline/error states, session refresh, save isolation, mobile-mode fixture, and database reset. Prior Stage 2 assertions including 1,500-command stress, cross-version saves, cloud conflicts and bankruptcy rollback also pass.

A headless Chromium launch was attempted, but the local browser launcher could not start a browser. Actual browser layout, touch, live CDN/WASM loading, and live Firebase were not verified. Native CPython/SQLite validation and simulated DOM/mobile tests are not substitutes for real browser QA. Actual reference SQL query-plan text can vary by SQLite version. No external user data or account accessed during tests.

## Reproduce
From repository root:
```sh
python academy/build_academy.py
node --check academy/academy-worker.js
node academy/academy-tests.cjs
node missions/stage4e/experience-tests.cjs NULL_ACCESS_Build_0_7H.html
node missions/stage4e/campaign-regression.cjs NULL_ACCESS_Build_0_7H.html
node missions/stage4e/prior-experience-regression.cjs NULL_ACCESS_Build_0_7H.html
node economy/live/account-regression.cjs NULL_ACCESS_Build_0_7H.html
node economy/bank-tests.cjs
node economy/distress-tests.cjs
node missions/stage4c/runtime-tests.cjs
node missions/stage4d/challenge-tests.cjs
# Stage 2 compatibility using existing assertions, changing only candidate path:
sed "s/variant==='baseline'?'F':'G'/variant==='baseline'?'F':'H'/" performance/stage2/profile_stage2.cjs > performance/stage2/profile_academy_temp.cjs
sed "s@require('./profile_stage2.cjs')@require('./profile_academy_temp.cjs')@" performance/stage2/stage2-tests.cjs > performance/stage2/academy_compat_temp.cjs
node performance/stage2/academy_compat_temp.cjs
rm performance/stage2/profile_academy_temp.cjs performance/stage2/academy_compat_temp.cjs
```
Raw output: regression-results.log. Example/solution outputs are generated from original authored code with local CPython and SQLite during the build. Rollback: use unchanged 0.7G; campaign and account schema/storage keys are unchanged. Academy progress uses a separate local key ignored by older versions.
