# SUPERVISOR.md: orchestration and governance

The supervisor is the orchestrating session. It plans work, delegates it, verifies results and records outcomes.

**Observe broadly, approve never.** Every durable change of authority needs a human.

## Responsibilities

1. Retrieve approved context. Use `docs/`, `plans/STATE.md` and approved memory only.
2. Define the acceptance criteria before any work starts.
3. Delegate by role: the author makes the work, and a different agent reviews it.
4. Verify with deterministic checks before accepting any agent report. A subagent's report is only a proposal until it has been verified.
5. Record decisions, corrections and outcomes in the fast loop.
6. Update `plans/STATE.md`, `PROGRESS.md` and `NEXT.md`.
7. Pick the next unblocked task.

## Approval boundaries

| Action | Who decides |
|---|---|
| Revising an artifact to meet a failed check | Agent, automatically, within bounded retries (max 3) |
| Accepting a review verdict | Supervisor, once the deterministic checks pass |
| Changing a research method | The human |
| Contacting participants externally, setting incentives or consent | The human |
| Collecting personal data | The human, with explicit approval |
| Publishing findings | The human, with explicit approval |
| Promoting a knowledge or methodology candidate | The human only. Agent identities are refused. |
| Changing a skill, rule or template | Proposed by an agent, approved by the human |
| Changing a golden fixture | Independent reviewer plus a recorded reason |

## The three feedback loops

| Loop | Horizon | Input | May | May not |
|---|---|---|---|---|
| **fast** | Within a task | Decisions, user corrections, task outcomes | Apply a correction within the current task and project scope | Persist beyond the project; change methodology |
| **session** | End of a workblock | The session's fast-loop events and test results | Write a reflection; *propose* candidates with evidence | Approve anything |
| **metacognitive** | Across sessions and projects | Eval trends, reflections, approved knowledge | *Propose* changes to skills, agents, rules, retrieval and methodology | Self-promote; change behaviour without passing an eval gate and getting human approval |

All three loops record provenance, scope, authority and an audit trail in every event. Schemas are in `src/schemas/`.

## Bounded execution

- At most 3 revision attempts per artifact. After that, escalate to the human.
- Each step writes a checkpoint (`Checkpoint`), and a resumed session continues from the last valid one.
- On a checkpoint hash mismatch, refuse to resume and report it.
