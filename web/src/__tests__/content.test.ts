import { describe, expect, test } from "vitest";
import {
  FOOTER_NOTE,
  GITHUB_URL,
  allCopy,
  example,
  hero,
  principles,
  roadmap,
  steps,
} from "@/lib/content";
import { FORBIDDEN } from "./forbidden";

describe("content", () => {
  test("GITHUB_URL points at the repo", () => {
    expect(GITHUB_URL).toBe("https://github.com/dnshikhwan/lindung.ai");
  });

  test("FOOTER_NOTE is the exact honesty line", () => {
    expect(FOOTER_NOTE).toBe(
      "Open source. Synthetic data only. Not a certified product.",
    );
  });

  test.each(FORBIDDEN)("copy never contains '$label'", ({ pattern }) => {
    expect(allCopy()).not.toMatch(pattern);
  });

  test("copy does not claim name detection", () => {
    const text = [hero.subline, ...steps.map((s) => s.body)].join(" ");
    expect(text).not.toMatch(/\bnames?\b/i);
  });

  test("steps are Mask, Ask, Restore in order", () => {
    expect(steps.map((s) => s.title)).toEqual(["Mask", "Ask", "Restore"]);
  });

  test("example shows tokens and hides the raw digits", () => {
    expect(example.before).toContain("900101-14-5678");
    expect(example.after).toContain("[NRIC_7F3A91]");
    expect(example.after).toContain("[PHONE_2C44D0]");
    expect(example.after).toContain("[CARD_B81E05]");
    for (const raw of ["900101", "5678", "4111"]) {
      expect(example.after).not.toContain(raw);
    }
  });

  test("four principles", () => {
    expect(principles).toHaveLength(4);
  });

  test("roadmap has eight phases and only Design is done", () => {
    expect(roadmap).toHaveLength(8);
    expect(roadmap[0]).toEqual({ name: "Design", status: "done" });
    expect(roadmap.slice(1).every((r) => r.status === "planned")).toBe(true);
  });
});
