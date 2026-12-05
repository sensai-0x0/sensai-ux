# State

**Updated:** 2026-12-05
**Milestone:** M1, the research engine, is in progress. F10 is done; F11 is next. (The M0 gate passed on 2026-12-04.)
**Branch policy:** feature branch → `--ff-only` into `develop`

| Step | State |
|---|---|
| B0 Reference study | Done (`d272382`) |
| B1 Control documents | Done (`9cc8e0d`) |
| B2 Plugin skeleton | Done. `claude plugin validate` passes, and the plugin loads with 1 command, 2 skills, 2 agents and 3 hooks. |
| B3 M0 slice | Done (`f9a272a`, then three review-fix rounds up to `42262cb`) |
| B4 Fixtures and gate | Done. See below. |

## M0 gate (evidence: `evals/BASELINE.md`)

| Gate | Result |
|---|---|
| Both golden fixtures pass end to end | ✅ 2/2 |
| Both seeded bad cases rejected | ✅ 2/2 |
| Coverage ≥ 80% | ✅ 99.53% lines |
| Independent code review | ✅ APPROVE after 3 rounds; the reviewer agent did not author the code |

## Accepted limitations

These are listed in `docs/adr/0001-m0-deterministic-validation.md`. The main ones:
- Whether a citation actually supports its claim is not checked.
- Identities are self-asserted.
- Checkpoints are not tamper-proof (deferred to M4).
- Shell-write detection is best-effort.

## Open questions

None.
