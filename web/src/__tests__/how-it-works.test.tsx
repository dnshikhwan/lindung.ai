import { render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Problem } from "@/components/landing/problem";
import { problem } from "@/lib/content";

test("Problem renders its title as an h2", () => {
  render(<Problem />);
  expect(
    screen.getByRole("heading", { level: 2, name: problem.title }),
  ).toBeInTheDocument();
});

test("HowItWorks lists Mask, Ask, Restore as h3 in order", () => {
  render(<HowItWorks />);
  const h3s = screen.getAllByRole("heading", { level: 3 });
  expect(h3s.map((h) => h.textContent)).toEqual(["Mask", "Ask", "Restore"]);
});

test("After block highlights the three tokens", () => {
  render(<HowItWorks />);
  const after = screen.getByRole("group", { name: "After" });
  const marks = within(after).getAllByText(/^\[[A-Z]+_[0-9A-F]+\]$/);
  expect(marks.map((m) => m.textContent)).toEqual([
    "[NRIC_7F3A91]",
    "[PHONE_2C44D0]",
    "[CARD_B81E05]",
  ]);
  expect(marks.every((m) => m.tagName === "MARK")).toBe(true);
});

test("Before block has no highlighted tokens", () => {
  render(<HowItWorks />);
  const before = screen.getByRole("group", { name: "Before" });
  expect(before.querySelectorAll("mark")).toHaveLength(0);
});

test("HowItWorks section is the #how-it-works anchor target", () => {
  const { container } = render(<HowItWorks />);
  expect(container.querySelector("#how-it-works")).not.toBeNull();
});
