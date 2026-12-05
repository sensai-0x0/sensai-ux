# sensai-uiux

A Claude Code plugin for evidence-driven UI/UX research. Describe a product and it runs an
adaptive intake that asks only for missing decision-critical context, writes a research brief,
validates that every claim cites real evidence, gets an independent review from a different
agent, records feedback, and checkpoints so work can resume.

It never invents participants, quotes, statistics or results.

## Use

Install the locked dependencies from the plugin root with `bun install --frozen-lockfile`. Then
launch Claude Code from the project where you want to keep the research files:

```sh
claude --plugin-dir "$HOME/.claude/plugins/sensai-ux"
```

Start from a description or choose **Download context.json** in the Product Researcher workbench's
**Project** tab. Review the export locally and remove credentials, sensitive code and participant
information before confirming that Claude Code may use it:

```text
/sensai-uiux:start <product description>
/sensai-uiux:start --context "/absolute/path/to/context.json"
```

Research drafts and review records are written under `research/<project>/` in your project. Context
import uses the export's project slug and refuses to overwrite an existing project. The local brief
review is separate from Product Researcher phase approvals and publication.

For feature status, see [the roadmap state](plans/STATE.md).

## Develop

```sh
bun install --frozen-lockfile
bun run verify     # typecheck + tests with coverage + eval gates
claude plugin validate .
```

See `AGENTS.md` for invariants and workflow, `SUPERVISOR.md` for governance.
