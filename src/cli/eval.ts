import { execSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { gatesPass, runAll, type FixtureResult } from "../eval/run";
import { systemClock, type Clock } from "../util/clock";
import { EXIT, main, processIo, type Io } from "./io";

const ROOT = resolve(import.meta.dir, "../..");

function flag(args: readonly string[], name: string, fallback: string): string {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? (args[i + 1] as string) : fallback;
}

function commit(): string {
  try {
    return execSync("git rev-parse --short HEAD", { cwd: ROOT, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return "unknown";
  }
}

const mark = (ok: boolean) => (ok ? "✓" : "✗");

function goldenLine(f: FixtureResult): string {
  const steps = f.golden.steps.map((s) => (s.ok ? s.step : `${s.step}(${s.detail ?? "failed"})`));
  return `${mark(f.golden.ok)} ${f.name} golden  ${steps.join(" → ")}`;
}

function badLine(f: FixtureResult): string {
  const caught = [...f.bad.validation_codes, ...f.bad.review_codes].join(", ");
  const missing = f.bad.missing_codes.length > 0 ? ` MISSING: ${f.bad.missing_codes.join(", ")}` : "";
  return `${mark(f.bad.rejected)} ${f.name} bad     caught: ${caught}${missing}`;
}

export function run(args: readonly string[], io: Io = processIo, clock: Clock = systemClock): number {
  const fixtures = flag(args, "--fixtures", join(ROOT, "fixtures"));
  const cards = flag(args, "--cards", join(ROOT, "evals", "cards"));
  const card = { ...runAll(fixtures, clock), commit: commit() };
  const pass = gatesPass(card);
  mkdirSync(cards, { recursive: true });
  const name = `${card.created_at.replace(/[:.]/g, "-")}-${card.commit}.json`;
  writeFileSync(join(cards, name), `${JSON.stringify(card, null, 2)}\n`);
  card.fixtures.forEach((f) => {
    io.stdout(goldenLine(f));
    io.stdout(badLine(f));
  });
  card.gates.forEach((g) => io.stdout(`${g.pass ? "PASS" : "FAIL"} ${g.name}: ${g.value}`));
  io.stdout(`card: ${join(cards, name)}`);
  return pass ? EXIT.ok : EXIT.fail;
}

main(import.meta, (a) => run(a));
