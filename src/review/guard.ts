import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ReviewRecord } from "../schemas/review";
import { appendJsonl } from "../util/jsonl";
import { error, type Issue } from "../validate/issue";
import { parseFrontMatter } from "../validate/markdown";
import { validateProject } from "../validate/project";

export const REVIEWS_FILE = "reviews.jsonl";

const normalise = (id: string) => id.trim().toLowerCase().replace(/^(agent|subagent|human|hook):/, "");
export const sameIdentity = (a: string, b: string): boolean => normalise(a) === normalise(b);

function artifactAuthor(dir: string, artifact: string): string | undefined {
  try {
    const author = parseFrontMatter(readFileSync(join(dir, artifact), "utf8"))?.data.author;
    return typeof author === "string" ? author : undefined;
  } catch {
    return undefined;
  }
}

/** Independent-review guard (CA-01). Returns issues; empty means the review may be recorded. */
export function checkReview(dir: string, raw: unknown): Issue[] {
  const parsed = ReviewRecord.safeParse(raw);
  if (!parsed.success) {
    return [error("REVIEW_SCHEMA", parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "))];
  }
  const r = parsed.data;
  const actualAuthor = artifactAuthor(dir, r.artifact);
  const issues: Issue[] = [];
  if (actualAuthor === undefined) issues.push(error("AUTHOR_UNKNOWN", `${r.artifact} has no front-matter author`));
  if (actualAuthor !== undefined && !sameIdentity(actualAuthor, r.author)) {
    issues.push(error("AUTHOR_MISMATCH", `review says author "${r.author}", artifact says "${actualAuthor}"`));
  }
  const authors = [r.author, actualAuthor].filter((a): a is string => a !== undefined);
  if (authors.some((a) => sameIdentity(a, r.reviewer))) {
    issues.push(error("SELF_REVIEW", `"${r.reviewer}" may not review its own work`));
  }
  if (r.verdict === "approve" && !validateProject(dir).ok) {
    issues.push(error("APPROVAL_OF_INVALID", "cannot approve an artifact that fails deterministic validation"));
  }
  return issues;
}

export function recordReview(dir: string, raw: unknown): { ok: boolean; issues: Issue[] } {
  const issues = checkReview(dir, raw);
  if (issues.length > 0) return { ok: false, issues };
  appendJsonl(join(dir, REVIEWS_FILE), ReviewRecord.parse(raw));
  return { ok: true, issues };
}
