import { renderToStaticMarkup } from "react-dom/server";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";
import AppIndexPage from "@/app/app/page";
import { Guard } from "@/components/app/guard";
import { SampleBadge } from "@/components/app/sample-badge";
import { AppShell, homeFor } from "@/components/app/shell";
import { seedState } from "@/lib/app/samples";
import { AppStoreProvider, useStore } from "@/lib/app/store";
import type { Role, State } from "@/lib/app/types";
import { FORBIDDEN } from "./forbidden";

const replaceMock = vi.fn();
let mockPathname = "/app/documents";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: replaceMock,
    push: vi.fn(),
  }),
  usePathname: () => mockPathname,
}));

function stateForRole(role: Role): State {
  const account = seedState.accounts.find((a) => a.role === role);
  if (!account) throw new Error(`Missing account for role ${role}`);
  return { ...seedState, currentId: account.id };
}

function CurrentAccountReadout() {
  const { me } = useStore();
  return <div data-testid="current-account">{me?.id ?? "none"}</div>;
}

describe("homeFor", () => {
  test("returns /app/audit for AUDITOR and /app/documents for all other roles", () => {
    expect(homeFor("AUDITOR")).toBe("/app/audit");
    expect(homeFor("ANALYST")).toBe("/app/documents");
    expect(homeFor("OFFICER")).toBe("/app/documents");
    expect(homeFor("ADMIN")).toBe("/app/documents");
  });
});

describe("AppShell", () => {
  beforeEach(() => {
    replaceMock.mockReset();
    mockPathname = "/app/documents";
    window.sessionStorage.clear();
  });

  test("nav for ANALYST shows Documents and Chat only", async () => {
    render(
      <AppStoreProvider initial={stateForRole("ANALYST")}>
        <AppShell>
          <p>Body</p>
        </AppShell>
      </AppStoreProvider>,
    );

    const nav = await screen.findByRole("navigation", { name: /app/i });
    const links = within(nav)
      .getAllByRole("link")
      .map((el) => el.textContent?.trim());

    expect(links).toEqual(["Documents", "Chat"]);
  });

  test("nav for AUDITOR shows Audit log only", async () => {
    mockPathname = "/app/audit";
    render(
      <AppStoreProvider initial={stateForRole("AUDITOR")}>
        <AppShell>
          <p>Body</p>
        </AppShell>
      </AppStoreProvider>,
    );

    const nav = await screen.findByRole("navigation", { name: /app/i });
    const links = within(nav)
      .getAllByRole("link")
      .map((el) => el.textContent?.trim());

    expect(links).toEqual(["Audit log"]);
  });

  test("nav for ADMIN shows Documents, Chat, Audit log, Users", async () => {
    render(
      <AppStoreProvider initial={stateForRole("ADMIN")}>
        <AppShell>
          <p>Body</p>
        </AppShell>
      </AppStoreProvider>,
    );

    const nav = await screen.findByRole("navigation", { name: /app/i });
    const links = within(nav)
      .getAllByRole("link")
      .map((el) => el.textContent?.trim());

    expect(links).toEqual(["Documents", "Chat", "Audit log", "Users"]);
  });

  test("header shows Sample data and account switcher dispatches login", async () => {
    const user = userEvent.setup();
    const auditor = seedState.accounts.find((a) => a.role === "AUDITOR")!;

    render(
      <AppStoreProvider initial={stateForRole("ANALYST")}>
        <AppShell>
          <CurrentAccountReadout />
        </AppShell>
      </AppStoreProvider>,
    );

    const header = await screen.findByRole("banner");
    expect(within(header).getByText("Sample data")).toBeInTheDocument();

    const switcher = within(header).getByRole("combobox", {
      name: /switch account/i,
    });
    await user.click(switcher);
    const option = await screen.findByRole("option", {
      name: `${auditor.name} (${auditor.role})`,
    });
    await user.click(option);

    await waitFor(() => {
      expect(screen.getByTestId("current-account")).toHaveTextContent(
        auditor.id,
      );
    });
  });

  test("redirects to /login via router.replace when currentId is null and ready is true", async () => {
    render(
      <AppStoreProvider initial={{ ...seedState, currentId: null }}>
        <AppShell>
          <p>Protected body</p>
        </AppShell>
      </AppStoreProvider>,
    );

    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith("/login");
    });
    expect(screen.queryByText("Protected body")).not.toBeInTheDocument();
  });

  test("includes noscript message for browsers without JavaScript", () => {
    const html = renderToStaticMarkup(
      <AppStoreProvider initial={stateForRole("ANALYST")}>
        <AppShell>
          <p>Body</p>
        </AppShell>
      </AppStoreProvider>,
    );

    expect(html).toContain("<noscript>");
    expect(html).toContain("This screen needs JavaScript.");
  });

  test.each(FORBIDDEN)(
    "shell copy never contains forbidden word '$label'",
    async ({ pattern }) => {
      const { container } = render(
        <AppStoreProvider initial={stateForRole("ADMIN")}>
          <AppShell>
            <SampleBadge />
          </AppShell>
        </AppStoreProvider>,
      );

      await screen.findByRole("banner");
      expect(container.textContent).not.toMatch(pattern);
    },
  );
});

describe("Guard", () => {
  beforeEach(() => {
    replaceMock.mockReset();
    window.sessionStorage.clear();
  });

  test("without permission shows Not available to your role and hides children", async () => {
    render(
      <AppStoreProvider initial={stateForRole("ANALYST")}>
        <Guard permission="audit">
          <p>Secret audit table</p>
        </Guard>
      </AppStoreProvider>,
    );

    expect(
      await screen.findByText("Not available to your role"),
    ).toBeInTheDocument();
    expect(screen.queryByText("Secret audit table")).not.toBeInTheDocument();
  });

  test("with permission renders children", async () => {
    render(
      <AppStoreProvider initial={stateForRole("ADMIN")}>
        <Guard permission="users">
          <p>Users management</p>
        </Guard>
      </AppStoreProvider>,
    );

    expect(await screen.findByText("Users management")).toBeInTheDocument();
    expect(
      screen.queryByText("Not available to your role"),
    ).not.toBeInTheDocument();
  });
});

describe("AppIndexPage", () => {
  beforeEach(() => {
    replaceMock.mockReset();
    window.sessionStorage.clear();
  });

  test("redirects AUDITOR to /app/audit", async () => {
    render(
      <AppStoreProvider initial={stateForRole("AUDITOR")}>
        <AppIndexPage />
      </AppStoreProvider>,
    );

    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith("/app/audit");
    });
  });

  test("redirects ANALYST to /app/documents", async () => {
    render(
      <AppStoreProvider initial={stateForRole("ANALYST")}>
        <AppIndexPage />
      </AppStoreProvider>,
    );

    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith("/app/documents");
    });
  });
});
