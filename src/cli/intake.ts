import { linkSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, rmdirSync, statSync, writeFileSync, type Stats } from "node:fs";
import { join, resolve } from "node:path";
import { assessIntake } from "../intake/missing-fields";
import { ResearchContext } from "../schemas/context";
import { EXIT, main, processIo, type Io } from "./io";
import { usageLine } from "./usage";

function sameDirectory(actual: Stats, expected: Stats): boolean {
  return actual.isDirectory() && actual.dev === expected.dev && actual.ino === expected.ino;
}

function atDirectory(path: string, action: () => void, expected = lstatSync(path)): void {
  if (!expected.isDirectory()) throw new Error("Expected a real directory");
  const previous = process.cwd();
  process.chdir(path);
  try {
    if (!sameDirectory(statSync("."), expected)) throw new Error("Directory changed");
    action();
  } finally {
    process.chdir(previous);
  }
}

function saveContext(research: string, context: ResearchContext): void {
  mkdirSync(research, { recursive: true, mode: 0o700 });
  atDirectory(research, () => {
    mkdirSync(context.project, { mode: 0o700 });
    const reservation = lstatSync(context.project);
    try {
      atDirectory(context.project, () => {
        const temporary = mkdtempSync(".context-");
        try {
          const draft = join(temporary, "context.json");
          writeFileSync(draft, `${JSON.stringify(context, null, 2)}\n`, { flag: "wx", mode: 0o600 });
          linkSync(draft, "context.json");
        } finally {
          rmSync(temporary, { recursive: true, force: true });
        }
      }, reservation);
    } catch (error) {
      // Remove only the empty reservation. A concurrent writer's files are preserved.
      try {
        if (sameDirectory(lstatSync(context.project), reservation)) rmdirSync(context.project);
      } catch { /* Preserve the original failure. */ }
      throw error;
    }
  });
}

function importContext(source: string, io: Io, cwd: string): number {
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(resolve(cwd, source), "utf8"));
  } catch {
    io.stderr("Cannot read the context export as JSON.");
    return EXIT.fail;
  }
  const assessment = assessIntake(raw);
  if (assessment.errors.length > 0) {
    io.stderr("Invalid research context. Export a valid context.json from the Product Researcher workspace.");
    return EXIT.fail;
  }
  if (!assessment.complete) {
    io.stderr(`Complete these intake fields in the workspace before exporting: ${assessment.missing.join(", ")}.`);
    return EXIT.incomplete;
  }
  const context = ResearchContext.safeParse(raw);
  if (!context.success) {
    io.stderr("The export contains fields outside the research context schema.");
    return EXIT.fail;
  }
  try {
    saveContext(join(cwd, "research"), context.data);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    io.stderr(code === "EEXIST"
      ? "The research path or project already exists. Use the existing project or choose a new slug."
      : "Could not save the imported context in this workspace.");
    return EXIT.fail;
  }
  io.stdout(join("research", context.data.project, "context.json"));
  return EXIT.ok;
}

export function run(args: readonly string[], io: Io = processIo, cwd: string = process.cwd()): number {
  const [path, source] = args;
  if (path === "import" && source && args.length === 2) return importContext(source, io, cwd);
  if (!path || args.length > 1) {
    io.stderr(usageLine("intake"));
    return EXIT.usage;
  }
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    io.stderr(`cannot read ${path}: ${(e as Error).message}`);
    return EXIT.fail;
  }
  const a = assessIntake(raw);
  io.stdout(JSON.stringify(a, null, 2));
  if (a.errors.length > 0) return EXIT.fail;
  return a.complete ? EXIT.ok : EXIT.incomplete;
}

main(import.meta, run);
