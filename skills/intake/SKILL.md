---
name: intake
description: Adaptive UX-research intake. Turns a product description into a validated research context (research/<project>/context.json), asking the user only for missing decision-critical fields. Use at the start of any UX research request.
---

# Intake

## Steps
1. Extract what the description states into a draft `research/<project>/context.json` matching
   `ResearchContext` (`src/schemas/context.ts`). `project` is a lowercase slug. Leave a field out when
   the description does not state it — never guess.
2. Run `bun "${CLAUDE_PLUGIN_ROOT}/src/cli/intake.ts" research/<project>/context.json`.
   It prints `{ complete, missing, errors, suggested_research_type? }`.
   Exit codes: `0` complete, `3` fields missing, `1` invalid draft (fix `errors`), `64` usage.
3. Ask the user only for the `missing` fields, in one message. For mixed-methods research,
   `components` (the single research types to combine, at least two) is critical. Offer `suggested_research_type` as a
   suggestion, not a decision. Merge the answers and re-run step 2 until it exits `0`.
4. If an answer changes something you drafted, record it as a fast-loop `correction` event
   (see `/sensai-uiux:start` step 6).

## Never
- Invent audience, metrics, evidence or constraints.
- Ask for optional fields while critical ones are missing.
