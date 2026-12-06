# Shared development log

Initial state: v0.3 specification; no runtime implementation, integration installation or installed-Codex/Claude hook smoke test has been verified. This log is shared by both harnesses; never record participant data, credentials or raw transcripts.

Append compact records, not conversation summaries:

- Date / agent / slice ID(s):
- Status: planned | in-progress | verified | blocked (verified requires observed acceptance evidence)
- Target paths and prerequisite evidence:
- Tests / exact command / result (or not run + reason):
- Decisions and approval reference (if applicable):
- Blocker / next action:

Do not mark a phase complete because a coding task passed. Runtime research checkpoint status remains in the product gate/evidence system once implemented.

## 2026-12-05 / Codex / Workspace consolidation and React baseline

- Status: workspace slice verified below. Related specs are UI_PACKAGES, MAP and ROOT. GRAPH_VIEW, GRAPH_PAGE and research gate runtime are outside this slice because their API, data and policy prerequisites are still specifications.
- Scope: preserve and deduplicate seven supplied ZIPs, adopt the validated v0.4 planning bundle, update both AGENTS files, and implement the local phase and implementation-spec explorer from the root.
- Target paths: `plans/`, `.archive/`, workspace instructions, root npm configuration and `src/`. Exit checks cover archive integrity, three plan validators, application tests, type checking, production build and a local browser smoke.
- Baseline: the initial root had no Git metadata and no validator scripts or React source. The unpacked v0.4 copy passed both specification validators and the 45-contract eval catalog validator. The validation pack contains a separate offline Python fixture, so its results do not establish React or research readiness.

### Evaluation scope added

- Use RULE-01, RULE-02, RULE-03, RULE-04, RULE-05 and RULE-06 for the workspace slice. Add WORKSPACE_UI and WORKSPACE_EVAL contracts and runnable browser cases in a separate WORKSPACE suite.
- Acceptance covers deep-linked phase navigation, manifest search and acceptance details, evaluation discovery with readiness labels, and the local read-only production bundle. Keep the 45 upstream evaluation oracles unchanged and keep research promotion outside engineering reports.

### Verified results

- Archive verification compared every unpacked file with its ZIP bytes across seven archive paths (965 file entries, including the Sensai alias). The archive's offline evidence-handoff reference passed all 17 tests with `python3 -m unittest discover -s tests -v` from its `poc/evidence-handoff/` directory.
- `python3 plans/scripts/validate_spec.py` passed for 276 entries and 853 dependencies. `python3 plans/scripts/validate_codex.py` passed for 10 static skill definitions and the inactive examples. `python3 plans/scripts/run_evals.py --validate` validated 49 contracts. All 45 upstream case files and catalog entries matched the archived baseline. `python3 plans/scripts/test_eval_runner.py` passed 14 tests.
- With Node 24.7.0 on PATH, `npm ci --offline --no-audit --no-fund --logs-max=0` installed from the lockfile. `npm test` passed 3 tests and `npm run build` passed TypeScript checking and produced the Vite bundle. A local Vite development smoke verified HTTP 200 for the root and TSX entry and HTTP 403 for the archived ZIP URL.
- With Node 24.7.0 on PATH, `PLAYWRIGHT_CHANNEL=chrome python3 plans/scripts/run_evals.py --run --phase WORKSPACE` returned `PASS_SELECTED` for EV-WORKSPACE-01 through EV-WORKSPACE-04. The first direct browser run exposed a 200 app-shell response for an absent archive URL. Vite was switched to MPA serving so the hash-routed app preserves HTTP 404 for absent assets. The selected evaluations passed on the subsequent production preview.
- `python3 plans/scripts/run_evals.py --run --phase G02` returned `NOT_PASS` with five `NOT_IMPLEMENTED` cases and one `HOLD_REVIEW`, as expected at the current readiness. Native installed-harness smoke checks and real research execution remain pending.

## 2026-12-05 / Codex / Functional project workspace

- Status: local project workspace and Codex package verified below. No new archive was found under `plans/`. The active v0.4 manifest and previously verified React workspace provided the baseline.
- Scope: local project brief, read-only pinned public GitHub metadata or an explicitly labelled offline fixture, revision history, accessible Cytoscape evidence graph, deterministic research and handoff drafts, and engineering evaluations. Adopt a browser-local metadata store for this slice. The production database and authenticated approval/participant runtime are separate contracts.
- Related IDs: WORKSPACE_UI, WORKSPACE_EVAL, MAP, GATE_POLICY, GITHUB, SNAPSHOT, GRAPH_VIEW, REFRESH, SURVEY_DESIGN, HYPOTHESES, PROTOCOL, MEMO, ISSUE_DRAFT. Apply RULE-01 through RULE-06.
- Target paths: root `src/research/`, React navigation and styles, root tests, and corresponding planning/evaluation entries. Use mocked transport only at the external GitHub HTTP boundary. Real participant data, credentials, publication, write-back, and live capture are outside this local implementation.

### Sensai integration and verified results

- Reused the supplied plugin's intake, typed method catalogue, sampling, and evidence checks. The app exposes its original docs and exports compatible intake JSON. WORKSPACE_CODEX_PACKAGE adds a separate skills-only local marketplace package with the same engine, unchanged source docs and frozen fixtures. The supplied nested checkout retains its existing changes.
- All seven original ZIPs and unpacked trees still match. `python3 plans/scripts/validate_spec.py` passed for 283 entries and 872 links. `python3 plans/scripts/validate_codex.py` passed for 10 static skill definitions. `python3 plans/scripts/run_evals.py --validate` validated 53 contracts, and `python3 plans/scripts/test_eval_runner.py` passed 14 tests.
- With Node 24.7.0, `npm ci --offline --no-audit --no-fund --logs-max=0` installed 154 packages, `npm run build` passed type checking and bundling, and `npm test` passed three unit tests. `PLAYWRIGHT_CHANNEL=chrome npm run test:browser` passed eight cases against the production build. `PLAYWRIGHT_CHANNEL=chrome python3 plans/scripts/run_evals.py --run --phase WORKSPACE` independently returned eight case passes and `PASS_SELECTED`. GitHub requests were tested with controlled responses at the HTTP boundary. Desktop intake and mobile reference rendered in a Chrome development smoke check.
- `npm run build:plugin` succeeded using Bun 1.3.14. `bun plugin/codex/runtime/cli/eval.js --cards <temporary-dir>` passed 2/2 golden cases, rejected 2/2 seeded cases and reported 100% citation validity. Codex 0.174.0 listed `sensai-ux-research@sensai-local` as available using temporary CLI marketplace overrides. User-level settings and native hooks were kept out of the smoke check.
- The supplied source's `bun test --coverage` run reported 338 passes and one failure in the legacy documentation contract, which expects the removed `agents/` directory. The source metadata, CLI and fixtures were reused without changing that checkout. Formal research execution, participant capture, and external writes remain gated by separate implementation and human approval.

## 2026-12-05 / Codex / v0.4 archive reference

- Plan: extract the ZIP into its named directory, compare it with the archived baseline and active plans, and expose the shared phase map, gates, build order, decisions, harness guidance, eval loop and manifest dependencies in the React app. Related IDs: MAP, GATE_POLICY, OPEN, EVAL_LOOP, WORKSPACE_UI. Verify navigation and a policy dependency in a new WORKSPACE case.
- Baseline: all 277 archive files are represented in the active plans. Thirteen active files contain local updates. The source archive SHA-256 matches the earlier archived copy.

## 2026-12-05 / Codex / Claude Code handoff for Product Researcher intake

- Status: local import, plugin discovery and engineering fixtures verified. Scope `WORKSPACE_PROJECT` and `EV-WORKSPACE-05`. Prerequisites were the workbench's typed `context.json` export and the installed SensAI research engine. Apply RULE-01 through RULE-06. Phase execution, finalisation and publication require the shared gate runtime and scoped approval.
- Implemented in `/Users/nullzero/.claude/plugins/sensai-ux` at observed checkout `4183b9c`. The intake command imports a confirmed de-identified export into a new local project using the existing context schema, and refuses to replace existing projects. Independent engineering review identified privacy, literal path handling, path substitution and rollback issues that were addressed with command changes and regression tests. The concurrent checkout restored the standard `agents/` directory. Claude Code discovers both research agents there.
- `bun run typecheck` passed. `bun test` passed 365 tests, including the subprocess hook test and import coverage for shell-special filenames, symlinks, a directory swap, a failed write and retry, and intake checkpoint and method selection. `bun run eval --cards /tmp/sensai-plugin-fqdlfv36-final-cards` passed 2/2 golden fixtures, rejected 2/2 seeded fixtures and reported 100% citation validity. Bun 1.4.5 was installed in the user-local bin directory after checking the npm package integrity.
- `/opt/homebrew/bin/claude plugin validate .` listed the start command, four skills, two agents and three existing hooks. It passed with warnings about root context loading and the catalog icon. An authenticated Claude session and native hook firing inside a session were not exercised. `bun run verify` exited at the existing coverage check despite 365 passing tests and 98.61% aggregate line coverage. The unchanged baseline also exited 1 at `bun test --coverage`, with 353 passing tests.
- `python3 .archive/active-plan/scripts/validate_spec.py`, `python3 .archive/active-plan/scripts/validate_codex.py` and `python3 .archive/active-plan/scripts/run_evals.py --validate` passed with the Homebrew Python. `PLAYWRIGHT_CHANNEL=chrome ./node_modules/.bin/playwright test -g test_workspace_05` passed directly. The catalog runner reported `ERROR` for the selected case, and that result is recorded separately from the direct browser check.
- Follow-up: the existing local review record identifies the artifact by name. A `reviewed` checkpoint is not proof of approval for a particular revision or a Product Researcher phase. No research phase was advanced.

## 2026-12-06 / App-only branch integration

- Replaced the unconfigured engine gitlink with the unchanged browser-only subset from its original pin: 17 TypeScript modules and four methodology documents. Removed installable plugin distribution from the current app tree and documented the `context.json` boundary. Plugin branches and historical app commits are not rewritten; the active manifest and gate policy are unchanged.
- Fresh worktree: `npm ci --ignore-scripts`, typecheck and production build, three unit tests, and all ten workspace browser cases passed. Browser checks used an explicit local Chromium binary with the same production preview. All three static validators and 14 evaluation-runner unit tests passed.
- The synthetic browser download imported into the separately checked-out `develop` plugin CLI. Its JSON matched the download, methods and intake checkpoint ran, and a repeat import was refused without mutation. This did not exercise an authenticated Claude session, approve a phase or write to a live service.
