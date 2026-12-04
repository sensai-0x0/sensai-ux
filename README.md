# sensai-uiux

A Claude Code plugin for evidence-driven UI/UX research. Describe a product and it runs an
adaptive intake that asks only for missing decision-critical context, writes a research brief,
validates that every claim cites real evidence, gets an independent review from a different
agent, records feedback, and checkpoints so work can resume.

It never invents participants, quotes, statistics or results.

## Status

M0 (vertical slice) in progress. See `plans/STATE.md`. Not yet released.

## Use

```text
/sensai-uiux:start <product description>
```

Research artifacts are written to `research/<project>/` in your project.

## Develop

```sh
bun install
bun run verify     # typecheck + tests with coverage + eval gates
```

See `AGENTS.md` for invariants and workflow, `SUPERVISOR.md` for governance.
