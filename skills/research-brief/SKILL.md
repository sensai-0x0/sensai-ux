---
name: research-brief
description: Write a research brief (research/<project>/brief.md) and its evidence register (evidence.json) from a complete research context. Every claim must cite an evidence id. Use after intake completes.
---

# Research brief

## Steps
1. Read `research/<project>/context.json`; intake must have exited `0`.
2. Write `evidence.json`: an array of `EvidenceItem` (`src/schemas/evidence.ts`). `kind` must equal the
   `source` prefix. Only real sources: the user's description (`stakeholder:intake`), documents or
   repositories you actually read (`doc:<repo>@<commit>:<path>`). Unverified beliefs are
   `assumption:<who>` with `kind: "assumption"`.
3. Write `brief.md`: front-matter (`project`, `artifact: research-brief`, `version`,
   `author: research-author`, `derived_from: [context.json, evidence.json]`), one `# ` title, then
   exactly these `## ` sections in order, with no other headings or preamble:
   `Decision`, `Research questions`, `Audience`, `Method`, `Evidence`, `Assumptions`,
   `Risks and ethics`, `Open questions`.
4. Cite as `[E1]` or `[E1, E2]`. Every line in Decision, Audience, Evidence and Assumptions cites
   evidence; Assumptions may cite only assumption evidence, and assumption evidence may support
   nothing else. Open questions holds only bullets ending in `?`.
5. Run `bun "${CLAUDE_PLUGIN_ROOT}/src/cli/validate.ts" research/<project>` and fix all errors.

## Never
- Numbers (digits or words), quotations or reported speech ("said", "told") without a citation.
- Participant names or details that are not in cited evidence.

## Known limits (deterministic checks cannot see these — the reviewer must)
- Whether a cited item actually supports the claim.
- Invented people described without numbers, quotes or speech verbs.
