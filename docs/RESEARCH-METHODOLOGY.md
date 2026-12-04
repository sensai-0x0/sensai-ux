# Research methodology

This is the methodology baseline. Changes go through the metacognitive loop and need human approval (see `SUPERVISOR.md`).

## Principles

1. **Decision first.** Every study names the decision it informs.
2. **Evidence over assertion.** A finding cites evidence, and a recommendation cites the findings behind it.
3. **Separate observation from interpretation.** The findings table keeps Evidence, Interpretation and Confidence in separate columns.
4. **Report uncertainty honestly.** No statistical claim without its sample size and method. No invented confidence.
5. **Ethics by default.** Consent, privacy and data minimisation are specified before recruitment.

## Research types (intake classification)

discovery, generative, evaluative, usability, survey, diary, analytics, accessibility, mixed-methods

## Decision-critical intake fields

An intake asks only about fields that are missing from this list:

| Field | Why it matters |
|---|---|
| `product` | What is being studied |
| `decision` | What the research must inform |
| `research_questions` | What we need to learn |
| `audience` | Who we study |
| `research_type` | Which methods apply |
| `constraints` | Timeline, budget and access |
| `privacy_posture` | What data can be collected |

These are optional and enrich the brief: `industry`, `technology`, `success_metrics`, `existing_evidence`, `hypotheses`.

For `mixed-methods`, `components` (at least two single research types) is also critical. Keyword matches in the research questions are offered only as suggestions.

## Method selection (M1)

| Research need | Primary methods | Typical artifacts |
|---|---|---|
| Understand users and context | Stakeholder interviews, contextual inquiry, journey mapping | Brief, interview guide, synthesis |
| Validate a concept | Concept testing, moderated interviews, card sorting | Test script, findings |
| Measure usability | Moderated or unmoderated testing, heuristic review | Test script, task matrix, findings |
| Measure attitudes at scale | Survey, segmentation | Survey instrument, analysis plan |
| Understand behaviour over time | Diary study, experience sampling | Diary protocol |
| Assess accessibility | WCAG review, assistive-technology testing | Accessibility checklist |
| Evaluate AI experiences | Trust, transparency, error-recovery testing | AI UX protocol, trust rubric |

## Evidence model

`EvidenceItem { id, source: "<kind>:<ref>", kind, summary, collected_at, confidence: low|medium|high }`

Evidence kinds:
- `doc`: product documentation or a repository
- `analytics`
- `interview`
- `survey`
- `observation`
- `stakeholder`
- `assumption`: an assumption is explicitly not evidence for a finding

## Quality rubric (M2)

Each dimension is scored from 0 to 3:
- alignment
- evidence
- method rigour
- clarity
- ethics and privacy
- actionability

An artifact needs a score of at least 2 on every dimension before it can be marked Approved.
