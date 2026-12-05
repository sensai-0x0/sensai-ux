// @bun
// plugin/sensai-ux/src/util/jsonl.ts
import { appendFileSync, existsSync, readFileSync } from "fs";
function readJsonl(path) {
  if (!existsSync(path))
    return [];
  return readFileSync(path, "utf8").split(`
`).flatMap((line, i) => {
    if (line.trim() === "")
      return [];
    try {
      return [JSON.parse(line)];
    } catch (e) {
      throw new Error(`${path} line ${i + 1}: ${e.message}`);
    }
  });
}
var endsWithNewline = (path) => {
  if (!existsSync(path))
    return true;
  const text = readFileSync(path, "utf8");
  return text.length === 0 || text.endsWith(`
`);
};
function appendJsonl(path, value) {
  const prefix = endsWithNewline(path) ? "" : `
`;
  appendFileSync(path, `${prefix}${JSON.stringify(value)}
`, "utf8");
}

export { readJsonl, appendJsonl };
