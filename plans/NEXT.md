# Next

**M1: the research engine.** It starts with F09, method selection, then F10 (audience and sampling), F11 (survey), F12 (interview and usability) and F13 (personas).

**First task, F09.** Turn the method-selection table in `docs/RESEARCH-METHODOLOGY.md` into a deterministic `selectMethods(context)` that returns:
- the methods
- the artifacts they produce
- the rationale for each

It also needs a `method-selection` skill, and a golden fixture case for sentinel-cyber (discovery) and butler (usability).

**Acceptance:**
- Each research type maps to at least one method.
- Mixed-methods combines its parts.
- Nothing is selected without a matching need.
- Both fixtures produce the expected method set.

**Improvement candidates** (proposed by the agent; need human approval before they enter methodology memory):
1. Hash-chained logs plus a keyed checkpoint MAC (M4), which would remove the tamper limitations.
2. A participant register (M1, F13), so invented named people can be detected deterministically.
3. A Bash write-guard backed by the hash chain instead of regexes.
4. A loop-vocabulary gate (`fast`, `session`, `metacognitive`), following the sentinel pattern.
