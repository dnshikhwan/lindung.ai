import { render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { Footer } from "@/components/landing/footer";
import { Roadmap } from "@/components/landing/roadmap";
import { FOOTER_NOTE, GITHUB_URL } from "@/lib/content";

test("Roadmap shows one Done and seven Planned as text", () => {
  const { container } = render(<Roadmap />);
  const items = screen.getAllByRole("listitem");
  expect(items).toHaveLength(8);
  expect(items.filter((i) => within(i).queryByText("Done"))).toHaveLength(1);
  expect(items.filter((i) => within(i).queryByText("Planned"))).toHaveLength(7);
  expect(container.querySelector("#roadmap")).not.toBeNull();
});

test("Footer has the honesty line and the repo link", () => {
  render(<Footer />);
  expect(screen.getByText(FOOTER_NOTE)).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /github/i })).toHaveAttribute(
    "href",
    GITHUB_URL,
  );
});
