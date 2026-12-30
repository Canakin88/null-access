# Build 0.7E — Terminal completion, editable mission Python and cinematic films

## User-facing changes
- Type a partial command, directory, file path, Python script name or supported SQL keyword/table/column. Completion is context-aware: Tab accepts, arrow keys select, Escape dismisses, Ctrl+Space opens, touch taps insert. Enter runs the text; suggestions themselves never execute. Deliberately no proof-token or search-value autocomplete; hidden and locked case files are not suggested unless intentionally requested/unlocked.
- Code Studio → Mission Python files exposes all eight pre-existing terminal Python scripts (Q7, Q9, Q10), each with original commented code, syntax highlighting, input data, run, save, restore, and terminal command shortcut. The terminal and File Explorer use the same sources at /code/python. Default terminal execution uses the existing Pyodide CDN in a separate worker; unmodified original scripts retain explicitly labeled offline/runtime-load simulation fallback. Modified scripts and explicit python --live require the real runtime. Code Studio's Run Python always uses live execution. Arbitrary trials do not earn mission credit unless the reference report matches all required datasets and the active quest's prerequisites. Standard and Assisted check two datasets, Expert checks three; no real records or credentials go to the worker.
- Eight source drafts (max 4,000 characters each, 12,000 total) are optional in the existing studio checkpoint object. Existing saves retain their shape if no edits exist. Account switching/stopping/edits cancel in-flight scripts; reset and checkpoint restore semantics remain. No Firestore rule change.
- Five chapter introductions plus final resolution now have real, compact, silent 8-second H.264 motion-graphic MP4s, made from our original 0.7D generated art atlas with slow camera motion, two shots, title bars and fade cuts. This is animated illustration, not full AI character-animation video. Clips are embedded in the HTML (409,512 Base64 characters), without remote video downloads or soundtrack. Silent playback, native controls, text captions, optional device narration, reduced-motion still and fallback, replay from Settings. Opening's original four illustrated narrated scenes remain. Autoplay and TTS depend on device/browser policy.

## Regression evidence
| Suite | Pass |
|---|---:|
| Stage 4E focused (simulated UI/worker transport, native Python, ffmpeg decode) | 13 |
| Adapted Stage 4C campaign integration (early terminal scripts explicitly offline for synchronous original fallback) | 31 |
| Stage 4D experience on 0.7E | 12 |
| Account regression on 0.7E | 16 |
| Banking | 29 |
| Financial distress | 36 |
| Stage 4C native runtime | 20 |
| Stage 4D challenge/native runtime | 13 |
| Total | 170 |

No duplicate HTML IDs (333). All 8 new original scripts executed against 3 independent fictional datasets in native Python (24 runs) and their worker protocol exercised via a native adapter; all 6 MP4s were probed and decoded with ffmpeg, one still inspected. Browser DOM, speech and Firebase are fixtures; no live mobile or browser WASM/audio playback QA claimed. User should check the existing private test URL on their real phone and desktop. No production or Firebase rules changed.

## Build / test
- `python missions/stage4e/build_stage4e.py` patches exact 0.7D (SHA 33905beb1b98d5e959c1b60a5f8c6e3225bfc43f) to produce the single HTML. The JSON packs contain the generated script and film data, no external media requests.
- Regenerate packs: `python missions/stage4e/build_script_library.py`, `python missions/stage4e/build_films.py` (ffmpeg + DejaVu fonts, original 0.7D atlas Base64 source).
- `node missions/stage4e/experience-tests.cjs`; `node missions/stage4e/campaign-regression.cjs NULL_ACCESS_Build_0_7E.html`; `node missions/stage4e/prior-experience-regression.cjs`; `node economy/live/account-regression.cjs NULL_ACCESS_Build_0_7E.html`; `node economy/bank-tests.cjs`; `node economy/distress-tests.cjs`; `node missions/stage4c/runtime-tests.cjs`; `node missions/stage4d/challenge-tests.cjs`.
- QA build blob SHA 4f2d401e626cd74f449f539c363b23fc0d7a3e83; original 0.7D file remains intact. To roll back private test, use prior saved version rather than clear user progress.

## Known boundaries
- The separately requested full offline edition remains future work: live edited Python and SQL/WASM require runtime libraries; downloaded HTML does include the films and can simulate unmodified early scripts without internet.
- Private preview retains the existing URL and browser origin; Firebase sign-in should be tested only on an authorized origin. No public production deployment.
