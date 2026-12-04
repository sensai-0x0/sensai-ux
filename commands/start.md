---
description: Start a UX research project from a product description (intake → brief → validation → review → checkpoint)
argument-hint: <product description>
---

Run the sensai-uiux M0 workflow for: $ARGUMENTS

1. Use the `intake` skill to build `research/<project>/context.json` from the description. Ask the user
   only for the missing decision-critical fields it reports — nothing else.
2. Use the `research-brief` skill to write `research/<project>/brief.md` and `evidence.json`.
3. Validate: `bun "${CLAUDE_PLUGIN_ROOT}/src/cli/validate.ts" research/<project>`. Fix every reported
   problem (max 3 attempts, then stop and report).
4. Delegate review to the `independent-reviewer` agent. You authored the brief, so you may not review it.
5. Record the outcome and any user corrections with
   `bun "${CLAUDE_PLUGIN_ROOT}/src/cli/feedback.ts"`.
6. Write a checkpoint with `bun "${CLAUDE_PLUGIN_ROOT}/src/cli/checkpoint.ts" write research/<project>`.

Never invent participants, data, quotes or statistics. If evidence is missing, say so in the brief's
open questions.
