---
name: intake
description: Adaptive UX-research intake. Turns a product description into a validated research context (research/<project>/context.json), asking the user only for missing decision-critical fields. Use at the start of any UX research request.
---

# Intake

## Steps
1. Extract what the description states into a draft `context.json` matching `ResearchContext`
   (`src/schemas/context.ts`). Leave a field out when the description does not state it — never guess.
2. Run `bun "${CLAUDE_PLUGIN_ROOT}/src/cli/intake.ts" research/<project>/context.json`.
   It prints the classified research type and the list of missing critical fields.
3. Ask the user only for those fields, in one message. Merge the answers, re-run step 2 until the
   missing list is empty.
4. Record the user's answers as `fast` loop `correction` events if they change something you drafted.

## Never
- Invent audience, metrics, evidence or constraints.
- Ask for optional fields when critical ones are complete.
