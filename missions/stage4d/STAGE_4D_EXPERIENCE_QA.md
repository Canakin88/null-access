# NULL//ACCESS — Build 0.7D: difficulty, RELAY and cinematic story

## Changes
- Assisted / Standard / Expert campaign modes: weekly costs $650 / $850 / $1,050; contract operating-fee multipliers 0.75 / 1 / 1.35. Mode is locked after financial activity to protect accounting; guidance remains adjustable independently. Expert requires a third independent dataset on the live recovery and core coding challenges. Assisted offers command suggestions.
- Quest 2 part 2: read the access log, filter failed authentication attempts, identify an account with repeated failures, then submit that account. The failed-row filter is accepted by validation; the older account search route stays compatible. No answer is disclosed by the new mission prompt.
- RELAY, a compact, collapsible mission assistant with original generated portrait, authoritative objective and current progress, quick hint and command assistance, optional device-native spoken objectives, and captions. Mobile defaults to compact presentation.
- Four illustrated opening scenes, with playback, previous/next, pause, skip, narration and timed visual fallback. Replay through Settings; existing progress is not reset. Existing chapter and final cinematics remain.
- ImageGen-created original four-panel atlas compressed as a 1360×765 WebP; embedded in standalone HTML, no external artwork dependency. Speech uses the browser Web Speech API, not an external AI voice service; availability and voice differ by device. Automatic narration is opt-in. Captions are always available.

## Preservation and deployment
The generator patches the verified 0.7C source. Existing save keys and campaign data, account and Firebase logic, terminal, financial systems, and earlier game features remain. No production deployment or Firestore rule changes. The private development preview retains its prior URL so the browser origin and local progress remain the same. Authentication on the private preview is not a substitute for the authorized GitHub deployment.
 
## Automated verification
| Suite | Passed |
| --- | ---: |
| `node missions/stage4d/experience-tests.cjs NULL_ACCESS_Build_0_7D.html` | 12 |
| `node missions/stage4d/challenge-tests.cjs` | 13 |
| `node missions/stage4c/integration-tests.cjs NULL_ACCESS_Build_0_7D.html` | 31 |
| `node economy/live/account-regression.cjs NULL_ACCESS_Build_0_7D.html` | 16 |
| `node economy/bank-tests.cjs` | 29 |
| `node economy/distress-tests.cjs` | 36 |
| `node missions/stage4c/runtime-tests.cjs` | 20 |
| Total | 157 |

Experience tests simulate DOM, worker, speech, and mobile-mode events. Coding tests execute solutions using native CPython and SQLite behind Worker protocol adapters, including all three Expert datasets, without relying on fixed answers. The integration suite completes campaign settlement with coding proofs and tests older save compatibility. Account tests use a Firebase mock. HTML IDs were checked for duplicates. These checks are not a full live browser or on-device QA pass; actual speech, mobile visual layout, and browser WASM runtime need a live smoke test.

## Live smoke test checklist
1. Open the private preview on desktop and phone; confirm version 0.7D and previous progress.
2. On a new campaign, choose a difficulty. On an existing campaign, confirm Guidance can be changed without modifying economics.
3. Replay the cinematic: play, skip, pause, advance, read captions, and listen if supported.
4. Open Quest 2 and complete the failed-authentication filter; verify the objective progress and reward.
5. Check RELAY collapse/expand, Speak, automatic voice opt-in, terminal/editor input, orientation, and touch targets.
6. Verify real browser Python / SQL execution in Standard and Expert, save, reload, and confirm progress. Test Firebase only on an authorized origin.

Development build: NULL_ACCESS_Build_0_7D.html
Verified Git blob: 33905beb1b98d5e959c1b60a5f8c6e3225bfc43f
