import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import * as fs from "node:fs";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { run as intake } from "../../src/cli/intake";
import { captureIo } from "../cli/io";
import { CONTEXT } from "../fixture-dir";

const INTAKE = resolve(import.meta.dir, "../../src/cli/intake.ts");
let root: string;
let download: string;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "sensai-context-"));
  download = join(root, "team's $SENSAI_CONTEXT exported context.json");
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

function importContext(value: unknown) {
  writeFileSync(download, JSON.stringify(value));
  const io = captureIo();
  return { ...io, exitCode: intake(["import", download], io, root) };
}

test("imports the workspace context into a new project and leaves the export intact", () => {
  const data = { ...CONTEXT, hypotheses: ["A shorter flow may help"], audience: ["First-time customers"] };
  writeFileSync(download, JSON.stringify(data));
  const literal = (path: string) => `'${path.replaceAll("'", "'\\''")}'`;
  const command = `${literal(process.execPath)} ${literal(INTAKE)} import ${literal(download)}`;
  const result = Bun.spawnSync(["/bin/sh", "-c", command], { cwd: root });
  expect(result.exitCode).toBe(0);
  expect(result.stdout.toString().trim()).toBe("research/demo/context.json");
  const imported = join(root, result.stdout.toString().trim());
  expect(JSON.parse(readFileSync(imported, "utf8"))).toEqual(data);
  expect(readFileSync(download, "utf8")).toBe(JSON.stringify(data));
  expect(Bun.spawnSync([process.execPath, INTAKE, imported], { cwd: root }).exitCode).toBe(0);
  const runCli = (script: string, ...args: string[]) => Bun.spawnSync(
    [process.execPath, join(dirname(INTAKE), script), ...args], { cwd: root },
  );
  expect(runCli("checkpoint.ts", "write", dirname(imported), "intake").exitCode).toBe(0);
  expect(runCli("methods.ts", imported).exitCode).toBe(0);
});

test.each([
  ["missing required fields", { project: "demo" }, 3],
  ["unsafe project slug", { ...CONTEXT, project: "../outside" }, 1],
  ["unexpected fields", { ...CONTEXT, participant_responses: ["private value"] }, 1],
  ["unexpected nested fields", { ...CONTEXT, survey_parameters: {
    population: 10, confidence: 0.95, margin: 0.1, sampling_frame: "Synthetic frame",
    non_response_risks: ["Synthetic risk"], participant_responses: ["private value"],
  } }, 1],
])("rejects %s before creating a project", (_label, data, exitCode) => {
  const result = importContext(data);
  expect(result.exitCode).toBe(exitCode);
  expect(result.out()).toBe("");
  expect(result.err()).not.toContain("private value");
  expect(existsSync(join(root, "research"))).toBe(false);
});

test("reports missing or invalid JSON without printing file contents", () => {
  const io = captureIo();
  expect(intake(["import", download], io, root)).toBe(1);
  writeFileSync(download, "private value");
  expect(intake(["import", download], io, root)).toBe(1);
  expect(io.err()).toContain("Cannot read the context export as JSON.");
  expect(io.err()).not.toContain("private value");
});

test("refuses to replace an existing project context", () => {
  expect(importContext(CONTEXT).exitCode).toBe(0);
  const path = join(root, "research/demo/context.json");
  const existing = readFileSync(path, "utf8");
  expect(importContext({ ...CONTEXT, decision: "Different decision" }).exitCode).toBe(1);
  expect(readFileSync(path, "utf8")).toBe(existing);
});

test("refuses research or project directory symlinks", () => {
  const outside = join(root, "outside");
  mkdirSync(outside);
  const research = join(root, "research");
  symlinkSync(outside, research, "dir");
  expect(importContext(CONTEXT).exitCode).toBe(1);
  expect(existsSync(join(outside, "demo"))).toBe(false);
  rmSync(research);
  mkdirSync(research);
  symlinkSync(outside, join(research, "demo"), "dir");
  expect(importContext(CONTEXT).exitCode).toBe(1);
  expect(existsSync(join(outside, "context.json"))).toBe(false);
});

test("rejects a research directory swapped for a symlink before entering it", () => {
  const outside = join(root, "outside");
  const research = join(root, "research");
  mkdirSync(outside);
  const chdir = process.chdir;
  const swap = spyOn(process, "chdir").mockImplementation((path) => {
    if (path === research) {
      renameSync(research, join(root, "old-research"));
      symlinkSync(outside, research, "dir");
    }
    chdir(path);
  });
  try {
    expect(importContext(CONTEXT).exitCode).toBe(1);
    expect(existsSync(join(outside, "demo"))).toBe(false);
  } finally {
    swap.mockRestore();
  }
});

test("removes an incomplete project reservation after a failed write and allows retry", () => {
  writeFileSync(download, JSON.stringify(CONTEXT));
  const fail = spyOn(fs, "writeFileSync").mockImplementationOnce(() => { throw new Error("test write failure"); });
  try {
    expect(intake(["import", download], captureIo(), root)).toBe(1);
  } finally {
    fail.mockRestore();
  }
  expect(existsSync(join(root, "research/demo"))).toBe(false);
  expect(importContext(CONTEXT).exitCode).toBe(0);
});
