# Eval baseline

Write numbers here only from real `bun run eval` output. Never estimate them.

## Gates (M0, absolute)

| Gate | Threshold |
|---|---|
| Golden fixtures pass end to end | 2/2 (sentinel-cyber, butler) |
| Seeded bad briefs rejected | 2/2 |
| Citation validity on golden briefs | 100% |
| Self-review rejected | 100% |
| Test coverage (lines) | ≥ 80% |

## Runs

| Date | Commit | Fixtures pass | Bad rejected | Citation validity | Coverage | Card |
|---|---|---|---|---|---|---|
| 2026-12-04 | `42262cb` | 2/2 | 2/2 | 100% | 99.53% lines, 93.44% functions (249 tests) | `evals/cards/2026-12-04T12-33-29-887Z-42262cb.json` (local, gitignored) |

Cards are gitignored. Re-create one with `bun run eval` at the listed commit.
