# Roadmap: M0–M5

Each milestone has to pass its gate before the next one starts. Feature IDs refer to [`FEATURES.md`](FEATURES.md), and IDs starting with `CA-` refer to [`CRITICAL-ADDITIONS.md`](CRITICAL-ADDITIONS.md).

```
M0 ──► M1 ──► M2 ──► M3
              │       │
              └──► M4 ◄┘ ──► M5
```

| Milestone | Goal | Features | Depends on | Gate |
|---|---|---|---|---|
| **M0** Vertical slice | Product description → intake → brief → evidence validation → independent review → feedback → checkpoint | F01–F08, CA-01–CA-05 | — | Both golden fixtures pass end to end. Both bad cases are rejected. Coverage ≥ 80%. Independent code review done. |
| **M1** Research engine | Method selection, audience and sampling, survey, interview and usability instruments | F09–F13 | M0 | Each instrument has a golden fixture. A bias lint catches every seeded leading question. |
| **M2** Persistent review loop | Specialist author agents, red-team, integration and ethics reviewers, insight register, ops log, session loop | F14–F18, CA-06 | M1 | Each reviewer catches its seeded defect class. The session reflection is produced deterministically. |
| **M3** Metacognitive loop | Cross-session trends, improvement candidates, human promotion workflow | F19–F21, CA-07 | M2 | A candidate cannot be promoted by an agent identity. Promotion is blocked unless the evals pass. |
| **M4** Eval and hardening | Full eval suite, regression gates, HITL approvals, repo guards, LLM-judge calibration | F22–F24, CA-08–CA-10 | M2, M3 | Absolute gates are green. No regression beyond 0.05 against the baseline. |
| **M5** Release | Packaging, marketplace manifest, examples, documentation | F25–F26 | M4 | A clean install runs the M0 flow on a fresh project. |

Phase-2 work (M1 onward) does not start until the M0 gate passes.
