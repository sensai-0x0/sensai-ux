// @bun
import {
  appendJsonl,
  readJsonl
} from "./intake-chqe4x23.js";
import {
  systemClock
} from "./intake-jzxzydys.js";
import {
  EvidencePointer,
  IsoDate,
  Loop,
  NonBlank,
  exports_external
} from "./intake-svg234jr.js";

// plugin/sensai-ux/src/schemas/feedback.ts
var FeedbackEvent = exports_external.strictObject({
  id: exports_external.string().regex(/^F[1-9]\d*$/, "must be F<n>"),
  loop: Loop,
  kind: exports_external.enum(["decision", "reversal", "correction", "outcome"]),
  scope: exports_external.string().regex(/^(task:\S+|project:[a-z0-9-]+|global)$/, "must be task:<id>|project:<slug>|global"),
  summary: NonBlank,
  provenance: exports_external.strictObject({
    actor: NonBlank,
    evidence: exports_external.array(EvidencePointer).min(1)
  }),
  supersedes: exports_external.string().regex(/^F[1-9]\d*$/).optional(),
  at: IsoDate
});

// plugin/sensai-ux/src/feedback/capture.ts
function readFeedback(path) {
  return readJsonl(path).map((raw, i) => {
    const r = FeedbackEvent.safeParse(raw);
    if (!r.success)
      throw new Error(`${path} line ${i + 1}: invalid feedback event`);
    return r.data;
  });
}
var nextId = (events) => `F${events.reduce((max, e) => Math.max(max, Number(e.id.slice(1))), 0) + 1}`;
function buildEvent(existing, input, clock = systemClock) {
  const candidate = { ...input, id: nextId(existing), at: clock().toISOString() };
  const r = FeedbackEvent.safeParse(candidate);
  if (!r.success) {
    throw new Error(`invalid feedback event: ${r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`);
  }
  const ev = r.data;
  if (ev.loop === "fast" && ev.scope === "global") {
    throw new Error("fast loop events are limited to task or project scope");
  }
  if (ev.kind === "reversal" && !ev.supersedes)
    throw new Error("a reversal must name the event it supersedes");
  if (ev.supersedes && !existing.some((e) => e.id === ev.supersedes)) {
    throw new Error(`supersedes ${ev.supersedes}, which is not in the log`);
  }
  return ev;
}
function appendFeedback(path, input, clock = systemClock) {
  const ev = buildEvent(readFeedback(path), input, clock);
  appendJsonl(path, ev);
  return ev;
}

export { readFeedback, appendFeedback };
