# NULL//ACCESS — Build 0.7A.2 (Cyber atmosphere and network map)
Development-only iteration on the verified Stage 4A build, SHA cdf687131697c28aa53bc1c5db85dadec6283436. Both builds remain separately available.

## Implemented
- Mission Control includes a responsive dotted world-map schematic between the mission continuation card and dashboard metrics.
- Five fictional nodes map directly to the real campaign's five four-mission chapters. Active, secured and locked status is derived from existing save state, never from a network feed. Selecting a node is presentation-only; the existing chapter board opens for accessible chapters, and locked chapters cannot be opened through the map.
- Subtle background grid, theme-aware cyber glows, terminal scan texture, network arcs, active-node pulse and moving scan effect. Existing wallpaper, theme, reduced-motion and forced-colors controls retained. No added image assets, requests, timers or save keys. Canvas draws once at boot and again only when chapter state changes; mobile and keyboard controls use semantic buttons.
- Map geometry is an original deliberately schematic illustration, not accurate geography, live locations, real hosts or external network data. No third-party artwork or dependencies were added.

## Automated checks
```sh
python ui/build_stage4a2.py
node tests/regression.cjs NULL_ACCESS_Build_0_7A2.html
node ui/foundation-tests.cjs NULL_ACCESS_Build_0_7A2.html
node ui/network-map-tests.cjs NULL_ACCESS_Build_0_7A2.html
```
- Baseline 0.7A: 16/16 original regression and 17/17 foundation cases passed.
- 0.7A.2: 16/16 original regression, 17/17 existing foundation, 12/12 new network map cases passed (45 total; simulated DOM/Firebase & Canvas2D spy).
- Static markup validation: 5 map nodes; unique IDs; all 16 apps preserved; no dangling navigation or label references.
- Source comparison against 0.7A: mission definitions/rewards, contracts/upgrades, runtime worker, story text, expense function and entire account module unchanged.
- Actual map painting rendered into a bitmap with the execution environment's preinstalled @napi-rs/canvas and visually inspected at 920×390 (fresh and partially completed chapters). HTML control placement, browser responsive reflow and physical mobile-device rendering were not verified: the local Chromium executable was unavailable.
- No production deployment. No economy model changes.

## Manual checks
Open the downloaded HTML in a real browser as a guest. At desktop and mobile widths, confirm the map appears directly below the current mission and does not obstruct the primary Continue button. Click each node, inspect its progress, verify locked chapter cannot open, and finish a chapter to observe map progression. Check keyboard focus, 150% text, reduced motion and all three desktop themes. Actual authentication / cloud sync tests require authorized HTTPS origin, as with the previous build.

## Reversibility
The previous 0.7A build is unchanged. The new build is generated with build_stage4a2.py from verified 0.7A; remove or skip the map integration by using the existing 0.7A file. No data migration is needed. Guest local storage is origin/file dependent.
