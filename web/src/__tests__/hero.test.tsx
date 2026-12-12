import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { Header } from "@/components/landing/header";
import { Hero } from "@/components/landing/hero";
import { actions, GITHUB_URL, hero } from "@/lib/content";

test("Hero renders one h1 with the headline", () => {
  render(<Hero />);
  const h1s = screen.getAllByRole("heading", { level: 1 });
  expect(h1s).toHaveLength(1);
  expect(h1s[0]).toHaveTextContent(hero.headline);
});

test("Hero links to the GitHub repo", () => {
  render(<Hero />);
  const link = screen.getByRole("link", { name: "View on GitHub" });
  expect(link).toHaveAttribute("href", GITHUB_URL);
});

test("Hero comparison slider splits between Before and Masked views", () => {
  render(<Hero />);

  const slider = screen.getByRole("slider", {
    name: "Before and Masked comparison slider",
  });
  expect(slider).toHaveValue("50");
  expect(screen.getAllByText("[NRIC_7F3A91]").length).toBeGreaterThan(0);
  expect(screen.getAllByText("900101-14-5678").length).toBeGreaterThan(0);

  fireEvent.change(slider, { target: { value: "0" } });
  expect(slider).toHaveValue("0");

  fireEvent.change(slider, { target: { value: "100" } });
  expect(slider).toHaveValue("100");
});

test("Mask, Ask and Restore drive the comparison and the character's message", () => {
  render(<Hero />);
  const slider = screen.getByRole("slider");
  for (const [i, value] of [
    ["mask", "0"],
    ["restore", "100"],
    ["ask", "0"],
  ] as const) {
    const action = actions.find((a) => a.pose === i)!;
    fireEvent.click(screen.getByRole("button", { name: action.label }));
    expect(slider).toHaveValue(value);
    expect(screen.getByText(action.says)).toBeInTheDocument();
  }
});

test("Header has nav links and a theme toggle", () => {
  render(<Header />);
  expect(screen.getByRole("link", { name: "How it works" })).toHaveAttribute(
    "href",
    "#how-it-works",
  );
  expect(screen.getByRole("link", { name: "Roadmap" })).toHaveAttribute(
    "href",
    "#roadmap",
  );
  expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute(
    "href",
    GITHUB_URL,
  );
  expect(screen.getByRole("button", { name: "Toggle theme" })).toBeInTheDocument();
});

test("On narrow screens a touch scrolls the cards without moving the split", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  render(<Hero />);
  const frame = screen.getByRole("group", { name: "Before and Masked cards" });
  frame.setPointerCapture = () => {};
  frame.getBoundingClientRect = () => ({ left: 0, width: 100 }) as DOMRect;

  fireEvent.pointerDown(frame, { clientX: 0, pointerId: 1 });
  expect(screen.getByRole("slider")).toHaveValue("50");
  vi.unstubAllGlobals();
});
