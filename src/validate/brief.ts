import { error, type Issue } from "./issue";
import { parseFrontMatter, splitSections, type Section } from "./markdown";
import { hasCitation, stripCitations } from "./citations";

export { parseFrontMatter, splitSections } from "./markdown";

export const REQUIRED_SECTIONS = [
  "Decision", "Research questions", "Audience", "Method", "Evidence",
  "Assumptions", "Risks and ethics", "Open questions",
] as const;

export const REQUIRED_FRONTMATTER = ["project", "artifact", "version", "author", "derived_from"] as const;

/** Sections whose every bullet is a claim and must cite evidence. */
const CITED_SECTIONS = new Set(["Decision", "Audience", "Evidence", "Assumptions"]);
/** Sections that hold questions, not claims. */
const UNCHECKED_SECTIONS = new Set(["Open questions"]);

const NUMBER = /\d/;
const QUOTE = /["“][^"”]{2,}["”]/;
const BULLET = /^\s*(?:[-*]|\d+\.)\s+\S/;

function frontMatterIssues(text: string): Issue[] {
  const fm = parseFrontMatter(text);
  if (!fm) return [error("FRONTMATTER_MISSING", "brief must start with --- front-matter ---", 1)];
  return REQUIRED_FRONTMATTER.filter((k) => fm.data[k] === undefined || fm.data[k]?.length === 0)
    .map((k) => error("FRONTMATTER_FIELD", `front-matter is missing "${k}"`, 1));
}

function structureIssues(sections: readonly Section[]): Issue[] {
  const titles = sections.map((s) => s.title);
  const missing = REQUIRED_SECTIONS.filter((r) => !titles.includes(r))
    .map((r) => error("SECTION_MISSING", `missing section "## ${r}"`));
  const present = titles.filter((t) => (REQUIRED_SECTIONS as readonly string[]).includes(t));
  const expected = REQUIRED_SECTIONS.filter((r) => present.includes(r));
  const ordered = present.every((t, i) => t === expected[i]);
  return ordered ? missing : [...missing, error("SECTION_ORDER", `sections must be in order: ${REQUIRED_SECTIONS.join(", ")}`)];
}

function claimIssues(section: Section): Issue[] {
  if (UNCHECKED_SECTIONS.has(section.title)) return [];
  return section.lines.flatMap(({ text, line }) => {
    if (text.trim() === "" || hasCitation(text)) return [];
    const bare = stripCitations(text);
    if (CITED_SECTIONS.has(section.title) && BULLET.test(text)) {
      return [error("CLAIM_UNCITED", `"${section.title}" claim has no evidence citation`, line)];
    }
    if (NUMBER.test(bare)) return [error("NUMBER_UNCITED", "number without an evidence citation", line)];
    if (QUOTE.test(bare)) return [error("QUOTE_UNCITED", "quotation without an evidence citation", line)];
    return [];
  });
}

/** Deterministic structural and citation checks for a research brief. */
export function validateBrief(text: string): Issue[] {
  const sections = splitSections(text);
  return [
    ...frontMatterIssues(text),
    ...structureIssues(sections),
    ...sections.flatMap(claimIssues),
  ];
}
