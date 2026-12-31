# NULL//ACCESS Build 0.7J — Evidence Guidance

Source: Build 0.7I (unchanged). Development only; no production deployment.

## Changes

- Quest 16 Part 2 and file evidence quests 11, 12, 15, 16 and 20 now validate the actual matching evidence line, rather than a prescribed command string.
- Players must still read the correct case, display its evidence line with grep and submit the correct identifier. Coding quest proof gates remain intact.
- Quoted phrases, relative/absolute file paths, literal case-insensitive matching, -i/-n/-F/-w and corresponding supported long flags work in the simulated terminal. This is not a full Unix shell or regular-expression engine.
- Mission objectives, contextual hints, assistant, dictionary, and autocomplete explain the search and subsequent submission. Errors distinguish missing prerequisite, invalid command, wrong file and absent evidence.
- No change to reward values, save schema, Python/SQL execution, existing cinematic assets, account or cloud save module.

## Verification

259 automated scenarios passed: 24 new evidence checks and 235 existing regression checks (including simulated DOM/worker/Firebase, native interpreters and seeded economy simulations). Both inline JavaScript scripts pass syntax checking. An initial cross-realm test assertion was corrected in the test fixture and rerun successfully. These are not live browser, mobile device or Firebase end-to-end tests.

Reproduce the build with `python missions/evidence/build_evidence.py`, and the new checks with `node missions/evidence/evidence-tests.cjs`. See regression-results.log for suite results.
