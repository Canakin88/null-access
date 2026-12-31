# 0.7K SQL mission guidance
Based on 0.7J; development only. Q17 has seven progressive hints, clarifies individual payment versus regional aggregate, and retains opt-in worked solution. A mission-only SQL worker retains each dataset's results/errors, reports actual rows/columns and prevents mutation. Q17's additional dataset now distinguishes a largest individual payment from a regional sum; the required answers, visible dataset, Q13 datasets, original recovery worker, saved state, economy and other quests are unchanged.

276 automated checks passed, including 17 new focused scenarios using the native SQLite test adapter and simulated UI/worker transport; the 259 earlier scenarios also passed (see regression-results.log). Syntax checks passed. Initial regression detected missing per-dataset SQL error detail in the output, which was corrected before the successful rerun. CDN-loaded WebAssembly, actual browsers, phones and Firebase end-to-end remain unverified.

Rebuild: python missions/sql-guide/build_sql_guide.py
Focused tests: node missions/sql-guide/sql-guide-tests.cjs
Rollback: use unchanged NULL_ACCESS_Build_0_7J.html.
