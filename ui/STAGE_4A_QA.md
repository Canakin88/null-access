# NULL//ACCESS — Build 0.7 Stage 4A (UX/UI foundation)
Development-only. Base: original Build 0.6.1 HTML blob 7699df0cda0d113917417cfee70be9470c8dd483.

## Delivered
- Three-column desktop workstation: five primary destinations, focused mission context, compact wallet/calendar/quest HUD, persistent open-app taskbar.
- Mission Control with one current mission, campaign progress, upcoming weekly operating expense, quick access, and GHOST investigation.
- Current quest brief, actionable objectives, status labels, progressive opt-in hints, bonus revisit, and five chapter filters. No changes to mission predicates or rewards.
- Searchable launcher for all 16 applications, notification center, floating/draggable/resizable windows, snap left/right, maximize/restore, minimize, close and dock.
- Dedicated mobile full-screen application experience, bottom navigation, terminal command-history/completion and punctuation buttons, code insertion shortcuts; no floating on narrow/coarse-pointer screens.
- Semantic controls and dialog labels, keyboard focus indicators, skip-to-workspace, explicit progress semantics, text scale (100/115/130/150%), reduced motion (including Matrix canvas), pausable ticker and forced-colors foundation. Tab navigates by default; optional indentation with Escape to exit.
- Existing theme/wallpaper settings retained. Display settings stored separately per device; campaign/cloud save schema unchanged. Existing cinematic content and native Matrix animation preserved.

## Boundary
No new bank, rental, distress, or bankruptcy mechanics integrated into gameplay in 4A. Approved Stage 1–3 economy models remain independent development modules. No production deployment, Pages settings, Firebase configuration/rules, existing game filename, or save keys changed.

## Reproduce
From repository root using Python 3 and Node 18+:
```sh
python ui/build_stage4a.py NULL_ACCESS_Build_0_6_1.html NULL_ACCESS_Build_0_7A.html
node tests/regression.cjs NULL_ACCESS_Build_0_7A.html
node ui/foundation-tests.cjs NULL_ACCESS_Build_0_7A.html
node economy/bank-tests.cjs
node economy/distress-tests.cjs
```
The generated HTML is self-contained except for the original live Python/SQLite and Firebase SDK downloads.
The test-only fixture hook is never present in the shipped HTML.

## Automated QA
| Check | Result |
|---|---|
| Account, cloud save and game regression (mock DOM/Firebase) | 16/16 pass |
| New interface behavior (mock DOM/Firebase) | 17/17 pass |
| Independent bank model suite | 29/29 pass |
| Independent distress model suite | 36/36 pass |
| Static markup | Unique IDs; no dangling navigation or label references; same 16 apps |
| Source preservation | Mission definitions, contracts/upgrades, story text, expense function, worker source and entire account module unchanged |

No actual browser binary was available in the selected execution environment. This is not a claim of completed visual rendering, screen-reader certification, live authentication, live Python/SQL, or device testing. Those checks must be conducted on a development preview before approving integration/release.

## Manual development-preview checklist
1. Download the standalone file from the development branch for guest testing, or serve it at a separate test origin. The production URL remains Build 0.6.1.
2. Desktop (1366×768 and 1920×1080): check dashboard, applications, switching, dock, resize/drag/snap/maximize/minimize. Confirm header and window controls remain reachable.
3. Mobile Safari and Chrome; portrait (320–430 CSS-px) and landscape: check bottom nav, Terminal Run keyboard, Mission details, code keyboard, menu and modal.
4. Keyboard-only: Tab reaches each control; skip link works; dialog closes via Escape; focus returns; reduced motion and 150% text remain usable; test OS display settings/high contrast and screen reader.
5. Play the first two quests, revisit an unfinished bonus; verify progress and wallet, then reload. Filter each chapter and confirm locked quests cannot start.
6. Using a development origin authorized in Firebase and a disposable test account, exercise sign-in, migration, manual/automatic save, desktop/mobile synchronization, sign-out/conflict flow. Never migrate the only copy of production progress into an isolated test origin.
7. With internet access, execute new Python and SQL code against the original fictional datasets and verify valid, invalid and error paths.
8. Check opening, chapter and final cinematics with motion on/off. Verify final hire objective and financial report on a disposable complete-campaign save.
9. Confirm no horizontal document overflow at 320px, 390px, landscape, 1366px and 150% text size; check contrast of all three themes and actual screen-reader announcements.

Save compatibility: the existing keys and cloud schema are retained. Browser guest saves are origin-specific; a locally downloaded file will not automatically read production-site storage. Device presentation preferences are deliberately independent of the cloud checkpoint.
