# Critical additions

Controls that the original four-phase plan left implicit. Each control is tied to a milestone and to the test that proves it.

| ID | Control | Why | Milestone | Proving test |
|---|---|---|---|---|
| CA-01 | Self-review is rejected in code | Makers must not grade themselves | M0 | `tests/review/guard.test.ts` |
| CA-02 | Agent identities cannot approve | Agents must not promote their own knowledge | M0 | `tests/governance/identity.test.ts` |
| CA-03 | Uncited claims fail validation | No fabricated evidence | M0 | `tests/validate/evidence.test.ts` |
| CA-04 | Feedback log is append-only, corrections supersede | Auditability | M0 | `tests/feedback/capture.test.ts` |
| CA-05 | Checkpoint integrity hash; refuse to resume a tampered state | Safe recovery | M0 | `tests/state/checkpoint.test.ts` |
| CA-06 | Participant PII never leaves `research/`; memory writes reject PII-shaped text | Separate research data from engineering memory | M2 | planned |
| CA-07 | Promotion requires a passing eval run linked to the candidate | Promotion only with evidence | M3 | planned |
| CA-08 | Golden fixtures are frozen; any change needs a reviewer and a reason | Eval integrity | M4 | planned |
| CA-09 | An LLM judge is calibrated (κ ≥ 0.7) before it can gate anything | Prefer deterministic validation | M4 | planned |
| CA-10 | Branch guard: no direct commits to `develop` or `main` | Repository policy | M4 | planned |
