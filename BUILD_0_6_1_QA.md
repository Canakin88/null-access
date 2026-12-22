# NULL//ACCESS — Build 0.6.1 development handoff

The development build is a separate, standalone HTML file. The stable index.html and NULL_ACCESS_Build_0_6.html are unmodified. It is an incremental upgrade of Build 0.6 (original blob be155aa74447e97d239f1e971d962b0ec5082b77), not a new game.

## Configuration and deployment (owner action)
1. Open Firebase Console → project null-access → Build → Firestore Database → Rules.
2. Copy the complete contents of `firestore.rules` to the editor. Review and click **Publish**. These rules replace the initial deny-all policy and allow only verified owner access. If the project already contains unrelated production collections, do not replace their rules without reviewing them. This build assumes the new dedicated game database.
3. Confirm Authentication → Sign-in method has Google and Email/Password enabled. Settings → Authorized domains must include canakin88.github.io. The web app SDK configuration supplied by the project owner is embedded in the HTML (public client configuration, not service account credentials).
4. Review the development branch. When ready, merge the separate development files into main (or upload only the new HTML file and rules/docs; do not overwrite index.html). Your existing GitHub Pages site will then serve the beta at:
   https://canakin88.github.io/null-access/NULL_ACCESS_Build_0_6_1.html
   This URL becomes usable only after the new file is deployed by GitHub Pages. Do not change the Pages publishing branch to the dev branch unless you intentionally want to switch the whole site.
5. Open that URL in a full HTTPS browser, not GitHub's raw HTML viewer or a file preview. Play as guest, or click ACCOUNT · GUEST in the header or Manage account & cloud saves in Profile.
6. Do not add analytics, privileged service account keys or custom server credentials to this public repo.

## Account / save behavior
- Guest data keeps the original keys: nullaccess_v05_save, nullaccess_v05_studio, nullaccess_os06_prefs. Progress stored on the same origin can be copied into a new account.
- Email registration sends verification email. Passwords must be at least eight characters for new accounts. Login, verification resend/check, password reset and sign-out are supported. Google uses Firebase's popup sign-in (no Gmail scopes). On restricted mobile browsers, open in Safari/Chrome and allow popups or use email/password. Cross-origin Google redirect is not enabled on this GitHub Pages build.
- The alias is unique case-insensitively (stored lowercase; 3–20 letters, digits, underscore or hyphen) and permanent. Six built-in avatars; avatar can be updated. Profiles are private, and alias reservations cannot be listed or read by clients.
- The first checkpoint asks to copy the existing guest campaign or start fresh. The guest save remains intact. An existing account restores its cloud checkpoint rather than importing a different guest save over it.
- Owners get a private profile at players/{uid} and one campaign checkpoint at players/{uid}/saves/campaign. Alias reservation is atomic with profile creation at aliases/{alias}. Email/password/auth tokens are never stored in these collections.
- Checkpoints include campaign money, quest states, evidence, bonuses, expense and transaction history, editable Python/SQL, theme and wallpaper. Cached account data uses separate UID-scoped browser keys. Session-only terminal display, shell working directory, currently floating windows and transient runtime state are reset upon operator switch. Saved data from a different domain/device cannot be migrated automatically unless it was cloud-saved or moved to the same origin.
- Edits checkpoint locally, then synchronize automatically after a short debounce (2.5 seconds, maximum ~12 seconds under continuous editing). Manual save is available. Offline/pending status is explicit; retry occurs on connection restoration and periodic intervals. A cloud transaction checks the expected revision. Conflicts offer cloud copy, local copy, or export. No silent overwrite on a detected conflict.
- Account checkpoint size limit is 200 KB UTF-8. Oversized snapshots are kept locally when storage allows and can be exported as JSON; cloud refuses them. JSON export is a recovery artifact, not currently an in-game import feature. Browser storage may be cleared or limited; cloud sync must succeed for cross-device access.
- Local account caches are retained on the browser for offline recovery and are not encrypted; use a trusted device/browser. Cloud profiles/saves are private. Account deletion, alias renaming, provider linking, trusted server-side leaderboard scoring and public profiles are not implemented. Future leaderboards are default-denied in rules; client game scores are not authoritative.
- The prior Python/SQL worker is unchanged, as are all 20 quest definitions, expenses, rewards, Matrix story and OS feature code. Running user-entered Python or SQL is opt-in. The sandbox game does not contact real target systems.

## Tests executed
- Node syntax checks on both actual inline scripts: pass.
- Original Build 0.6 baseline guest Quest 1 in simulated DOM: pass.
- `node tests/regression.cjs`: 16 scenarios passed in a deterministic simulated DOM with a mocked Firebase SDK. Includes guest economy, all three save components, verification, private profile, case-insensitive alias, guest migration, autosave, reload, second-device recovery, conflict handling, offline save, sign-out restoration, account isolation, corrupted save, storage failure, and source invariants. This is not a real browser or backend test.
- The original Pyodide/SQL.js worker source, original quest definitions, Matrix story data and weekly operating expense function are byte-identical to Build 0.6.
- Actual Chromium invocation failed because the browser executable is missing in the development environment. The Firebase Emulator and SDK packages are not installed. Live Google sign-in, email delivery, rules evaluation, Pyodide/SQL.js runtime downloads, full campaign playthrough and actual mobile UI remain unverified.

## Optional local Firestore emulator test
From a local Node development checkout (not the deployed Pages site), install the dependencies:
```sh
npm install --no-save firebase @firebase/rules-unit-testing firebase-tools
npx firebase emulators:exec --config firebase.dev.json --project demo-null-access --only firestore "node tests/firestore-rules.mjs"
```
The 27 prepared authorization/schema assertions exercise verified profile creation, atomic unique alias reservations, private owner access, denial of anonymous/unverified/other users, revision increments, 200 KB rule limit and denial of client leaderboard writes. The demo project ID and emulator-only safeguard prevent tests from touching real player accounts. This test file has been syntax checked, not yet executed.

## Live beta checklist
- [ ] Guest: open both story screens, complete Quest 1, edit both code files, change theme; reload.
- [ ] Create email account; verify email; create alias; migrate guest; confirm quest count, wallet, evidence, both code files and theme match guest.
- [ ] Play next mission; manually save then make another edit and wait for cloud saved indicator; reload.
- [ ] Sign into the same account on mobile/another browser; verify the newest revision and editor contents.
- [ ] Edit different checkpoints on both devices; verify stale revision leads to conflict prompt, never silent overwrite.
- [ ] Sign out and confirm guest campaign remains separate. Sign in with a different account and confirm no cross-account data.
- [ ] Try a duplicate alias in a second account; it should be rejected.
- [ ] Run Python and SQL in Developer Studio; close/float apps on desktop; navigate mobile portrait and landscape, review cinematics.
- [ ] Validate rules using the emulator before inviting public players.

Rollback: leave main as-is until review. If the new file is deployed, the original Build 0.6 remains accessible; remove only the 0.6.1 file from main to withdraw the development build. Do not remove the cloud rules after players have accounts unless intentionally disabling cloud access; that would prevent access to their saves.
