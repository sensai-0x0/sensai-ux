// @bun
// plugin/sensai-ux/src/cli/usage.ts
var USAGE = {
  validate: { variants: [["<project-dir>"]] },
  intake: { variants: [["<context.json>"]] },
  methods: { variants: [["<context.json>"]] },
  sampling: { variants: [["<context.json>"]] },
  review: { variants: [["<project-dir>", "<review.json|->"]] },
  feedback: { variants: [["<project-dir>", "<event-json>"]] },
  checkpoint: { variants: [["write", "<project-dir>", "<step>"], ["resume", "<project-dir>"]] }
};
var usageLine = (cli) => `usage: ${(USAGE[cli]?.variants ?? []).map((v) => `${cli} ${v.join(" ")}`).join(" | ")}`;

export { usageLine };
