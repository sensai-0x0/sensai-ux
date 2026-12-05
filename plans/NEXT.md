# Next

**F11: survey instrument skill** (M1).

Turn the selected survey method, the research questions, the audience and the decision into a deterministic instrument plan for `04-survey-instrument.md`:
- **Constructs:** one per research question, traced to `research_questions[i]`.
- **Items:** question text, response type and scale, each traced to a construct. Deterministic lint rejects leading, double-barrelled and unanswerable wording.
- **Analysis:** one analysis per item, with its assumptions. Any new methodological rule is proposed to the human before it is used.
- **Decision:** each item names the decision it informs.

**Acceptance:**
- Every item traces to a construct that traces to a research question.
- No item invents a number or a participant.
- Unknown scale or analysis choices ask the user rather than assume.
- Both fixtures produce the expected `expected-instrument.json`. This needs CA-08 approval.

**Follow-ups:**
- L3: persist the method plan (`research/<p>/methods.json`) and check the brief's Method section against it.
- Improvement candidates 1–4 in the previous NEXT: hash chain, participant register, Bash guard, loop-vocabulary gate.
