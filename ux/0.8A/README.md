# NULL//ACCESS 0.8A — UX Foundation
Base: 0.7N mobile Stage 1. Test only; production game root untouched.

## Player-facing changes
- All 20 quests have progressive objective-specific hints. The terminal, objective card and RELAY use one hint cursor; it resets on completion of each objective and on reload. Previously stored mission-wide hint counts are preserved but do not skip the ladder.
- Active mission cards use the same net contract reward quote (before scheduled weekly bills); locked quests display gross rewards. Completed quests display "Core reward received" while available bonus objectives remain accessible.
- Settlement notification and terminal output explain the actual net reward, operating payments, loan payments and wallet movement using the existing ledger.
- RELAY begins collapsed for new/unspecified preferences, and existing explicit preference is retained. RELAY and notification strip are both in normal document flow. Latest settlement retained alongside new bonus alert; all alerts remain in Activity.
- Persistent Resume button routes to active quest, Code Studio for a coding objective, or appropriate finance view when needed.
- No change to validation predicates, reward calculations, data schema, authentication, cloud-saving or cinematic assets.

## QA
Final candidate: 370 automated scenario checks passed (254 legacy; 25 asset/cinematic; 24 runtime; 31 mobile; 22 performance/save/finance; 14 new UX). Includes seeded banking and distress simulations, complete campaign, guest load, simulated account/cloud tests and native CPython/SQLite adapters. These are not physical-device or live Firebase tests. CSS overlap verified structurally; live visual check remains required. Old 0.7N HTML and local original mobile index/account file hashes unchanged. 
Rebuild: python3 game-src/tools/build_game.py then python3 mobile/stage1/build.py.
Focused UX checks: node ux/0.8A/ux-tests.cjs.
The versioned mobile distribution is web/0.8A-mobile; publish only its changed index, worker and hashed game assets under mobile-test/. Keep previous hashed assets.
