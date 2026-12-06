# Product Researcher

Product Researcher is a local React workbench for one web journey and one pinned public GitHub repository. Use the **Project** tab to move from intake to a snapshot, evidence graph, research drafts, and evidence checks.

The application entry, code, and Vite configuration live under [src/](src/). [plans/](plans/README.md) is an index into the archived inputs.

## Run locally

Use Node.js 24 and npm. Run from the workspace root.

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite. `npm run build` checks TypeScript and builds `dist/`. `npm run preview` serves that build locally.

| Area | What you can do |
| --- | --- |
| Project intake | Save the decision, journey, target audience, and research questions. Use the supplied Sensai intake, method, and sampling engine and export a compatible `context.json`. |
| Repository | Confirm read-only access to a public repository at a full commit SHA, or start with the explicitly synthetic sample. Filter the file inventory, link a file to the journey, and inspect the recorded revisions. |
| Graph and drafts | Inspect the proposed decision-to-action path, see evidence gaps, and save or download survey guides, PMF experiments, usability protocols, decision memos, delivery issues, and live event plans. |
| Evidence checks | Validate a de-identified brief and evidence register locally with the Sensai validators. Use independent review for whether citations actually support claims. |
| Research, Plan, Evaluations, Methodology | Browse phase dependencies and expand source files for agents, skills, commands, and specifications. Filter the v0.4 Eval add-on and workspace cases. Read the Sensai methodology, architecture, and memory model. |

The browser stores project metadata and drafts locally. It makes read-only requests to GitHub only after scope confirmation. The participant evidence and approval runtime remains governed by the [phase gates](.archive/active-plan/spec/hook-gates.md) and [supervisor policy](.archive/active-plan/SUPERVISOR.md). Publication, tracker write-back, and live collection require separate implementation and approval.

## Plugin boundary

The app builds without installing a plugin. It retains only the browser-safe intake, planning and evidence checks, plus the methodology pages they use. See [source and compatibility notes](src/research/engine/README.md).

**To hand off an intake:** complete it in **Project → Intake**, then download `context.json`. Review the file locally for credentials, sensitive code, and identifying or raw participant data before passing it to the separately installed Claude plugin's `/sensai-uiux:start --context` flow. The plugin owns project creation and refuses to replace an existing project. Import did not move into the app.

For the transition, Claude source remains on [`develop`](https://github.com/sensai-0x0/sensai-ux/tree/4183b9cd9d30e7886281d25d7eb5b214f12a0e79) and the prior [Codex bundle and build inputs](https://github.com/sensai-0x0/sensai-ux/tree/63cad3becab5a7e49c7b2812cdbf557cdb014f42) remain in Git history. Neither is distributed from the app branch; the planning archive remains as reference material.

## Verify

```sh
npm test
npm run build
python3 .archive/active-plan/scripts/validate_spec.py
python3 .archive/active-plan/scripts/validate_codex.py
python3 .archive/active-plan/scripts/run_evals.py --validate
python3 .archive/active-plan/scripts/test_eval_runner.py
npx playwright install chromium
python3 .archive/active-plan/scripts/run_evals.py --run --phase WORKSPACE
```

Set `PLAYWRIGHT_CHANNEL=chrome` for an existing Chrome installation. See the [evaluation guide](.archive/active-plan/evals/README.md) for commands and readiness. The [active plans](.archive/active-plan/README.md), [build log](.archive/active-plan/harness/build-log.md), and [source archives](.archive/README.md) preserve requirements and observed results.
