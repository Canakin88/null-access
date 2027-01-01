# NULL//ACCESS 0.8C — Mission Engagement
Base: 0.8B Interactive Onboarding. Goal: make the existing GHOST story and bonus opportunities understandable without interrupting the terminal or introducing new gameplay gates.

## Changes
- Operation brief explains each of the 20 mission purposes and skills without revealing the solution.
- Home and Finance link to the GHOST caseboard, located inside the existing Tasks screen. Evidence summaries are derived exclusively from completed quests, with future missions locked. Five chapter selectors organize the findings.
- Optional chapter deductions unlock only after all four corresponding quests have been settled. A wrong answer offers feedback and a retry; correct conclusions explain evidence interpretation. Deductions are session-only practice; they neither persist nor affect eligibility, time or money.
- Bonus backlog lists already unlocked unclaimed and claimed objectives, their original rewards, and explicit clue actions. Opening a bonus revisits the actual quest in the terminal. The existing validator and settlement code still govern rewards and prevent duplicate payments.
- Skill milestones derive from verified quest completion. No additional stats or badges are inserted in cloud saves.
- Dedicated responsive styles; no new runtime dependencies, images or required network calls.

## QA
394 automated scenarios (383 prior + 11 mission-engagement). Legacy tests include original full campaign, finance, account/save fixtures, Python/SQL native interpreter adapters, recovery and detective hiring. Focused scenarios cover spoiler gating, actual bonus payout and repeat protection, chapter unlock, optional deducing without state changes, reload, mobile DOM and accessibility markup. Baseline hashes confirm unchanged original modules and 0.8B standalone. The fixture's accounting values are cents (19000 = $190).
- Physical-device layouts and real Firebase sign-in remain manual verification; automation uses simulated DOM and transport.
- Rebuild: python3 game-src/tools/build_game.py && python3 mobile/stage1/build.py
- Test: python3 ux/0.8C/run_legacy.py; then execute each of asset-tests, runtime-compat, mobile-tests, stage2-tests, ux-tests, onboarding-tests, engagement-tests with node from ux/0.8C.
- Release only to the approved mobile-test route, preserving production and older content-hashed assets.
