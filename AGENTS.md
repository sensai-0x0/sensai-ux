# AGENTS.md: sensai-uiux

A Claude Code plugin for evidence-driven UI/UX research. It covers user identification, personas, survey design, evidence synthesis and governed continuous improvement.

Plan: [`plans/v2/PLAN.md`](plans/v2/PLAN.md). Architecture: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Invariants (never break)

1. **No fabrication.** Never invent participants, quotes, data, statistics, evaluations or implementation status. If something is unknown, say it is unknown.
2. **Every claim cites evidence.** Every finding or claim in a research artifact cites an `EvidenceItem` id that resolves. Deterministic validation enforces this.
3. **Makers never grade their own work.** A review whose reviewer equals the author is rejected in code.
4. **Agents propose, humans approve.** No agent promotes knowledge, methodology or rule changes. An approval with an agent identity (`agent:*`, `subagent:*`, `claude*`, `hook:*`) is refused.
5. **Domains stay separate.** Participant research data (`research/`) never enters engineering memory (`memory/engineering/`) or methodology memory (`memory/methodology/`).
6. **History is append-only.** Feedback and decision logs are only ever appended. A correction supersedes the old entry; it never edits it.
7. **Provenance and lineage.** Every artifact records its inputs, author, version and the artifacts it derives from.
8. **Honest status.** A skill whose tooling isn't built says so and stops. It never simulates results.
9. Only update AGENTS.md and CLAUDE.md when of critical importance
10. DO NOT go above the root folder ***sensai-ux/***

## Authority order (highest first)

Accepted ADR → verified code and tests → approved docs → approved memory → hypothesis.

If two sources conflict, surface both. Never resolve the conflict silently.

## Layout

| Path | Holds |
|---|---|
| `.claude-plugin/plugin.json` | Plugin manifest |
| `commands/`, `skills/`, `.agents/`, `hooks/`, `rules/` | Plugin surface |
| `src/` | Deterministic TypeScript: schemas, validators, state, feedback |
| `tests/` | `bun test` suites |
| `fixtures/` | Golden research fixtures, frozen and versioned |
| `evals/` | Eval runner output, cards, baseline |
| `docs/`, `docs/adr/` | What exists, and the decisions that stand |
| `plans/` | Roadmap, state, progress, next task |

## Workflow

1. Branch from `develop` (`feat/`, `fix/`, `docs/`).
2. Write the failing test first, then the implementation, then refactor. Coverage must be at least 80%.
3. Verify with `bun test --coverage` and `bun run eval`.
4. Get an independent review from a different agent than the author.
5. Record decisions and feedback, then update `plans/STATE.md`, `PROGRESS.md` and `NEXT.md`.
6. Commit using conventional commits, then fast-forward merge into `develop`. `main` is updated only on request.

## Commands

```sh
bun install
bun test --coverage
bun run typecheck
bun run eval          # golden fixtures and gates
bun run validate <file>
```
