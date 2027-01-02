# NULL//ACCESS Build 0.8D — Immersion & Game Feel
Based on the verified 0.8C Mission Engagement build.

## Player experience
- Every core quest earns one authored fictional field transmission, visible in Mission Control, expanded RELAY, the new mailbox archive and Secure Chat. Existing objectives, payouts and evidence validation remain authoritative. No randomized punishments, new quests or hidden costs.
- A compact non-modal debrief responds to a real settlement (core or bonus). Chapter-completion feedback appears behind the existing cinematic without interrupting it. The player can dismiss, review the caseboard or resume the next operation. Existing settlement toasts retain the actual financial details.
- New evidence receives a subtle accent; motion respects both system and device reduced-motion preferences.
- RELAY answers the latest verified lead and next-step question using authored progress-specific content. No external AI call or player information is transmitted.
- One original ambient looping track and three distinct original UI cues, generated with Sound and encoded as four local MP3s. The soundtrack uses a 1.5-second circular overlap and 30.5-second loop. The confirmation cue is trimmed from the initial cue sheet; the message and unlock cues are independent original generations. The encoded audio assets are about 268 KB combined. Private source WAVs and continuation files are excluded from all repository releases.
- Audio defaults to off, requires an explicit user gesture after reload, uses one lazily-created context and decoded buffers, and offers separate music/effects toggles and volume. Narration ducks music and suppresses cues; cinematics and backgrounding stop playback. Failure or browser denial leaves gameplay and all visual feedback intact.
- Web and mobile service workers cache the four local audio assets for offline playback; the game does not request or decode them during normal muted gameplay. The standalone HTML embeds the same assets. No changes to the existing Python/SQL engine offline limitations.
- All new message/archive visibility is derived from the existing completed quest flags; debriefs and evidence accents are session-only. Device-local audio preferences do not alter save schema or cloud data.

## QA
413 automated scenarios, including 394 prior tests and 19 immersion checks. Prior checks cover campaign, economy, recovery, account/cloud mocked transport, native interpreter adapters, mobile PWA cache and onboarding. New checks cover no audio at boot, real settlement-driven dispatches, no repeat celebration, bonus payment, chapter cinematic, operator switching, opt-in audio, source/context reuse, pause, narration, mute, offline failure, autoplay-block handling and reduced motion.
- Automated Web Audio tests use a deterministic mock context, not physical speaker/audio quality verification. MP3 assets checked with ffprobe and byte-for-byte PWA/standalone mapping. Full mobile device and live Firebase sign-in tests remain for manual QA.
- Core campaign, economy, recovery, runtime broker, persistence, onboarding, account module and the entire 0.8C standalone verified unchanged by baseline hashes.
- Legacy source tests unchanged. Prior Stage 4/5 and mobile fixtures update expected shell assets (8→12 web, 9→13 mobile) and module count (18→19); four cached audio files are the intended difference. The mobile fixture additionally checks all four audio assets are available offline.
- Rebuild: python3 game-src/tools/build_game.py && python3 mobile/stage1/build.py
- Run: python3 ux/0.8D/run_legacy.py; then each of asset-tests, runtime-compat, mobile-tests, stage2-tests, ux-tests, onboarding-tests, engagement-tests and immersion-tests with node under ux/0.8D.
