# NULL//ACCESS 0.8B — Interactive Onboarding
Base: 0.8A UX Foundation. Scope: first-player experience; unchanged campaign, economic engine, save format, Firebase module, runtime, films and original mission validators.

## Player flow
1. New operator sees existing illustrated opening and Chapter I film. Final illustrated scene offers Guided or Independent training. Expert defaults to Independent; training preference is separate from financial difficulty. Skip introduction uses the default/current choice. Both routes open the real terminal, with no tutorial reward/cost.
2. Guided mode teaches three real Quest 1 objectives (directory, file list, note) and three Quest 2 objectives (read log, filter failed rows, report evidence). Every lesson explains what a command does, displays the syntax, and offers Insert command. Insert never runs the command or replaces a nonempty draft; the player presses Run. The final proof value is not given.
3. Successful validation, not UI clicks, advances the lesson. Unfinished objectives are inferred from existing flags, so reload works and incorrect commands do not change the rules. On Quest 2 settlement an optional graduation card points to the Academy and investigation.
4. Independent mode hides the in-terminal training; normal hints, reference and RELAY remain available. Settings and the early home guide can toggle it at any time. Preference is device-local; existing players beyond Quest 2 are not rerouted. Replaying the opening is purely cinematic.
5. Original guest/account saves, historic campaign finance and code drafts are unchanged. No new cloud field.

## QA
383 automated scenarios (370 existing + 13 onboarding). The former Stage 2 equality fixture explicitly aligns the baseline view to Terminal before comparing checkpoints; this accounts for the intentional first-run route. Modular web-asset fixture asserts 17 source modules instead of 16 because the onboarding module was added. Both changes are scoped to the tests, not game mechanics.
- Final scripts: `python3 ux/0.8B/run_legacy.py`; `node ux/0.8B/{asset-tests,runtime-compat,mobile-tests,stage2-tests,ux-tests,onboarding-tests}.cjs` individually.
- Browser rendering on the actual candidate and physical devices still require live checks; no local Chromium binary installed. Firebase tests use mock transport and native interpreter tests use CPython/SQLite adapters.
- Original 0.8A build, mobile shell, core campaign, finance, save and account files verified byte-identical by baseline-hashes.txt.
- Rebuild: `python3 game-src/tools/build_game.py && python3 mobile/stage1/build.py`. Artifacts `NULL_ACCESS_Build_0_8B.html`, `web/0.8B`, `web/0.8B-mobile`. Publish only changed files under the approved mobile-test route, retaining previous immutable assets. Production root unchanged.
