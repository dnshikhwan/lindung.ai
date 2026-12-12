import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import Page from "@/app/page";
import { FOOTER_NOTE } from "@/lib/content";
import { FORBIDDEN } from "./forbidden";

test("page has exactly one h1 and a main landmark with all sections", () => {
  render(<Page />);
  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  const main = screen.getByRole("main");
  expect(main).toHaveAttribute("id", "main");
  for (const name of ["How it works", "How your data is handled", "Roadmap", "Questions"]) {
    expect(
      screen.getByRole("heading", { level: 2, name }),
    ).toBeInTheDocument();
  }
});

test("heading levels never skip", () => {
  render(<Page />);
  const levels = screen
    .getAllByRole("heading")
    .map((h) => Number(h.tagName.slice(1)));
  levels.reduce((prev, level) => {
    expect(level - prev).toBeLessThanOrEqual(1);
    return level;
  }, 0);
});

test("every link and button has an accessible name", () => {
  render(<Page />);
  for (const el of [
    ...screen.getAllByRole("link"),
    ...screen.getAllByRole("button"),
  ]) {
    expect(el).toHaveAccessibleName();
  }
});

test.each(FORBIDDEN)("rendered page never says '$label'", ({ pattern }) => {
  const { container } = render(<Page />);
  const text = (container.textContent ?? "").replace(FOOTER_NOTE, "");
  expect(text).not.toMatch(pattern);
});
