# Sensai UX Research for Codex

This local plugin packages the supplied Sensai research engine with Codex skills, its methodology docs, architecture, memory rules, and golden evaluation fixtures. Bun is needed for the bundled deterministic CLI. The installed package includes the CLI's JavaScript dependencies.

## Install from a local marketplace

Run from the React workspace root:

```sh
codex plugin marketplace add ./plugin
codex plugin add sensai-ux-research@sensai-local
```

For desktop installation, register the marketplace, then choose **Sensai Local** and install **Sensai UX Research** from the Plugins Directory. Open a new chat after installation. The marketplace can also be relocated with its `.agents/plugins/marketplace.json` and `codex/` directory intact. [OpenAI local plugin installation guide](https://developers.openai.com/plugins/build/plugins#install-a-local-plugin-manually)

Ask for research intake with `$sensai-research`, plan methods and sampling with `$sensai-methods`, or validate and review with `$sensai-review`. The plugin declares skills only. The supplied Claude hooks retain their original event configuration.

## Deterministic commands

Run these from the plugin folder or use absolute paths to the bundled scripts. Supply paths to the user's authorised project directory.

| Action | Command |
| --- | --- |
| Intake | `bun runtime/cli/intake.js <context.json>` |
| Method selection | `bun runtime/cli/methods.js <context.json>` |
| Sampling | `bun runtime/cli/sampling.js <context.json>` |
| Brief and evidence validation | `bun runtime/cli/validate.js <project-dir>` |
| Record review | `bun runtime/cli/review.js <project-dir> <review.json>` |
| Record feedback | `bun runtime/cli/feedback.js <project-dir> <event-json>` |
| Checkpoint and resume | `bun runtime/cli/checkpoint.js write <project-dir> <step>` and `bun runtime/cli/checkpoint.js resume <project-dir>` |
| Golden and negative evaluations | `bun runtime/cli/eval.js --fixtures ./fixtures --cards <writable-directory>` |

The React workbench can download a validated `context.json` for these commands. Use the [methodology](docs/RESEARCH-METHODOLOGY.md), [architecture](docs/ARCHITECTURE.md), [memory model](docs/MEMORY.md), and [supervision policy](SUPERVISOR.md) for governance and provenance. Fixture outcomes are engineering evidence. Human review remains necessary for claim support, recruitment, publication, and durable methodology changes. The source records survey instrument construction and longer feedback loops as future work. [Source status](plans/STATE.md) · [Next work](plans/NEXT.md)

Regenerate the bundled runtime and references from the original source with `npm run build:plugin` at the React workspace root.
