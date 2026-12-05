import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { USAGE } from "../../src/cli/usage";

const ROOT = resolve(import.meta.dir, "../..");
const DOCS = ["commands", "skills", "agents"].flatMap((d) =>
  readdirSync(join(ROOT, d), { recursive: true }).filter((f) => String(f).endsWith(".md")).map((f) => join(d, String(f))));

test("the Claude manifest loads both start-command agents from agents", () => {
  const manifest = JSON.parse(readFileSync(join(ROOT, ".claude-plugin/plugin.json"), "utf8"));
  expect(manifest.agents).toEqual([
    "./agents/research-author.md",
    "./agents/independent-reviewer.md",
  ]);
  for (const path of manifest.agents) {
    const name = path.split("/").at(-1)?.replace(/\.md$/, "");
    expect(readFileSync(join(ROOT, path), "utf8").split("---")[1]).toContain(`\nname: ${name}\n`);
  }
});

const INVOCATION = /bun "\$\{CLAUDE_PLUGIN_ROOT\}\/src\/cli\/([a-z-]+)\.ts"([^`\n]*)/g;

const invocations = DOCS.flatMap((file) =>
  [...readFileSync(join(ROOT, file), "utf8").matchAll(INVOCATION)].map((m) => ({
    file, cli: m[1] as string, args: (m[2] ?? "").trim().split(/\s+/).filter((a) => a && !a.startsWith("|") && a !== "<<<"),
  })));

describe("review H1: documented CLI invocations match the CLIs", () => {
  test("documents reference at least the M0 CLIs", () => {
    const clis = new Set(invocations.map((i) => i.cli));
    ["validate", "intake", "methods", "sampling", "review", "feedback", "checkpoint"].forEach((c) => expect(clis).toContain(c));
  });
  test.each(invocations.map((i) => [`${i.file}: ${i.cli} ${i.args.join(" ")}`, i] as const))("%s", (_n, inv) => {
    const spec = USAGE[inv.cli];
    expect(spec).toBeDefined();
    const variants = spec?.variants ?? [];
    const matches = variants.some((v) => {
      const required = v.filter((a) => !a.startsWith("["));
      const fixed = v.map((a, i) => (/^[a-z]+$/.test(a) ? [i, a] as const : undefined)).filter((x) => x !== undefined);
      return inv.args.length >= required.length && inv.args.length <= v.length
        && fixed.every(([i, a]) => inv.args[i] === a);
    });
    expect(matches).toBe(true);
  });
});
