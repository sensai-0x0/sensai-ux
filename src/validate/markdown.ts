export interface FrontMatter {
  readonly data: Readonly<Record<string, string | readonly string[]>>;
  /** 1-based line number of the closing `---`. */
  readonly endLine: number;
}

export interface Line { readonly text: string; readonly line: number }
export interface Section { readonly title: string; readonly line: number; readonly lines: readonly Line[] }

const FM_LINE = /^([a-z_]+):\s*(.*)$/;

function parseValue(raw: string): string | readonly string[] {
  const v = raw.trim();
  if (v.startsWith("[") && v.endsWith("]")) {
    return v.slice(1, -1).split(",").map((s) => s.trim()).filter((s) => s.length > 0);
  }
  return v;
}

/** Minimal front-matter parser: `key: value` and inline `[a, b]` lists only. */
export function parseFrontMatter(text: string): FrontMatter | undefined {
  const lines = text.split("\n");
  if (lines[0]?.trim() !== "---") return undefined;
  const end = lines.findIndex((l, i) => i > 0 && l.trim() === "---");
  if (end < 0) return undefined;
  const entries = lines.slice(1, end).flatMap((l) => {
    const m = FM_LINE.exec(l.trim());
    return m ? [[m[1] as string, parseValue(m[2] ?? "")] as const] : [];
  });
  return { data: Object.fromEntries(entries), endLine: end + 1 };
}

/** Splits the body into `## ` sections; lines carry absolute 1-based numbers. */
export function splitSections(text: string): Section[] {
  const fm = parseFrontMatter(text);
  const start = fm ? fm.endLine : 0;
  const all = text.split("\n").map((t, i) => ({ text: t, line: i + 1 })).slice(start);
  return all.reduce<Section[]>((acc, l) => {
    const h = /^##\s+(.+?)\s*$/.exec(l.text);
    if (h) return [...acc, { title: h[1] as string, line: l.line, lines: [] }];
    const last = acc.at(-1);
    if (!last) return acc;
    return [...acc.slice(0, -1), { ...last, lines: [...last.lines, l] }];
  }, []);
}
