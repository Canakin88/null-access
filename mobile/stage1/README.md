# NULL//ACCESS — native-mobile roadmap, Stage 1
Baseline is Build 0.7N. This **installable web test** is not an APK, IPA or Capacitor native build yet. Approved platforms: iOS and Android, full offline campaign goal, private native testing via TestFlight and APK. The owner also approved a separate publicly accessible GitHub Pages test folder.

## Build and hosting
Canonical original game: game-src/ and economy/; mobile-specific files are in this folder. Run from repository root:
```
python3 game-src/tools/build_game.py
python3 mobile/stage1/build.py
node mobile/stage1/tests.cjs
```
The output directory is web/mobile-test/. Serve **all files** together from a stable HTTPS directory ending in /mobile-test/. On GitHub Pages publish only that directory as /mobile-test/ in the existing source branch, without replacing any main index, game or Firebase file. Keep production fixed; future updates must alter only the mobile-test directory. A private alternate deployment can use the same folder under the existing owner-only preview Site.
- Planned public test URL: https://canakin88.github.io/null-access/mobile-test/
- Same Firebase project and existing authorized GitHub domain; no new cloud database or cloud slot. Build 0.7 account document remains players/{uid}/saves/campaign07. Do not change rules, alias, account migration, reconciliation or save keys.
- On a new origin, guest local storage is origin-specific. Cloud sync with the same verified account restores existing cloud checkpoint. Save to cloud first and verify revision before switching devices. Do not create a fresh checkpoint if an existing one is expected but missing. Resolve any revision conflict deliberately.
- PWA identity is the stable folder; do not version the URL. Stage 1 display name: NULL//ACCESS — Mobile Test. Browser install instructions and a native prompt when supported. Full-screen standalone only where supported, both orientations, existing mobile nav and safe-area refinement.
- Scope cache to /mobile-test/ and cache exact SHA-256-verified static release files. Navigation uses actual online request, respects explicit hosting denial, falls back to verified shell if network throws. Service worker waits for older clients to close, rather than automatically interrupting code editing. First visit online; game shell 630 KB; optional all six films 307,129 B. Explicit film download button; each successful full file verified with SHA-256, retry missing files. No Firebase, authentication, third-party runtimes, user data, POST or Range requests cached.
- The mobile build intentionally retains web game/account JS, CSS, icons and all chapter media byte-for-byte. No rule, save schema, mechanics or runtime change. Local browser storage may be evicted. Python/SQL full offline, native sign-in, native packaging, signing and real-device validation are **not** complete.

## Regression matrix
| Scenario | Baseline | Candidate | Evidence |
|---|---|---|---|
| Campaign, finance, academy, hints, Python/SQL and account | 300 prior assertions | 300 re-run on unchanged baseline game/account assets | legacy-results.log, runtime-results.log; synthetic DOM, native CPython/SQLite adapters, mocked Firebase/worker |
| Prior film, motion and cache | 25 checks | 25 re-run on 0.7N; candidate film bytes and game unchanged | prior-asset-results.log |
| Mobile install UI | basic manifest | prompt, manual instructions, installed status, dialog focus | 31 new focused tests |
| PWA shell / video cache | basic cache | hash verification, online auth handling, network failure fallback, explicit download, scope-safe isolation | results.log |
| Deterministic output | 0.7N build deterministic | rebuild same hashes | verified local |
| Device PWA install, touch, sign-in / sync, iOS and Android | not tested on device | pending real device | manual QA below |
| APK / signed iOS | not applicable | Stage 2+ | not produced |

## Device acceptance checklist
1. Open test URL from Safari on iPhone; Share → Add to Home Screen, Open as Web App if offered, Add. Android Chrome menu → Install app / Add to home screen. In installed app, verify icon, title, no extra browser chrome where supported, orientation and navigation.
2. Open Mission Control → Install / app settings. Verify shell status Ready; download films, verify 6/6. Test open app offline after first visit and view downloaded films. Python/SQL runtime offline is not expected at Stage 1.
3. Sign in with existing Google account; confirm correct alias, revision, mission number, cash and evidence. Save to cloud now; after sync, reopen on second device. If conflict/missing checkpoint, stop and export backup.
4. Complete a mission, test terminal autocomplete, Python, SQL, bank, academy; rotate portrait and landscape and test keyboard input, controls and safe-area. Confirm existing root URL unchanged.
5. Report browser and device, instalability, exact errors, and whether offline shell/film/actual cloud-save works. Android APK and TestFlight are scheduled for later stages.

## Next stages
2. Capacitor scaffold and reproducible package configuration (Android SDK/Gradle, iOS Xcode); shared web assets; native WebView lifecycle and system bars. No new credentials until needed.
3. Offline coding: vendor verified pinned Pyodide and sql.js WASM/JS and necessary stdlib under compatible licenses; local bundled assets and real-device runtime/memory/timeout checks. Preserve validation and fictional training scope. Clear remaining network dependencies; explicit full-offline and reconnect acceptance.
4. Native Firebase auth via platform-appropriate Google flow and existing project/mobile registrations; verify same Firebase user and same campaign07 slot, offline-safe local storage and conflict behavior. Never embed signing or service-account secrets.
5+ UX/device QA, packaging, signed distribution in APK and TestFlight, later store submission only with owner approval.

Rollback: revert only the dedicated /mobile-test/ folder commit or restore previous mobile assets. The original development release and production root are unaffected. Close installed app and reopen to pick up a new worker; do not clear app storage without verifying cloud save/export first.
