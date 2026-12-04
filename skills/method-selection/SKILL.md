---
name: method-selection
description: Select UX research methods and the artifact set for a complete research context, deterministically, with a rationale and trigger for each choice. Use after intake completes and before writing the brief's Method section.
---

# Method selection

## Steps
1. Intake must have exited `0` for `research/<project>/context.json`.
2. Run `bun "${CLAUDE_PLUGIN_ROOT}/src/cli/methods.ts" research/<project>/context.json`.
   - Exit `0`: a plan with `methods` (each with `rationale` and `triggered_by`), the fixed baseline
     `artifacts`, and `conditional_artifacts` (each with the context field that triggered it).
   - Exit `3`: the plan holds an `ask`. Put that question to the user, update the context, re-run.
   - Exit `1`: the context is incomplete — go back to intake.
3. Use the selected methods in the brief's `## Method` section. Do not add methods the plan did not
   select without asking the user; a method change is a human decision (`SUPERVISOR.md`).
4. Record the selection as a fast-loop `decision` event (see `/sensai-uiux:start` step 6).

## Never
- Pick methods by preference when the plan asks a question.
- Add conditional artifacts (AI-trust, accessibility, diary, analytics, regulated) without a trigger.
