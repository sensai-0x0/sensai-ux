// @bun
// plugin/sensai-ux/src/cli/format.ts
var location = (i) => `${i.file ?? ""}${i.line ? `:${i.line}` : ""}`;
var formatIssue = (i) => [i.severity === "error" ? "\u2717" : "!", location(i), i.code, i.message].filter((p) => p !== "").join(" ");

export { formatIssue };
