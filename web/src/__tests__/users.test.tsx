import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test } from "vitest";
import { UsersScreen } from "@/components/app/users";
import { seedState } from "@/lib/app/samples";
import { AppStoreProvider, useStore } from "@/lib/app/store";
import type { Role, State } from "@/lib/app/types";
import { FORBIDDEN } from "./forbidden";

function stateForRole(role: Role): State {
  const account = seedState.accounts.find((a) => a.role === role);
  if (!account) throw new Error(`Missing account for role ${role}`);
  return { ...seedState, currentId: account.id };
}

function AuditReadout() {
  const { state } = useStore();
  return (
    <ul data-testid="audit-actions">
      {state.audit.map((entry) => (
        <li key={entry.id}>
          {entry.action}:{entry.reason ?? ""}
        </li>
      ))}
    </ul>
  );
}

describe("UsersScreen", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  test("renders Name, Role, and Added columns for ADMIN", async () => {
    render(
      <AppStoreProvider initial={stateForRole("ADMIN")}>
        <UsersScreen />
      </AppStoreProvider>,
    );

    const table = await screen.findByRole("table");
    const headers = within(table)
      .getAllByRole("columnheader")
      .map((cell) => cell.textContent?.trim());

    expect(headers).toEqual(["Name", "Role", "Added"]);

    for (const account of seedState.accounts) {
      expect(within(table).getByText(account.name)).toBeInTheDocument();
    }
  });

  test("adding Aina as OFFICER adds a row and a USER_ADDED audit entry", async () => {
    const user = userEvent.setup();

    render(
      <AppStoreProvider initial={stateForRole("ADMIN")}>
        <UsersScreen />
        <AuditReadout />
      </AppStoreProvider>,
    );

    const nameInput = await screen.findByLabelText(/^Name$/i);
    await user.type(nameInput, "Aina");

    const roleSelect = screen.getByRole("combobox", { name: /^Role$/i });
    await user.click(roleSelect);
    const officerOption = await screen.findByRole("option", {
      name: "OFFICER",
    });
    await user.click(officerOption);

    await user.click(screen.getByRole("button", { name: /add user/i }));

    const table = screen.getByRole("table");
    await waitFor(() => {
      expect(within(table).getByText("Aina")).toBeInTheDocument();
    });

    const ainaRole = within(table).getByRole("combobox", {
      name: /role for aina/i,
    });
    expect(ainaRole).toHaveTextContent("OFFICER");

    const auditItems = within(screen.getByTestId("audit-actions"))
      .getAllByRole("listitem")
      .map((item) => item.textContent);
    expect(auditItems.at(-1)).toBe("USER_ADDED:Aina (OFFICER)");
  });

  test("blank name does nothing", async () => {
    const user = userEvent.setup();

    render(
      <AppStoreProvider initial={stateForRole("ADMIN")}>
        <UsersScreen />
        <AuditReadout />
      </AppStoreProvider>,
    );

    const table = await screen.findByRole("table");
    const initialRowCount = within(table).getAllByRole("row").length;
    const initialAuditCount = within(
      screen.getByTestId("audit-actions"),
    ).getAllByRole("listitem").length;

    const nameInput = screen.getByLabelText(/^Name$/i);
    await user.type(nameInput, "   ");
    await user.click(screen.getByRole("button", { name: /add user/i }));

    expect(within(table).getAllByRole("row")).toHaveLength(initialRowCount);
    expect(
      within(screen.getByTestId("audit-actions")).getAllByRole("listitem"),
    ).toHaveLength(initialAuditCount);
  });

  test("changing another user's role updates it and adds a ROLE_CHANGED entry", async () => {
    const user = userEvent.setup();

    render(
      <AppStoreProvider initial={stateForRole("ADMIN")}>
        <UsersScreen />
        <AuditReadout />
      </AppStoreProvider>,
    );

    const table = await screen.findByRole("table");
    const faridahRole = within(table).getByRole("combobox", {
      name: /role for faridah rahman/i,
    });
    expect(faridahRole).toHaveTextContent("ANALYST");

    await user.click(faridahRole);
    const officerOption = await screen.findByRole("option", {
      name: "OFFICER",
    });
    await user.click(officerOption);

    await waitFor(() => {
      expect(faridahRole).toHaveTextContent("OFFICER");
    });

    const auditItems = within(screen.getByTestId("audit-actions"))
      .getAllByRole("listitem")
      .map((item) => item.textContent);
    expect(auditItems.at(-1)).toBe("ROLE_CHANGED:Faridah Rahman: ANALYST -> OFFICER");
  });

  test("your own role cannot be changed", async () => {
    const admin = seedState.accounts.find((a) => a.role === "ADMIN")!;

    render(
      <AppStoreProvider initial={stateForRole("ADMIN")}>
        <UsersScreen />
      </AppStoreProvider>,
    );

    const table = await screen.findByRole("table");
    const ownRoleControl = within(table).getByRole("combobox", {
      name: new RegExp(`role for ${admin.name}`, "i"),
    });

    expect(ownRoleControl).toBeDisabled();
    expect(ownRoleControl).toHaveTextContent("ADMIN");
  });

  test.each<Role>(["ANALYST", "OFFICER", "AUDITOR"])(
    "non-ADMIN role %s gets Not available to your role",
    async (role) => {
      render(
        <AppStoreProvider initial={stateForRole(role)}>
          <UsersScreen />
        </AppStoreProvider>,
      );

      expect(
        await screen.findByText("Not available to your role"),
      ).toBeInTheDocument();
      expect(screen.queryByRole("table")).not.toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: /add user/i }),
      ).not.toBeInTheDocument();
    },
  );

  test("renders no password, email, or file inputs", async () => {
    const { container } = render(
      <AppStoreProvider initial={stateForRole("ADMIN")}>
        <UsersScreen />
      </AppStoreProvider>,
    );

    await screen.findByRole("table");
    expect(container.querySelector('input[type="password"]')).toBeNull();
    expect(container.querySelector('input[type="email"]')).toBeNull();
    expect(container.querySelector('input[type="file"]')).toBeNull();
  });

  test.each(FORBIDDEN)(
    "copy never contains forbidden word '$label'",
    async ({ pattern }) => {
      const { container } = render(
        <AppStoreProvider initial={stateForRole("ADMIN")}>
          <UsersScreen />
        </AppStoreProvider>,
      );

      await screen.findByRole("table");
      expect(container.textContent).not.toMatch(pattern);
    },
  );
});
