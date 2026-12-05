---
description: Start a UX research project from a product description (intake → brief → validation → independent review → feedback → checkpoint)
argument-hint: <product description>
---

Run the sensai-uiux M0 workflow for: $ARGUMENTS

1. **Intake.** Use the `intake` skill to build `research/<project>/context.json`. Ask the user only
   for the missing decision-critical fields it reports. Then checkpoint:
   `bun "${CLAUDE_PLUGIN_ROOT}/src/cli/checkpoint.ts" write research/<project> intake`
2. **Methods.** Use the `method-selection` skill:
   `bun "${CLAUDE_PLUGIN_ROOT}/src/cli/methods.ts" research/<project>/context.json`
   If it asks a question (exit 3), ask the user. Use the selected methods in the brief's Method section.
   Then use the `sampling` skill:
   `bun "${CLAUDE_PLUGIN_ROOT}/src/cli/sampling.ts" research/<project>/context.json`
   Ask the user every question in `asks`; never invent a sample size, sampling frame or non-response risk.
3. **Brief.** Use the `research-brief` skill to write `research/<project>/evidence.json` and
   `research/<project>/brief.md` with `author: research-author` (delegate to the `research-author` agent).
4. **Validate.**
   `bun "${CLAUDE_PLUGIN_ROOT}/src/cli/validate.ts" research/<project>`
   Fix every error (max 3 attempts, then stop and report what is unresolved).
5. **Independent review.** Delegate to the `independent-reviewer` agent. Whoever authored the brief
   may not review it; the guard rejects self-review.
6. **Feedback.** Record the outcome, and every user correction, as fast-loop events (one JSON object,
   no `id`/`at`; those are assigned):
   `bun "${CLAUDE_PLUGIN_ROOT}/src/cli/feedback.ts" research/<project> '<event-json>'`
   e.g. `{"loop":"fast","kind":"outcome","scope":"project:<project>","summary":"Brief approved","provenance":{"actor":"agent:supervisor","evidence":["file:research/<project>/reviews.jsonl"]}}`
7. **Checkpoint.**
   `bun "${CLAUDE_PLUGIN_ROOT}/src/cli/checkpoint.ts" write research/<project> reviewed`
   Steps: `intake`, `brief`, `validated`, `reviewed`, `feedback`.

**Resuming:** `bun "${CLAUDE_PLUGIN_ROOT}/src/cli/checkpoint.ts" resume research/<project>` prints the
last checkpoint. `stale` lists artifacts changed since; `tampered` means do not resume — report it.

`*.jsonl` logs and `.checkpoints/` are append-only; a hook blocks editing them directly.
Never invent participants, data, quotes or statistics. If evidence is missing, say so under Open questions.
