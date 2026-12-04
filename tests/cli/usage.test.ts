import { describe, expect, test } from "bun:test";
import { captureIo } from "./io";
import { run as intake } from "../../src/cli/intake";
import { run as review } from "../../src/cli/review";
import { run as feedback } from "../../src/cli/feedback";
import { run as checkpoint } from "../../src/cli/checkpoint";
import { formatIssue } from "../../src/cli/format";
import { systemClock } from "../../src/util/clock";

describe("usage errors exit 64", () => {
  test.each([
    ["intake", () => intake([], captureIo())],
    ["review", () => review(["only-dir"], captureIo())],
    ["feedback", () => feedback(["only-dir"], captureIo())],
    ["checkpoint", () => checkpoint(["nope"], captureIo())],
  ])("%s", (_n, fn) => expect(fn()).toBe(64));
});

describe("unreadable inputs exit 1", () => {
  test("review with missing review file", () => {
    expect(review(["/tmp", "/nonexistent/review.json"], captureIo())).toBe(1);
  });
  test("checkpoint write into a missing project", () => {
    expect(checkpoint(["write", "/nonexistent/proj", "brief"], captureIo())).toBe(1);
  });
});

describe("helpers", () => {
  test("systemClock returns now", () => {
    expect(Math.abs(systemClock().getTime() - Date.now())).toBeLessThan(1000);
  });
  test("formatIssue marks warnings and omits absent locations", () => {
    expect(formatIssue({ code: "X", message: "m", severity: "warning" })).toBe("! X m");
  });
});
