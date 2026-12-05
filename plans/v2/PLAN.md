# sensai-uiux v2 — Implementation Plan

> Source brief: [complete-ux-overhaul.md](complete-ux-overhaul.md). Background: [../auto-uiux.md](../auto-uiux.md).

**Part A status:** complete — `c763d53` merged to `develop` (2026-12-04).

## Part B — Plan for v2 (`complete-ux-overhaul.md`), carried out milestone by milestone

**Decision:** the v2 brief replaces `auto-uiux.md`.
- The plugin name is `sensai-uiux`.
- `auto-uiux.md` stays as Phase-1 to Phase-4 background, and v2 links to it.
- Tooling is Bun + TypeScript, with `bun test` and `zod` schemas for deterministic validation. This follows the global rule to always use bun.

### B0. Reference study (read-only, written into `docs/ARCHITECTURE.md` § Reference patterns)

Use `gh api repos/sensai-0x0/{butlerv1,sentinel-cyber}/contents/...` to pull these from each repo:
- `.claude/` (agents, skills, hooks, rules)
- `AGENTS.md` and `CLAUDE.md`
- `schemas/`
- memory and feedback-loop docs under `docs/` and `plans/`
- sentinel's `eval/`

Record each pattern we adopt and each we reject. Copy no application code.

### B1. Control documents and backlog (docs only, written first)

Create the 13 files from the brief:
- Root files: `CLAUDE.md`, `AGENTS.md`, `SUPERVISOR.md`
- Under `plans/`: `FEATURES.md`, `CRITICAL-ADDITIONS.md`, `ROADMAP.md`, `STATE.md`, `PROGRESS.md`, `NEXT.md`
- Under `docs/`: `ARCHITECTURE.md`, `MEMORY.md`, `RESEARCH-METHODOLOGY.md`
- `evals/BASELINE.md`

What the key documents contain:
- **ROADMAP M0–M5** and its dependencies:
  - M0 vertical slice
  - M1 research engine (method selection, sampling, survey, interview and usability)
  - M2 persistent review loop and artifact agents
  - M3 metacognitive loop and improvement governance
  - M4 eval suite, regression gates and HITL approvals
  - M5 packaging and marketplace release
- **MEMORY.md**: three domains held in separate directories.
  - Participant research data goes in `research/<project>/`. It is never mixed with engineering memory.
  - Engineering memory goes in `memory/engineering/`.
  - Methodology knowledge goes in `memory/methodology/`. It is promoted only by a human.
  - Each entry carries provenance, scope and authority fields.
- **Agent permissions**: a table that separates author, reviewer and evaluator. A reviewer can never review its own artifacts, and this is enforced in code by comparing `author_agent` to `reviewer_agent`.

### B2. Plugin skeleton

```
.claude-plugin/plugin.json      commands/start.md
skills/intake/SKILL.md          skills/research-brief/SKILL.md
.agents/research-author.md      .agents/independent-reviewer.md
hooks/hooks.json                rules/evidence.md
schemas/ (TS + zod)             src/ (validators, state, feedback)
fixtures/sentinel-cyber/        fixtures/butler/
tests/                          evals/
package.json (bun)
```

Before writing `plugin.json`, check the current manifest and hook conventions against the Claude Code plugin docs.

### B3. M0 vertical slice (strict TDD, each step red → green)

| Step | Contract (`schemas/`) | Deterministic check (`src/`) |
|---|---|---|
| Product description → adaptive intake | `ResearchContext` (zod) | `intake/missing-fields.ts`: asks only for missing critical fields |
| → research brief | `ResearchBrief` + front-matter lineage | `validate/brief.ts`: required sections present, no invented participants or stats |
| → evidence validation | `EvidenceItem {source, provenance, confidence}` | `validate/evidence.ts`: every claim cites an evidence id, and every id resolves |
| → independent review | `ReviewRecord {author, reviewer, verdict, findings}` | `review/guard.ts`: rejects when reviewer equals author |
| → feedback capture | `FeedbackEvent {loop: fast, scope, provenance}` | `feedback/capture.ts`: appends to a JSONL log and never mutates it |
| → resumable checkpoint | `Checkpoint {step, artifacts[], hash}` | `state/checkpoint.ts`: write, resume, and integrity hash |

`hooks/hooks.json` runs a PostToolUse validator, `bun run validate`, on every write to `research/**`. It blocks any artifact that fails its schema or its evidence check.

### B4. Golden fixtures and gates

- The fixtures `fixtures/sentinel-cyber/` and `fixtures/butler/` each hold a product description, the expected `ResearchContext`, a golden brief and a seeded bad brief. The bad brief has an uncited claim and a self-review.
- `evals/BASELINE.md` records the first run as real numbers only.
- **M0 gate:**
  - Both fixtures pass end to end.
  - Both bad cases are rejected.
  - Coverage is at least 80%.
  - The `code-reviewer` agent reviews the slice independently.
- Phase 2 work does not start until the gate passes.

### B5. Workflow per task

1. Update `plans/STATE.md`, `PROGRESS.md` and `NEXT.md` after each task.
2. Commit on a `feat/m0-*` branch.
3. Merge to `develop` with `--ff-only` once tests pass.
4. Each workblock ends with the report format from the brief.

## Verification

- **Part A:**
  - `git status` is clean.
  - `git log --oneline origin/develop -1` shows the new docs commit.
  - `git diff origin/develop -- plans/auto-uiux.md` is empty.
- **Part B (when executed):**
  - `bun test --coverage` is green and at least 80%.
  - `bun run eval` passes both fixtures and rejects both bad cases.
  - The plugin loads locally: `claude --plugin-dir .` lists `/sensai-uiux:start`.
  - A manual run takes the Sentinel fixture from product description to checkpoint, then resumes from that checkpoint after a restart.
