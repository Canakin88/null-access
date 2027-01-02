# NULL//ACCESS 0.8E — Accessible Workspace & Mobile Release Quality
Base: 0.8D Immersion & Game Feel. Player-facing accessibility, mobile ergonomics and update reliability. No new missions, economic rules or cloud schema.

## Workspace
- Device-local high-contrast palette (standard visual theme remains default); visible focus treatment, navigation selection outlines and terminal warning/error colours.
- Focus mode in Terminal and Code Studio: hide the decorative signal ticker and desktop context column, without hiding navigation, wallet, notifications, RELAY, hints or mission buttons. No effect on other applications. On mobile the header scrolls with the workspace in focus mode.
- Terminal output controls: follow (on by default), pause automatic scrolling, jump to latest without changing follow, wrap (existing default) or preserve wide output columns. Clear input erases only the unsent draft and dismisses suggestions. Never runs a command. No change to execution, validators or history; the existing bounded log remains.
- Display choices are validated, stored on this device only, restored on reload and reset by Reset display preferences. Focus mode controls are synchronized.
- Mobile build label visible, header actions wrap, controls maintain touch target sizes, short landscape/keyboard viewport allows navigation to scroll instead of covering the editor. No forced orientation or installation.

## Mobile installation and update
- App/offline settings includes Check for update, an offline/ready/installing/error status and safe save-close-reopen guidance. No automatic reload, skipWaiting or forced activation.
- New mobile service worker may copy a same-scope cached asset from an older release only when SHA-256 matches the new expected bytes. Existing cached films survive upgrades; uncached films are not fetched at install. Corrupted/foreign-scope entries never reused. Old caches removed only on activation.
- Existing app identity/scope/install path, local data and Firebase remain untouched. Account/SQL/Python online limitations remain as before; no claim of fully offline coding.

## Validation
426 automated scenarios (413 prior + 9 accessibility and output controls + 4 mobile update scenarios). Prior regression tests cover full campaign, economy, account/cloud mock transport, native CPython/SQLite adapters, onboarding, optional bonuses, evidence, audio, scoped offline storage and performance. New scenarios cover preference defaults, reload/reset, invalid fields, focus scope, actual terminal command execution and completion, output follow/jump, draft protection, semantic markup, verified cache reuse/retention, update detection, offline and failure recovery. Core modules and prior standalone verified via hashes. Tests use simulated DOM, workers and Firebase, with native interpreter adapters rather than real browser WASM. Physical mobile layout, screen-reader use, real-login and real network cache handover still need manual QA.
Rebuild: python3 game-src/tools/build_game.py && python3 mobile/stage1/build.py.
Run legacy suite with python3 ux/0.8E/run_legacy.py, then asset-tests, runtime-compat, mobile-tests, stage2-tests, ux-tests, onboarding-tests, engagement-tests, immersion-tests, accessibility-tests with node under ux/0.8E.
Publish only changed files under mobile-test/; preserve prior hashed assets and production root.
