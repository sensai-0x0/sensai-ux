---
paths:
  - "research/**"
---

# Evidence rules

- Every claim in a research artifact cites an evidence id (`[E1]`) that exists in `evidence.json`.
- Assumptions are evidence of kind `assumption` and may support only the Assumptions section.
- No numbers, participants or quotes without a citation to evidence that contains them.
- Unknown ⇒ write it under Open questions. Never fill gaps with plausible fiction.
- A tool that is not built yet says so and stops; never simulate validation or review results.

## What the validator cannot see (the reviewer must)
- Whether a cited item actually supports the claim.
- Invented people described without numbers, quotes or speech verbs.
See `docs/adr/0001-m0-deterministic-validation.md` for all accepted M0 limitations.
