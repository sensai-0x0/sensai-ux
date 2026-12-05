# Progress log

Newest entries go at the top. Each entry has a timestamp and a commit.

- **2026-12-05** `b300a16`: F10 re-review APPROVED by the independent reviewer with no remaining material findings. CA-08 sign-off recorded for fixtures v5 (reviewed at `e8d37c9`; `b99ada8` adds the survey golden test).

- **2026-12-05** `b99ada8`: F10 review corrections. The first independent review returned NOT APPROVED: survey frame and non-response risks were missing, saturation was interviews-only, `sample_sizes` could override approved rules, invalid keys exited 3, and the golden expectation was narrow. Fixed: survey parameters require the frame and risks, saturation covers qualitative methods, sizes are validated, invalid input exits 1, and fixtures v5 freeze segments, saturation, screener, limitations and survey sizing. 353 tests, 99.08% lines, eval 2/2 / 2/2 / 100%.

- **2026-12-05** `f241332`: F10 audience, sampling and saturation done. The sampling rules were human-approved on 2026-12-05; every number comes from a cited rule or the user, and an unknown size asks instead of assuming. Fixtures are at v4 with a recorded reason and an independent review. 343 tests, 99.22% lines, eval 2/2 / 2/2 / 100%.

- **2026-12-05** `ad744e3`: F09 method selection done, approved after 4 review rounds. Human decision: the methodology catalogue is the union of the doc and the code, and the doc table is the source of truth, kept in sync by a test. Fixtures are at v3, with CA-08 approval.

- **2026-12-04** `42262cb`: The M0 gate passed. Independent review approved the slice after 3 rounds: 3 high, 5 medium and 5 low findings, then 4 new issues, then 4 more. The pass rests on 249 tests, 99.53% line coverage, eval 2/2 / 2/2 / 100%, and ADR 0001.
- **2026-12-04** `f9a272a`: B2 and B3 built: the plugin skeleton and the M0 vertical slice, test-first.
- **2026-12-04** `9cc8e0d`: B1. Wrote the control documents: `CLAUDE.md`, `AGENTS.md`, `SUPERVISOR.md`, the roadmap, the feature and critical-addition backlogs, memory, methodology and the eval baseline.
- **2026-12-04** `d272382`: B0. Studied the reference patterns from butlerv1 and sentinel-cyber and wrote them up in `docs/ARCHITECTURE.md`.
- **2026-12-04** `561e52d`: Committed the v2 implementation plan.
- **2026-12-04** `c763d53`: Restructured `plans/auto-uiux.md` into Markdown.
