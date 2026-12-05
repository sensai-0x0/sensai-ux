---
name: sensai-methods
description: Select UX research methods and plan recruitment, sampling, and conditional artifacts from a validated research context.
---

Read the bundled [research methodology](../../docs/RESEARCH-METHODOLOGY.md) and [CLI reference](../../README.md). Resolve `<plugin-root>` from this installed skill. Use the same local `context.json` for both commands.

```sh
bun "<plugin-root>/runtime/cli/methods.js" "<context.json>"
bun "<plugin-root>/runtime/cli/sampling.js" "<context.json>"
```

Show the suggested methods, why each applies, artifacts, sampling-rule sources, assumptions and open inputs. Ask for missing mixed-method components or survey parameters. Quantitative outputs are planning sizes subject to their stated assumptions. The user must approve recruitment and privacy arrangements. Keep the survey instrument as a draft or an open task when the source methodology gives no approved rule for an item.
