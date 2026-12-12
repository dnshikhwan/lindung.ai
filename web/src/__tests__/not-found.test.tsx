import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import NotFound from "@/app/not-found";
import { FORBIDDEN } from "./forbidden";

describe("NotFound page", () => {
  test("renders 404 status, heading, and recovery links", () => {
    render(<NotFound />);

    expect(
      screen.getByRole("heading", { level: 1, name: /page not found/i }),
    ).toBeInTheDocument();
    expect(screen.getByText("[ROUTE_404]")).toBeInTheDocument();
    expect(screen.getByText("404")).toBeInTheDocument();

    const homeLink = screen.getByRole("link", { name: /back to home/i });
    expect(homeLink).toHaveAttribute("href", "/");

    const loginLink = screen.getByRole("link", { name: /log in/i });
    expect(loginLink).toHaveAttribute("href", "/login");
  });

  test("includes main landmark matching the root skip link", () => {
    render(<NotFound />);

    const main = screen.getByRole("main");
    expect(main).toHaveAttribute("id", "main");
  });

  test.each(FORBIDDEN)(
    "404 page never contains forbidden word '$label'",
    ({ pattern }) => {
      const { container } = render(<NotFound />);
      expect(container.textContent).not.toMatch(pattern);
    },
  );
});
