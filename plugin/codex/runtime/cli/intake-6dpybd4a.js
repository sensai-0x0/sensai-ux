// @bun
import {
  ResearchContext
} from "./intake-c5v8saj6.js";
import {
  readJsonl
} from "./intake-chqe4x23.js";
import {
  EvidencePointer,
  IsoDate,
  NonBlank,
  exports_external
} from "./intake-svg234jr.js";

// plugin/sensai-ux/src/validate/project.ts
import { existsSync as existsSync2, readFileSync as readFileSync2 } from "fs";
import { join as join2 } from "path";

// plugin/sensai-ux/src/validate/issue.ts
var error = (code, message, line) => line === undefined ? { code, message, severity: "error" } : { code, message, severity: "error", line };
var warning = (code, message) => ({ code, message, severity: "warning" });
var withFile = (file) => (i) => ({ ...i, file });

// plugin/sensai-ux/src/validate/markdown.ts
var FM_LINE = /^([a-z_]+):\s*(.*)$/;
var unquote = (s) => {
  const t = s.trim();
  return t.length >= 2 && /^(["']).*\1$/.test(t) ? t.slice(1, -1) : t;
};
function parseValue(raw) {
  const v = raw.trim();
  if (v.startsWith("[") && v.endsWith("]")) {
    return v.slice(1, -1).split(",").map(unquote).filter((s) => s.length > 0);
  }
  return unquote(v);
}
function parseFrontMatter(text) {
  const lines = text.split(`
`);
  if (lines[0]?.trim() !== "---")
    return;
  const end = lines.findIndex((l, i) => i > 0 && l.trim() === "---");
  if (end < 0)
    return;
  const entries = lines.slice(1, end).flatMap((l) => {
    const m = FM_LINE.exec(l.trim());
    return m ? [[m[1], parseValue(m[2] ?? "")]] : [];
  });
  return { data: Object.fromEntries(entries), endLine: end + 1 };
}
function bodyLines(text) {
  const fm = parseFrontMatter(text);
  return text.split(`
`).map((t, i) => ({ text: t.replace(/\r$/, ""), line: i + 1 })).slice(fm ? fm.endLine : 0);
}
function preamble(text) {
  const lines = bodyLines(text);
  const first = lines.findIndex((l) => /^##\s/.test(l.text));
  return first < 0 ? lines : lines.slice(0, first);
}
function splitSections(text) {
  return bodyLines(text).reduce((acc, l) => {
    const h = /^##\s+(.+?)\s*$/.exec(l.text);
    if (h)
      return [...acc, { title: h[1], line: l.line, lines: [] }];
    const last = acc.at(-1);
    if (!last)
      return acc;
    return [...acc.slice(0, -1), { ...last, lines: [...last.lines, l] }];
  }, []);
}

// plugin/sensai-ux/src/validate/citations.ts
var CITATION = /\[(E\d+(?:\s*,\s*E\d+)*)\]/g;
var hasCitation = (text) => new RegExp(CITATION.source).test(text);
function citedIds(text) {
  const ids = [...text.matchAll(CITATION)].flatMap((m) => (m[1] ?? "").split(",").map((s) => s.trim()));
  return [...new Set(ids)];
}
var stripCitations = (text) => text.replace(CITATION, "");

// plugin/sensai-ux/src/validate/claims.ts
var PEOPLE = "(?:users?|participants?|people|customers?|developers?|analysts?|respondents?|admins?|interviewees?|teams?|companies|organisations?|organizations?)";
var NUMBER_WORDS = "(?:two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundreds?|thousands?|millions?|dozens?)";
var QUANTIFIERS = "(?:most|many|several|few|majority|minority|half|nearly all|almost all)";
var QUANTITY_PATTERNS = [
  new RegExp(`\\b${NUMBER_WORDS}\\b`, "i"),
  new RegExp(`\\b${NUMBER_WORDS}\\s+(?:of|in|out of)\\b`, "i"),
  new RegExp(`\\b${QUANTIFIERS}\\s+(?:of\\s+(?:the\\s+|our\\s+)?)?${PEOPLE}`, "i"),
  new RegExp(`\\bone\\s+(?:of\\s+(?:the\\s+|our\\s+)?)?${PEOPLE}`, "i"),
  new RegExp(`\\b(?:every|each)\\s+${PEOPLE}`, "i"),
  /\bpercent\b|\bper cent\b/i
];
var PARTICIPANT_ID = /\bP\d{1,3}\b/;
var IDENTIFIERS = /\b[A-Za-z][A-Za-z]*[-\s]?v?\d+(?:\.\d+)+\b|\b[A-Z]{2,}[-\s]?\d+\b|\b[A-Za-z]+\d+[A-Za-z]*\b|\bv\d+\b/g;
var DIGIT_QUANTITY = /\d/;
var SPEAKERS = `(?:${PEOPLE}|someone|they|he|she|we|P\\d+|[A-Z][a-z]+)`;
var SAID = new RegExp(`\\b${SPEAKERS}\\s+(?:said|says)\\b`);
var REPORTED = new RegExp(`\\b${SPEAKERS}\\s+(?:told|tells|reported|mentioned|complained|stated|explained)\\s+(?:us|me|them|that|:)`, "i");
var QUOTED_SPANS = [/"([^"]+)"/g, /\u201C([^\u201D]+)\u201D/g, /\u2018([^\u2019]+)\u2019/g, /(?:^|\s)'([^']+)'(?=[\s.,;:!?]|$)/g];
var MIN_QUOTE_WORDS = 3;
function hasNumber(s) {
  if (PARTICIPANT_ID.test(s))
    return true;
  const withoutIds = s.replace(IDENTIFIERS, " ");
  return DIGIT_QUANTITY.test(withoutIds) || QUANTITY_PATTERNS.some((re) => re.test(withoutIds));
}
function hasQuote(s) {
  if (/^\s*>/.test(s))
    return true;
  return QUOTED_SPANS.some((re) => [...s.matchAll(re)].some((m) => (m[1] ?? "").trim().split(/\s+/).length >= MIN_QUOTE_WORDS));
}
var hasReportedSpeech = (s) => SAID.test(s) || REPORTED.test(s);
var HTML_COMMENT = /<!--[\s\S]*?-->/g;
var stripComments = (s) => s.replace(HTML_COMMENT, "");

// plugin/sensai-ux/src/validate/blocks.ts
var BULLET = /^\s*(?:[-*]|\d+\.)\s+\S/;
var CONTINUATION = /^\s{2,}\S/;
var TABLE_ROW = /^\s*\|.*\|\s*$/;
var TABLE_SEPARATOR = /^\s*\|(?:\s*:?-{3,}:?\s*\|)+\s*$/;
function isTableHeader(lines, i) {
  const next = lines[i + 1];
  return TABLE_ROW.test(lines[i]?.text ?? "") && next !== undefined && TABLE_SEPARATOR.test(next.text);
}
function claims(lines) {
  const content = lines.filter((l) => l.text.trim() !== "");
  return content.reduce((acc, l, i) => {
    if (TABLE_SEPARATOR.test(l.text))
      return acc;
    if (isTableHeader(content, i))
      return [...acc, { text: l.text, line: l.line, header: true }];
    const last = acc.at(-1);
    const continues = last !== undefined && CONTINUATION.test(l.text) && !BULLET.test(l.text) && !TABLE_ROW.test(l.text);
    if (continues)
      return [...acc.slice(0, -1), { ...last, text: `${last.text} ${l.text.trim()}` }];
    return [...acc, { text: l.text, line: l.line }];
  }, []);
}

// plugin/sensai-ux/src/validate/brief.ts
var REQUIRED_SECTIONS = [
  "Decision",
  "Research questions",
  "Audience",
  "Method",
  "Evidence",
  "Assumptions",
  "Risks and ethics",
  "Open questions"
];
var REQUIRED_FRONTMATTER = ["project", "artifact", "version", "author", "derived_from"];
var CITED_SECTIONS = new Set(["Decision", "Audience", "Evidence", "Assumptions"]);
var QUESTION_SECTIONS = new Set(["Research questions", "Open questions"]);
var QUESTION_BULLET = /^\s*(?:[-*]|\d+\.)\s+\S.*\?\s*$/;
var HEADING = /^#{1,6}\s/;
var TITLE = /^#\s+\S/;
function frontMatterIssues(text) {
  const fm = parseFrontMatter(text);
  if (!fm)
    return [error("FRONTMATTER_MISSING", "brief must start with --- front-matter ---", 1)];
  return REQUIRED_FRONTMATTER.filter((k) => fm.data[k] === undefined || fm.data[k]?.length === 0).map((k) => error("FRONTMATTER_FIELD", `front-matter is missing "${k}"`, 1));
}
function evidenceNeeded(text, line) {
  if (hasCitation(text))
    return [];
  const bare = stripCitations(text);
  if (hasNumber(bare))
    return [error("NUMBER_UNCITED", "number or quantity without an evidence citation", line)];
  if (hasQuote(bare))
    return [error("QUOTE_UNCITED", "quotation without an evidence citation", line)];
  if (hasReportedSpeech(bare))
    return [error("SPEECH_UNCITED", "reported speech without an evidence citation", line)];
  return [];
}
function preambleIssues(lines) {
  const content = lines.filter((l) => l.text.trim() !== "");
  return content.flatMap((l, i) => {
    if (i > 0 || !TITLE.test(l.text)) {
      return [error("PREAMBLE_CONTENT", "only a single # title may precede the first section", l.line)];
    }
    return evidenceNeeded(l.text, l.line).length > 0 ? [error("TITLE_CLAIM", "the title may not carry an uncited number, quote or speech", l.line)] : [];
  });
}
function structureIssues(sections) {
  const titles = sections.map((s) => s.title);
  const known = (t) => REQUIRED_SECTIONS.includes(t);
  const unknown = sections.filter((s) => !known(s.title)).map((s) => error("SECTION_UNKNOWN", `unexpected section "## ${s.title}"`, s.line));
  const missing = REQUIRED_SECTIONS.filter((r) => !titles.includes(r)).map((r) => error("SECTION_MISSING", `missing section "## ${r}"`));
  const present = titles.filter(known);
  const expected = REQUIRED_SECTIONS.filter((r) => present.includes(r));
  const ordered = present.length === expected.length && present.every((t, i) => t === expected[i]);
  const order = ordered ? [] : [error("SECTION_ORDER", `sections must appear once, in order: ${REQUIRED_SECTIONS.join(", ")}`)];
  return [...unknown, ...missing, ...order];
}
function claimIssue(title, { text, line, header }) {
  if (header)
    return evidenceNeeded(text, line);
  if (HEADING.test(text))
    return [error("HEADING_UNEXPECTED", "sub-headings are not allowed in a brief", line)];
  if (QUESTION_SECTIONS.has(title) && !QUESTION_BULLET.test(text)) {
    const code = title === "Open questions" ? "OPEN_QUESTION_FORMAT" : "QUESTION_FORMAT";
    return [error(code, `"${title}" holds only bullets ending in ?`, line)];
  }
  if (CITED_SECTIONS.has(title) && !hasCitation(text)) {
    return [error("CLAIM_UNCITED", `"${title}" claim has no evidence citation`, line)];
  }
  return evidenceNeeded(text, line);
}
function sectionIssues(s) {
  const visible = s.lines.map((l) => ({ ...l, text: stripComments(l.text) }));
  return claims(visible).flatMap((c) => claimIssue(s.title, c));
}
function validateBrief(text) {
  const sections = splitSections(text);
  return [
    ...frontMatterIssues(text),
    ...preambleIssues(preamble(text)),
    ...structureIssues(sections),
    ...sections.flatMap(sectionIssues)
  ];
}

// plugin/sensai-ux/src/schemas/evidence.ts
var EVIDENCE_KINDS = [
  "doc",
  "analytics",
  "interview",
  "survey",
  "observation",
  "stakeholder",
  "assumption"
];
var EvidenceItem = exports_external.strictObject({
  id: exports_external.string().regex(/^E[1-9]\d*$/, "must be E<n>"),
  source: EvidencePointer,
  kind: exports_external.enum(EVIDENCE_KINDS),
  summary: NonBlank,
  confidence: exports_external.enum(["low", "medium", "high"]),
  collected_at: IsoDate.optional()
}).refine((e) => e.source.startsWith(`${e.kind}:`), {
  message: "kind must match the source pointer prefix (<kind>:<ref>)",
  path: ["kind"]
});
var EvidenceRegister = exports_external.array(EvidenceItem);

// plugin/sensai-ux/src/validate/evidence.ts
var ASSUMPTION_SECTIONS = new Set(["Assumptions", "Open questions"]);
function parseRegister(raw) {
  if (!Array.isArray(raw)) {
    return { items: [], issues: [error("EVIDENCE_SCHEMA", "evidence.json must be an array of EvidenceItem")] };
  }
  return raw.reduce((acc, entry, idx) => {
    const r = EvidenceItem.safeParse(entry);
    if (r.success)
      return { ...acc, items: [...acc.items, r.data] };
    const msg = r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    return { ...acc, issues: [...acc.issues, error("EVIDENCE_SCHEMA", `evidence[${idx}] ${msg}`)] };
  }, { items: [], issues: [] });
}
function duplicateIssues(items) {
  const seen = items.map((i) => i.id);
  const dups = [...new Set(seen.filter((id, i) => seen.indexOf(id) !== i))];
  return dups.map((id) => error("EVIDENCE_DUPLICATE", `evidence id ${id} is defined more than once`));
}
function citationIssues(brief, items) {
  const byId = new Map(items.map((i) => [i.id, i]));
  return splitSections(brief).flatMap((section) => section.lines.flatMap(({ text, line }) => citedIds(text).flatMap((id) => {
    const item = byId.get(id);
    if (!item)
      return [error("CITATION_UNRESOLVED", `[${id}] is not in evidence.json`, line)];
    if (item.kind === "assumption" && !ASSUMPTION_SECTIONS.has(section.title)) {
      return [error("ASSUMPTION_AS_EVIDENCE", `[${id}] is an assumption and cannot support "${section.title}"`, line)];
    }
    return [];
  })));
}
function validateEvidence(brief, register) {
  const { items, issues } = parseRegister(register);
  const used = new Set(citedIds(brief));
  const unused = items.filter((i) => !used.has(i.id)).map((i) => warning("EVIDENCE_UNUSED", `${i.id} is never cited`));
  return [...issues, ...duplicateIssues(items), ...citationIssues(brief, items), ...unused];
}

// plugin/sensai-ux/src/validate/reviews.ts
import { existsSync, readFileSync } from "fs";
import { join } from "path";

// plugin/sensai-ux/src/governance/normalise.ts
var ZERO_WIDTH = /[\u200B-\u200D\u2060\uFEFF]/g;
var QUOTES = /["'`\u201C\u201D\u2018\u2019]/g;
function canonicalIdentity(id) {
  const cleaned = id.normalize("NFKC").replace(ZERO_WIDTH, "").replace(QUOTES, "").trim().toLowerCase();
  const local = cleaned.split(":").at(-1) ?? "";
  return local.replace(/@.*$/, "").replace(/[\s_]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
}
var sameIdentity = (a, b) => canonicalIdentity(a) === canonicalIdentity(b);

// plugin/sensai-ux/src/schemas/review.ts
var ReviewFinding = exports_external.strictObject({
  severity: exports_external.enum(["critical", "major", "minor"]),
  message: NonBlank,
  evidence: exports_external.array(NonBlank).optional()
});
var ReviewRecord = exports_external.strictObject({
  artifact: NonBlank,
  author: NonBlank,
  reviewer: NonBlank,
  verdict: exports_external.enum(["approve", "changes_required"]),
  findings: exports_external.array(ReviewFinding),
  reviewed_at: IsoDate
});

// plugin/sensai-ux/src/validate/reviews.ts
var FILE = "reviews.jsonl";
function validateReviewLog(dir) {
  const path = join(dir, FILE);
  if (!existsSync(path))
    return [];
  let rows;
  try {
    rows = readJsonl(path);
  } catch (e) {
    return [{ ...error("REVIEWS_INVALID", e.message), file: FILE }];
  }
  const briefPath = join(dir, "brief.md");
  const author = existsSync(briefPath) ? parseFrontMatter(readFileSync(briefPath, "utf8"))?.data.author : undefined;
  return rows.flatMap((row, i) => {
    const r = ReviewRecord.safeParse(row);
    if (!r.success)
      return [{ ...error("REVIEWS_INVALID", `review ${i + 1} does not match ReviewRecord`), file: FILE }];
    const authors = [r.data.author, typeof author === "string" ? author : undefined].filter((a) => !!a);
    return authors.some((a) => sameIdentity(a, r.data.reviewer)) ? [{ ...error("SELF_REVIEW", `review ${i + 1}: "${r.data.reviewer}" reviewed its own work`), file: FILE }] : [];
  });
}

// plugin/sensai-ux/src/validate/project.ts
var PROJECT_FILES = { context: "context.json", evidence: "evidence.json", brief: "brief.md" };
function readText(dir, file) {
  const path = join2(dir, file);
  if (!existsSync2(path))
    return { value: undefined, issues: [{ ...error("FILE_MISSING", `${file} not found`), file }] };
  return { value: readFileSync2(path, "utf8"), issues: [] };
}
function readJson(dir, file) {
  const text = readText(dir, file);
  if (text.value === undefined)
    return text;
  try {
    return { value: JSON.parse(text.value), issues: [] };
  } catch (e) {
    return { value: undefined, issues: [{ ...error("JSON_INVALID", `${file}: ${e.message}`), file }] };
  }
}
function contextIssues(raw) {
  const r = ResearchContext.safeParse(raw);
  if (r.success)
    return [];
  return r.error.issues.map((i) => ({
    ...error("CONTEXT_INVALID", `${i.path.join(".") || "(root)"}: ${i.message}`),
    file: PROJECT_FILES.context
  }));
}
function lineageIssues(brief, ctx) {
  const project = ctx?.project;
  const fmProject = parseFrontMatter(brief)?.data.project;
  if (typeof project !== "string" || fmProject === undefined || fmProject === project)
    return [];
  return [{ ...error("LINEAGE_MISMATCH", `brief project "${String(fmProject)}" \u2260 context project "${project}"`, 1), file: PROJECT_FILES.brief }];
}
function validateProject(dir) {
  const ctx = readJson(dir, PROJECT_FILES.context);
  const ev = readJson(dir, PROJECT_FILES.evidence);
  const brief = readText(dir, PROJECT_FILES.brief);
  const issues = [
    ...ctx.issues,
    ...ev.issues,
    ...brief.issues,
    ...ctx.value !== undefined ? contextIssues(ctx.value) : [],
    ...brief.value !== undefined ? validateBrief(brief.value).map(withFile(PROJECT_FILES.brief)) : [],
    ...brief.value !== undefined && ev.value !== undefined ? validateEvidence(brief.value, ev.value).map((i) => ({ ...i, file: i.code.startsWith("EVIDENCE") ? PROJECT_FILES.evidence : PROJECT_FILES.brief })) : [],
    ...brief.value !== undefined ? lineageIssues(brief.value, ctx.value) : [],
    ...validateReviewLog(dir)
  ];
  return { ok: !issues.some((i) => i.severity === "error"), issues };
}

export { error, parseFrontMatter, citedIds, sameIdentity, ReviewRecord, validateProject };
