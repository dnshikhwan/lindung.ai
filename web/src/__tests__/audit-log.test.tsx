import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";
import AuditPage from "@/app/app/audit/page";
import { seedState, VAULT } from "@/lib/app/samples";
import { AppStoreProvider } from "@/lib/app/store";
import type { Role, State } from "@/lib/app/types";
import { FORBIDDEN } from "./forbidden";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: vi.fn(),
    push: vi.fn(),
  }),
  usePathname: () => "/app/audit",
}));

function stateForRole(role: Role, overrides?: Partial<State>): State {
  const account = seedState.accounts.find((a) => a.role === role);
  if (!account) throw new Error(`Missing account for role ${role}`);
  return { ...seedState, currentId: account.id, ...overrides };
}

describe("AuditPage", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  test("seedState.audit has at least five entries over two dates", () => {
    expect(seedState.audit.length).toBeGreaterThanOrEqual(5);
    const dates = new Set(seedState.audit.map((entry) => entry.at.slice(0, 10)));
    expect(dates.size).toBeGreaterThanOrEqual(2);
  });

  test("renders columns Time, User, Role, Action, Document, Reason newest first", async () => {
    render(
      <AppStoreProvider initial={stateForRole("AUDITOR")}>
        <AuditPage />
      </AppStoreProvider>,
    );

    const table = await screen.findByRole("table");
    const headers = within(table)
      .getAllByRole("columnheader")
      .map((el) => el.textContent?.trim());

    expect(headers).toEqual([
      "Time",
      "User",
      "Role",
      "Action",
      "Document",
      "Reason",
    ]);

    const rows = within(table).getAllByRole("row").slice(1);
    expect(rows).toHaveLength(seedState.audit.length);

    // Newest entry in seedState is aud-6 (Mei Ling Tan, 2026-12-11T15:00:00.000Z)
    // Oldest entry in seedState is aud-1 (Kavitha Nair, 2026-12-10T08:25:00.000Z)
    expect(rows[0].textContent).toContain("Mei Ling Tan");
    expect(rows[0].textContent).toContain("2026-12-11");
    expect(rows[rows.length - 1].textContent).toContain("Kavitha Nair");
    expect(rows[rows.length - 1].textContent).toContain("2026-12-10");
  });

  test("filters by user, action, and date narrow rows", async () => {
    const user = userEvent.setup();

    render(
      <AppStoreProvider initial={stateForRole("ADMIN")}>
        <AuditPage />
      </AppStoreProvider>,
    );

    const table = await screen.findByRole("table");
    expect(within(table).getAllByRole("row").slice(1)).toHaveLength(
      seedState.audit.length,
    );

    // Filter by user: Faridah Rahman (3 entries in seedState: 2 UPLOAD on 12-10, 1 ASK on 12-11)
    await user.click(screen.getByRole("combobox", { name: /^user$/i }));
    await user.click(
      await screen.findByRole("option", { name: "Faridah Rahman" }),
    );
    expect(within(table).getAllByRole("row").slice(1)).toHaveLength(3);

    // Narrow further by action: Upload (2 entries)
    await user.click(screen.getByRole("combobox", { name: /^action$/i }));
    await user.click(await screen.findByRole("option", { name: /upload/i }));
    expect(within(table).getAllByRole("row").slice(1)).toHaveLength(2);

    // Narrow further by date: 2026-12-11 -> 0 entries (Faridah's uploads were on 2026-12-10)
    await user.click(screen.getByRole("combobox", { name: /^date$/i }));
    await user.click(await screen.findByRole("option", { name: "2026-12-11" }));

    expect(screen.getByText("No entries match")).toBeInTheDocument();

    // Clear filters restores all rows
    await user.click(
      screen.getAllByRole("button", { name: /clear filters/i })[0],
    );
    const restoredTable = await screen.findByRole("table");
    expect(within(restoredTable).getAllByRole("row").slice(1)).toHaveLength(
      seedState.audit.length,
    );
  });

  test("shows Nothing recorded yet when there are no audit entries", async () => {
    render(
      <AppStoreProvider initial={stateForRole("AUDITOR", { audit: [] })}>
        <AuditPage />
      </AppStoreProvider>,
    );

    expect(
      await screen.findByText("Nothing recorded yet"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  test("ANALYST sees Not available to your role", async () => {
    render(
      <AppStoreProvider initial={stateForRole("ANALYST")}>
        <AuditPage />
      </AppStoreProvider>,
    );

    expect(
      await screen.findByText("Not available to your role"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  test("never renders any VAULT raw value", async () => {
    const { container } = render(
      <AppStoreProvider initial={stateForRole("AUDITOR")}>
        <AuditPage />
      </AppStoreProvider>,
    );

    await screen.findByRole("table");

    for (const rawValue of Object.values(VAULT)) {
      expect(container.textContent).not.toContain(rawValue);
    }
  });

  test.each(FORBIDDEN)(
    "audit log copy never contains forbidden word '$label'",
    async ({ pattern }) => {
      const { container } = render(
        <AppStoreProvider initial={stateForRole("AUDITOR")}>
          <AuditPage />
        </AppStoreProvider>,
      );

      await screen.findByRole("table");
      expect(container.textContent).not.toMatch(pattern);
    },
  );
});
