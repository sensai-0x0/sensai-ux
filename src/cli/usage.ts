/**
 * Single source of CLI usage. Lowercase bare words are literal subcommands; `<x>` is required;
 * `[x]` is optional. tests/e2e/docs-contract.test.ts checks every documented invocation against this.
 */
export const USAGE: Readonly<Record<string, { readonly variants: readonly (readonly string[])[] }>> = {
  validate: { variants: [["<project-dir>"]] },
  intake: { variants: [["<context.json>"], ["import", "<context.json>"]] },
  methods: { variants: [["<context.json>"]] },
  sampling: { variants: [["<context.json>"]] },
  review: { variants: [["<project-dir>", "<review.json|->"]] },
  feedback: { variants: [["<project-dir>", "<event-json>"]] },
  checkpoint: { variants: [["write", "<project-dir>", "<step>"], ["resume", "<project-dir>"]] },
};

export const usageLine = (cli: string): string =>
  `usage: ${(USAGE[cli]?.variants ?? []).map((v) => `${cli} ${v.join(" ")}`).join(" | ")}`;
