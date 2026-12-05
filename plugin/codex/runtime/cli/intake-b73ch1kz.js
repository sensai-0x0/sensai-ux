// @bun
import {
  ReviewRecord,
  error,
  parseFrontMatter,
  sameIdentity,
  validateProject
} from "./intake-6dpybd4a.js";
import {
  appendJsonl
} from "./intake-chqe4x23.js";

// plugin/sensai-ux/src/review/guard.ts
import { existsSync, readFileSync } from "fs";
import { join } from "path";
var REVIEWS_FILE = "reviews.jsonl";
var REVIEWABLE = new Set(["brief.md"]);
function artifactAuthor(dir, artifact) {
  const path = join(dir, artifact);
  if (!existsSync(path))
    return;
  const author = parseFrontMatter(readFileSync(path, "utf8"))?.data.author;
  return typeof author === "string" ? author : undefined;
}
function identityIssues(r, actualAuthor) {
  const authors = [r.author, actualAuthor].filter((a) => a !== undefined);
  return [
    ...actualAuthor === undefined ? [error("AUTHOR_UNKNOWN", `${r.artifact} has no front-matter author`)] : [],
    ...actualAuthor !== undefined && !sameIdentity(actualAuthor, r.author) ? [error("AUTHOR_MISMATCH", `review says author "${r.author}", artifact says "${actualAuthor}"`)] : [],
    ...authors.some((a) => sameIdentity(a, r.reviewer)) ? [error("SELF_REVIEW", `"${r.reviewer}" may not review its own work`)] : []
  ];
}
function checkReview(dir, raw) {
  const parsed = ReviewRecord.safeParse(raw);
  if (!parsed.success) {
    return [error("REVIEW_SCHEMA", parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "))];
  }
  const r = parsed.data;
  if (!REVIEWABLE.has(r.artifact)) {
    return [error("ARTIFACT_INVALID", `artifact must be one of: ${[...REVIEWABLE].join(", ")}`)];
  }
  const approvalOfInvalid = r.verdict === "approve" && !validateProject(dir).ok ? [error("APPROVAL_OF_INVALID", "cannot approve an artifact that fails deterministic validation")] : [];
  return [...identityIssues(r, artifactAuthor(dir, r.artifact)), ...approvalOfInvalid];
}
function recordReview(dir, raw) {
  const issues = checkReview(dir, raw);
  if (issues.length > 0)
    return { ok: false, issues };
  appendJsonl(join(dir, REVIEWS_FILE), ReviewRecord.parse(raw));
  return { ok: true, issues };
}

export { checkReview, recordReview };
