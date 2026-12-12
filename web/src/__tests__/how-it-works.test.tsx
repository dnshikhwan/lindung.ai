import { render, screen } from "@testing-library/react";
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

test("HowItWorks section is the #how-it-works anchor target", () => {
  const { container } = render(<HowItWorks />);
  expect(container.querySelector("#how-it-works")).not.toBeNull();
});
