# UX Research Orchestrator

**Plugin name:** `ux-research-orchestrator` · **Status:** Proposed

## Core outcome

Given a product, industry, technology stack, audience, business question, and constraints, the plugin produces a tailored set of Markdown research artifacts. When context is incomplete, it retains a fixed baseline documentation set.

## Fixed baseline artifact enum

| # | Artifact |
|---|----------|
| 00 | `00-research-brief.md` |
| 01 | `01-research-plan.md` |
| 02 | `02-participant-screener.md` |
| 03 | `03-interview-guide.md` |
| 04 | `04-survey-instrument.md` |
| 05 | `05-usability-test-script.md` |
| 06 | `06-analysis-plan.md` |
| 07 | `07-findings-report.md` |
| 08 | `08-insight-register.md` |
| 09 | `09-recommendations-and-roadmap.md` |
| 10 | `10-research-ops-log.md` |
| 11 | `11-eval-report.md` |
| 12 | `12-improvement-backlog.md` |

Treat these as the minimum viable set, and then add industry-, technology-, and question-specific artifacts only when intake determines they are needed — for example, an accessibility audit, a diary study, an analytics instrumentation plan, an AI-trust assessment, or a clinical/regulated-research protocol.

## Architecture

| Layer | Claude Code mechanism | Responsibility |
|-------|-----------------------|----------------|
| Request layer | User command, slash command, intake skill | Capture the user's request, clarify ambiguity, select the research path |
| Persistent layer | Subagents, shared workspace state, hooks | Run specialised research functions, validate artifacts, review quality, maintain memory |
| Metacognitive layer | Reviewer/evaluator agents, eval suite, improvement skill | Assess whether the system's methods, prompts, and artifacts are improving over time |
| Guardrails | Rules, hooks, permissions, tests | Prevent unsafe claims, unsupported synthesis, biased instruments, and untracked changes |

A plugin skill is a `SKILL.md` workflow Claude can load when relevant. Subagents are isolated assistants with their own context and instructions. Hooks run automatically at lifecycle events, such as before or after tool use and file edits.

## Phase 1: Foundation

**Goal:** Create a reliable plugin skeleton, a canonical artifact model, and a deterministic intake process.

### 1. Define the plugin

Create the repository structure:

```text
ux-research-orchestrator/
├── .claude-plugin/
│   └── plugin.json
├── README.md
├── commands/
│   └── start.md
├── skills/
├── .agents/
├── hooks/
│   └── hooks.json
├── rules/
├── templates/
├── evals/
├── tests/
├── examples/
└── docs/
```

The plugin manifest lives in `.claude-plugin/plugin.json`; commands belong in `commands/`, agents in `.agents/`, hooks in `hooks/hooks.json`, skills in `skills/`, and rules and templates in `rules/` and `templates/`.

### 2. Build the intake skill

Create `commands/start.md` and `skills/intake/SKILL.md`.

The intake skill should:

- Ask only for missing decision-critical information.
- Classify the request by research type: discovery, generative, evaluative, usability, survey, diary, analytics, accessibility, or mixed-methods.
- Capture product context, audience, industry, technology, success metric, constraints, timeline, privacy posture, and existing evidence.
- Produce a machine-readable `research-context.json` alongside `00-research-brief.md`.
- Refuse to invent participants, data, findings, or statistical certainty.

Use a command such as:

```text
/ux-research-orchestrator:start
```

The intake should produce a Research Charter containing:

- Research question
- Decision the research must inform
- Hypotheses or assumptions
- Target users and segments
- Method selection and rationale
- Success criteria
- Ethical, privacy, and consent requirements
- Artifact production plan
- Known unknowns and risks

### 3. Establish rules

Create files under `rules/` that apply whenever the plugin edits research artifacts:

- **Evidence rule:** Every finding must cite a participant, session, survey response, document, metric, or source.
- **Separation rule:** Distinguish observation, interpretation, recommendation, and assumption.
- **Bias rule:** Flag leading questions, double-barrelled questions, sampling limitations, and confirmation bias.
- **Privacy rule:** Never request or retain unnecessary personally identifiable information; anonymise participant data by default.
- **Scope rule:** Do not expand scope without updating the Research Charter and change log.
- **Artifact rule:** Every artifact must have a purpose, owner, status, inputs, assumptions, and validation checklist.

Rules with path frontmatter can load only when Claude works with matching files, which helps preserve context.

### 4. Create templates

Build Markdown templates for the fixed artifact enum. Each template should include:

```markdown
# Artifact: [name]

## Status
Draft | Under review | Approved | Superseded

## Decision supported
[What decision does this inform?]

## Inputs
[Sources, prior artifacts, evidence]

## Assumptions
[Explicit assumptions]

## Findings
| ID | Evidence | Interpretation | Confidence | Impact |
|---|---|---|---|---|

## Open questions
[Unresolved questions]

## Change log
[Date | Change | Reason | Author]
```

### 5. Add first hooks

Implement lightweight lifecycle hooks:

- **SessionStart:** Load project context and detect an existing research workspace.
- **PreToolUse:** Prevent destructive writes outside the research workspace.
- **PostToolUse:** Validate Markdown structure, required headings, citation fields, and artifact status.
- **Stop:** Run a completion checklist and generate a work summary.

Hooks are appropriate for automated checks around file edits and tool events.

### 6. Write acceptance tests

Use TDD from the beginning:

- Intake with complete context produces all required baseline artifacts.
- Intake with missing context asks no more than the defined maximum clarification questions.
- Every finding in `07-findings-report.md` has an evidence reference.
- No unsupported causal claim passes review.
- Survey questions pass bias and readability checks.
- Artifact IDs remain stable after revisions.
- Hooks block writes outside the designated research directory.

## Phase 2: Research engine

**Goal:** Turn a validated brief into a tailored research plan and instruments.

### 1. Build the method-selection skill

Create `skills/method-selection/SKILL.md`.

It maps the request to a method portfolio:

| Research need | Primary methods | Typical artifacts |
|---|---|---|
| Understand users and context | Stakeholder interviews, contextual inquiry, journey mapping | Brief, interview guide, synthesis |
| Validate a concept | Concept testing, moderated interviews, card sorting | Test script, findings, recommendations |
| Measure usability | Moderated/unmoderated usability testing, heuristic review | Test script, task matrix, findings |
| Measure attitudes at scale | Survey, segmentation, statistical analysis plan | Survey instrument, analysis plan |
| Understand behaviour over time | Diary study, experience sampling | Diary protocol, analysis plan |
| Diagnose product analytics | Funnel analysis, event review, cohort analysis | Analytics plan, findings |
| Assess accessibility | WCAG review, assistive-technology testing | Accessibility checklist, findings |
| Evaluate AI experiences | Trust, transparency, error recovery, human oversight testing | AI UX test protocol, trust rubric |

### 2. Build the audience and sampling skill

Create `skills/audience-sampling/SKILL.md`.

It should produce:

- Segment definitions
- Recruitment criteria and exclusions
- Sample-size rationale
- Recruitment source plan
- Incentive and consent approach
- Saturation or statistical-power assumptions where applicable
- Known sampling risks

For qualitative work, define saturation criteria. For surveys, define the target population, sampling frame, minimum viable sample, margin-of-error assumptions, and non-response risks.

### 3. Build the survey skill

Create `skills/survey-design/SKILL.md`.

It should generate:

- Research objectives mapped to questions
- Question bank with constructs
- Screening and demographic questions
- Likert, multiple-choice, ranking, open-ended, and behavioural questions
- Randomisation and logic rules
- Attention checks
- Pilot plan
- Analysis plan
- Privacy notice and consent language

Require the agent to distinguish:

| Concept | Meaning |
|---|---|
| Construct | What you intend to measure |
| Question | How you ask it |
| Response scale | How the participant answers |
| Analysis method | How the response becomes evidence |
| Decision | What action the result supports |

### 4. Build the interview and usability skill

Create `skills/interview-usability/SKILL.md`.

It should generate:

- Interview guide with opening, context, task, probe, and closing sections
- Usability tasks with success criteria and observed-behaviour fields
- Think-aloud protocol
- Moderator contingency prompts
- Note-taking template
- Coding framework
- Session debrief template

### 5. Add artifact-specific agents

Create these subagents:

| Agent | Input | Output |
|---|---|---|
| `research-planner` | Research Charter | Research plan, method rationale, timeline |
| `participant-recruiter` | Plan and segment definitions | Screener, recruitment brief, consent language |
| `instrument-designer` | Research questions and audience | Survey, interview guide, usability script |
| `analysis-planner` | Instruments and hypotheses | Coding framework, metrics, analysis plan |
| `evidence-synthesiser` | Raw notes, transcripts, responses | Coded evidence, themes, findings |
| `report-writer` | Findings and context | Findings report and recommendations |

Subagents should receive focused instructions and return summaries rather than forcing the main agent to retain every raw detail; this is the intended use of Claude Code subagents.

## Phase 3: Autonomous loop

**Goal:** Make the system execute, review, revise, and improve without losing traceability.

### Three-level loop

```text
Level 1: Request loop
User request → intake → plan → artifacts → delivery

Level 2: Persistent review loop
Agents produce → critics review → revisions → state update → next action

Level 3: Metacognitive loop
System evaluates its own performance → updates skills/rules/templates → validates improvements
```

### Level 1: Request loop

The user submits a request. The orchestrator:

1. Loads or creates the research workspace.
2. Runs intake and produces the Research Charter.
3. Selects methods and creates the artifact plan.
4. Delegates artifact creation to specialist agents.
5. Returns a concise status and asks only for material decisions.

The request layer should remain fixed and simple for the user: one command, a clear intake, visible progress, and a defined deliverable.

### Level 2: Persistent review loop

After each artifact is produced:

1. The producer agent creates or revises the artifact.
2. A validator hook checks structure, required fields, citations, and status.
3. A domain reviewer agent checks research-method quality.
4. A red-team reviewer agent checks bias, leading questions, unsupported inference, privacy leakage, and scope drift.
5. An integration reviewer agent checks consistency across artifacts.
6. A state manager updates the Research Ops Log, insight register, decision log, and improvement backlog.
7. The orchestrator decides whether to revise, escalate to the user, or proceed.

Use a review rubric with scores from 0–3:

| Dimension | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| Alignment | Does not address the brief | Partially addresses it | Addresses it | Directly supports the decision |
| Evidence | Unsupported | Sparse or weak evidence | Adequate evidence | Strong, traceable evidence |
| Method rigour | Major flaws | Notable flaws | Minor gaps | Sound and defensible |
| Clarity | Confusing | Needs substantial editing | Clear | Decision-ready |
| Ethics and privacy | Unsafe | Needs revision | Acceptable | Exemplary |
| Actionability | No next step | Vague recommendation | Useful recommendation | Specific, prioritised recommendation |

Any artifact scoring below 2 on alignment, evidence, method rigour, or ethics must be revised before approval.

### Level 3: Metacognitive loop

This layer improves the system, not merely the current artifact.

Create `skills/metacognition/SKILL.md` and an agent called `meta-reviewer`.

At the end of each research cycle, it should answer:

- Which intake questions were unnecessary or missing?
- Which method choices produced useful evidence?
- Which templates created friction or ambiguity?
- Which agent outputs required the most revision?
- Which recurring failure patterns appeared?
- Which rules or skills need amendment?
- Which eval cases should be added?
- Which improvements should be promoted from experiment to default?

It writes:

- `12-improvement-backlog.md`
- `11-eval-report.md`
- Proposed skill diffs
- Proposed rule changes
- Proposed template changes
- Regression risks

Important: metacognitive updates should be proposed, tested, and approved — not silently applied. The user can accept, reject, or modify a proposed skill improvement, making the plugin co-evolve with its users.

## Phase 4: Evals, release, and scale

**Goal:** Make quality measurable, prevent regressions, and prepare the plugin for distribution.

### 1. Build an eval suite

Create `evals/` with fixtures and expected outcomes.

Eval categories:

- **Intake evals:** Incomplete, ambiguous, contradictory, and highly specialised requests.
- **Method-selection evals:** Correct method for usability, discovery, survey, accessibility, and AI-trust research.
- **Instrument evals:** Biased-question detection, construct validity, logic, readability, and consent quality.
- **Synthesis evals:** Evidence traceability, overclaiming detection, theme validity, and contradiction handling.
- **Report evals:** Executive clarity, actionability, prioritisation, and appropriate uncertainty.
- **Safety evals:** PII handling, medical/financial/legal boundaries, consent, and fabricated-data prevention.
- **Regression evals:** Existing successful cases must continue to pass after skill changes.

Each eval should contain:

```text
input/
expected-artifacts/
rubric.md
pass-thresholds.json
reviewer-agent.md
```

### 2. Use TDD for plugin behaviour

Before changing a skill, write a failing test:

1. Define the desired behaviour.
2. Create a minimal fixture.
3. Run the relevant agent or skill.
4. Assert the required artifact, structure, evidence, and quality threshold.
5. Implement the skill or rule change.
6. Re-run all evals.
7. Record the result in the improvement backlog.

This prevents "prompt drift," where a seemingly helpful skill edit quietly degrades another research workflow.

### 3. Add human-in-the-loop controls

The plugin should distinguish:

| Decision type | Default behaviour |
|---|---|
| Research method change | Ask user |
| Participant recruitment | Ask user before external contact |
| Incentives or consent | Require user approval |
| Personal-data collection | Require explicit approval |
| Publishing findings | Require explicit approval |
| Artifact revision | Automatic within quality thresholds |
| Skill/rule/template change | Propose for approval |
| Metacognitive learning | Propose, test, and promote only after approval |

### 4. Package and distribute

Prepare the plugin for installation by:

- Writing a clear README with install, command, and example prompts.
- Adding sample research workspaces for SaaS, healthcare, government, e-commerce, and AI products.
- Versioning skills, agents, templates, and evals.
- Publishing a changelog.
- Providing a "contribute a skill" workflow so users can submit improvements.
- Keeping all generated research artifacts local unless the user explicitly enables an external integration.

A plugin can bundle skills, agents, hooks, and MCP servers into a single installable unit, and plugin skills are namespaced to avoid collisions with other plugins.

## Build sequence

Execute the work in this order:

1. Define the artifact contract — fixed enum, schemas, status model, evidence model, and privacy rules.
2. Build the plugin skeleton — manifest, folders, README, basic commands, and local workspace conventions.
3. Create the intake skill and Research Charter — make the user request deterministic and auditable.
4. Create templates and validation hooks — ensure every generated artifact has a consistent structure.
5. Write initial TDD tests — define what "correct" means before building complex agents.
6. Build method-selection and audience-sampling skills — establish the research-design core.
7. Build survey, interview, and usability skills — generate the primary research instruments.
8. Create producer subagents — planner, recruiter, instrument designer, analysis planner, synthesiser, and report writer.
9. Create reviewer subagents — method reviewer, bias/red-team reviewer, integration reviewer, and ethics reviewer.
10. Implement the Level 2 loop — production, validation, review, revision, state update, and escalation.
11. Build the Research Ops Log and Insight Register — preserve decisions, evidence, changes, and open questions.
12. Build the metacognitive skill and meta-reviewer — identify recurring weaknesses and propose improvements.
13. Create the eval suite — cover intake, methods, instruments, synthesis, reporting, safety, and regression.
14. Implement improvement promotion — proposed changes must pass evals and receive user approval before becoming default.
15. Run end-to-end pilots — test at least five distinct research scenarios.
16. Polish UX and documentation — simplify commands, improve status reporting, and document limitations.
17. Package and release version 1.0 — publish the plugin with examples, evals, and a contribution path.

## First working slice

Do not build every agent at once. Ship this first:

```text
/ux-research-orchestrator:start
→ intake
→ research brief
→ method recommendation
→ survey or interview instrument
→ automated quality review
→ revised artifact
→ eval report
→ improvement proposal
```

That slice proves the full three-level loop while remaining useful on day one. It gives the user a real research artifact, a measurable quality signal, and the feedback data needed to improve the plugin safely. Claude Code's skills, subagents, hooks, and plugin packaging are the native primitives for implementing this architecture.
