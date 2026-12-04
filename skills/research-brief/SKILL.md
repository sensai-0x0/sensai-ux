---
name: research-brief
description: Write a research brief (research/<project>/brief.md) and its evidence register (evidence.json) from a complete research context. Every claim must cite an evidence id. Use after intake completes.
---

# Research brief

## Steps
1. Read `research/<project>/context.json`. It must have no missing critical fields.
2. Write `evidence.json`: an array of `EvidenceItem` (`src/schemas/evidence.ts`). Only real sources —
   the user's description (`stakeholder:intake`), documents or repos you actually read (`doc:<path>`).
   Unverified beliefs are `kind: "assumption"`.
3. Write `brief.md` with front-matter (`project`, `artifact: research-brief`, `version`, `author`,
   `derived_from`) and these sections, in order:
   `## Decision`, `## Research questions`, `## Audience`, `## Method`, `## Evidence`, `## Assumptions`,
   `## Risks and ethics`, `## Open questions`.
4. Cite evidence inline as `[E1]`. Every bullet under Decision, Audience and Evidence needs a citation.
   Assumptions cite assumption-kind evidence.
5. Run `bun "${CLAUDE_PLUGIN_ROOT}/src/cli/validate.ts" research/<project>` and fix all errors.

## Never
- Numbers (percentages, counts, sample sizes) without a citation.
- Participant names or quotes not present in cited evidence.
