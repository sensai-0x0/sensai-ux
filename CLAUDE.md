# CLAUDE.md

@AGENTS.md

Everything above is shared with every agent tool. What follows is specific to Claude Code.

## Claude Code setup

- **Package manager:** bun only.
- **Hooks** (`hooks/hooks.json`):
  - The PostToolUse hook validates every write under `research/**`.
  - Exit code 2 means the artifact failed its schema or evidence check. Fix the artifact before moving on.
  - Set `SENSAI_UIUX_HOOKS_DISABLED=1` to turn the hooks off.
- **Subagents** (`.agents/`). The agent that writes an artifact never reviews it.

| Agent | Role | May write |
|---|---|---|
| `research-author` | Writes intake, brief and evidence | `research/<project>/**` |
| `independent-reviewer` | Checks artifacts and returns a `ReviewRecord` | Nothing (read-only) |

- **Skills:**
  - `intake` captures the research context and asks only for missing critical fields.
  - `research-brief` writes the brief from a validated context.
- **Supervisor:** read [`SUPERVISOR.md`](SUPERVISOR.md) for orchestration, approvals and the three loops.
