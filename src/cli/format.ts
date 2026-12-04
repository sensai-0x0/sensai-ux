import type { Issue } from "../validate/issue";

const location = (i: Issue): string => `${i.file ?? ""}${i.line ? `:${i.line}` : ""}`;

export const formatIssue = (i: Issue): string =>
  [i.severity === "error" ? "✗" : "!", location(i), i.code, i.message].filter((p) => p !== "").join(" ");
