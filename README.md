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

## Install the Codex plugin

The supplied Claude source is in [plugin/sensai-ux](plugin/sensai-ux/README.md). The installable [Codex package](plugin/codex/README.md) includes its research engine, docs, and evaluation fixtures. Bun runs the packaged CLI.

```sh
codex plugin marketplace add ./plugin
codex plugin add sensai-ux-research@sensai-local
```

Use `$sensai-research`, `$sensai-methods`, or `$sensai-review` in a new chat. Follow the package guide to install through the desktop Plugins Directory or rebuild from source. [Codex package guide](plugin/codex/README.md)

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
