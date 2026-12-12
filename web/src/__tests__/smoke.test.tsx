import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Button } from "@/components/ui/button";

test("shadcn Button renders with its accessible name", () => {
  render(<Button>Hello</Button>);
  expect(screen.getByRole("button", { name: "Hello" })).toBeInTheDocument();
});
