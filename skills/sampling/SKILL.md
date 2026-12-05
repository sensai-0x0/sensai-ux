---
name: sampling
description: Build the audience and sampling plan for a research context — segments, participants per method with the cited rule behind every number, saturation criteria, survey sizing from user inputs, and screener criteria. Use after method selection and before recruitment or the participant screener.
---

# Sampling

## Steps
1. Method selection must succeed for `research/<project>/context.json`.
2. Run `bun "${CLAUDE_PLUGIN_ROOT}/src/cli/sampling.ts" research/<project>/context.json`.
   - Exit `0`: every size comes from an approved rule (`rule.source`) or the user.
   - Exit `3`: the plan has `asks` (or a method-selection `ask`). Put each question to the user. Record
     answers in the context: `sample_sizes` (method id → participants per segment) or
     `survey_parameters` (`population`, `confidence` 0.9/0.95/0.99, `margin`). Re-run.
   - Exit `1`: the context is invalid — fix it or go back to intake.
3. Use the plan in the brief's Method section and as the input for `02-participant-screener.md`.
   Cite the rule's source for each number.
4. Record the user's sizing answers as fast-loop `decision` events (see `/sensai-uiux:start` step 6).

## Never
- Invent a sample size, population, confidence level or margin of error.
- Present the starting interview size as a stopping rule: stop at saturation (see `saturation`).
