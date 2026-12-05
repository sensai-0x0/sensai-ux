# Next

**F10: audience, sampling and saturation** (M1).

Turn `audience`, `research_type`, the components and the constraints into a deterministic sampling plan:
- **Qualitative studies:** a minimum sample size, with the cited methodological rule as its rationale, plus saturation criteria.
- **Surveys:** the target population, the sampling frame, the assumptions behind the margin of error (formula inputs only, never a number we invented), and non-response risks.
- **Screener:** criteria derived from the audience. They become `02-participant-screener.md` inputs.

**Acceptance:**
- Every number in the plan comes from a stated rule or a user input.
- An unknown population means we ask the user rather than assume.
- Both fixtures produce the expected `expected-sampling.json`. This needs CA-08 approval.

**Follow-ups:**
- L3: persist the method plan (`research/<p>/methods.json`) and check the brief's Method section against it.
- Improvement candidates 1–4 in the previous NEXT: hash chain, participant register, Bash guard, loop-vocabulary gate.
