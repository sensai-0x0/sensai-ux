---
name: sensai-review
description: Run deterministic brief and evidence validation, record a genuinely independent review, and checkpoint or evaluate the local research workflow.
---

Read the [architecture](../../docs/ARCHITECTURE.md), [memory model](../../docs/MEMORY.md), [supervision rules](../../SUPERVISOR.md), and [CLI reference](../../README.md). Resolve `<plugin-root>` from this installed skill.

- Validate the project with the bundled `validate.js`. Check citation support, ethics, uncertainty and limitations in an independent review. Use a reviewer authorized for the work. The author does not fill in a review under another identity.
- Record a real review or feedback through `review.js` or `feedback.js`. Corrections append or supersede. Leave unresolved or unreviewed work pending. Preserve separation among participant research, engineering and methodology memory.
- Checkpoint with `checkpoint.js`. Use `eval.js` with bundled golden fixtures and a separate, writable card directory to measure regression results. Keep fixture outputs out of participant findings.
- Keep fast-loop feedback at project scope. Session and metacognitive reflections can propose independent, evidence-linked changes. Durable rules and methodology require human approval.
