import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";
import LoginPage from "@/app/login/page";
import SignupPage from "@/app/signup/page";
import { LoginPicker } from "@/components/app/login-picker";
import { SignupForm } from "@/components/app/signup-form";
import { seedState } from "@/lib/app/samples";
import { AppStoreProvider, STORAGE_KEY, useStore } from "@/lib/app/store";
import type { State } from "@/lib/app/types";
import { FORBIDDEN } from "./forbidden";

const pushMock = vi.fn();
const replaceMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    replace: replaceMock,
  }),
  usePathname: () => "/login",
}));

function StoreReadout() {
  const { state, me } = useStore();
  return (
    <div>
      <span data-testid="workspace">{state.workspace}</span>
      <span data-testid="me-name">{me?.name ?? "none"}</span>
      <span data-testid="me-role">{me?.role ?? "none"}</span>
    </div>
  );
}

describe("Sign up screen", () => {
  beforeEach(() => {
    pushMock.mockReset();
    replaceMock.mockReset();
    window.sessionStorage.clear();
  });

  test("has exactly two text inputs (Workspace name and Your name) and no password or email inputs", () => {
    const { container } = render(
      <AppStoreProvider initial={seedState}>
        <SignupForm />
      </AppStoreProvider>,
    );

    const inputs = container.querySelectorAll("input");
    expect(inputs).toHaveLength(2);
    for (const input of inputs) {
      expect(input.type).toBe("text");
    }

    expect(screen.getByLabelText("Workspace name")).toBeInTheDocument();
    expect(screen.getByLabelText("Your name")).toBeInTheDocument();
    expect(container.querySelector('input[type="password"]')).toBeNull();
    expect(container.querySelector('input[type="email"]')).toBeNull();
    expect(screen.getByText("Sample data")).toBeInTheDocument();
  });

  test("submitting with either field blank or whitespace does nothing", async () => {
    const user = userEvent.setup();

    render(
      <AppStoreProvider initial={seedState}>
        <SignupForm />
        <StoreReadout />
      </AppStoreProvider>,
    );

    const workspaceInput = screen.getByLabelText("Workspace name");
    const nameInput = screen.getByLabelText("Your name");
    const submitButton = screen.getByRole("button", {
      name: /create workspace/i,
    });

    await user.click(submitButton);
    expect(pushMock).not.toHaveBeenCalled();
    expect(screen.getByTestId("workspace")).toHaveTextContent(
      seedState.workspace,
    );

    await user.type(workspaceInput, "Klang Valley Legal");
    await user.type(nameInput, "   ");
    await user.click(submitButton);
    expect(pushMock).not.toHaveBeenCalled();
    expect(screen.getByTestId("workspace")).toHaveTextContent(
      seedState.workspace,
    );

    await user.clear(workspaceInput);
    await user.clear(nameInput);
    await user.type(workspaceInput, "   ");
    await user.type(nameInput, "Nurul Aini");
    await user.click(submitButton);
    expect(pushMock).not.toHaveBeenCalled();
    expect(screen.getByTestId("workspace")).toHaveTextContent(
      seedState.workspace,
    );
  });

  test("valid submit creates workspace as ADMIN and navigates to /app/documents", async () => {
    const user = userEvent.setup();

    render(
      <AppStoreProvider initial={seedState}>
        <SignupForm />
        <StoreReadout />
      </AppStoreProvider>,
    );

    await user.type(
      screen.getByLabelText("Workspace name"),
      "Klang Valley Legal",
    );
    await user.type(screen.getByLabelText("Your name"), "Nurul Aini");
    await user.click(
      screen.getByRole("button", { name: /create workspace/i }),
    );

    await waitFor(() => {
      expect(screen.getByTestId("workspace")).toHaveTextContent(
        "Klang Valley Legal",
      );
      expect(screen.getByTestId("me-name")).toHaveTextContent("Nurul Aini");
      expect(screen.getByTestId("me-role")).toHaveTextContent("ADMIN");
    });
    expect(pushMock).toHaveBeenCalledWith("/app/documents");
  });

  test.each(FORBIDDEN)(
    "signup page never contains forbidden word '$label'",
    ({ pattern }) => {
      const { container } = render(<SignupPage />);
      expect(container.textContent).not.toMatch(pattern);
    },
  );
});

describe("Log in screen", () => {
  beforeEach(() => {
    pushMock.mockReset();
    replaceMock.mockReset();
    window.sessionStorage.clear();
  });

  test("lists one button per account with its role and no password or email inputs", () => {
    const { container } = render(
      <AppStoreProvider initial={seedState}>
        <LoginPicker />
      </AppStoreProvider>,
    );

    for (const account of seedState.accounts) {
      const button = screen.getByRole("button", {
        name: new RegExp(`${account.name}.*${account.role}`, "i"),
      });
      expect(button).toBeInTheDocument();
    }

    expect(container.querySelector('input[type="password"]')).toBeNull();
    expect(container.querySelector('input[type="email"]')).toBeNull();
    expect(screen.getByText("Sample data")).toBeInTheDocument();
  });

  test("choosing the auditor logs in and navigates to /app/audit", async () => {
    const user = userEvent.setup();
    const auditor = seedState.accounts.find((a) => a.role === "AUDITOR")!;

    render(
      <AppStoreProvider initial={{ ...seedState, currentId: null }}>
        <LoginPicker />
        <StoreReadout />
      </AppStoreProvider>,
    );

    await user.click(
      screen.getByRole("button", {
        name: new RegExp(`${auditor.name}.*AUDITOR`, "i"),
      }),
    );

    await waitFor(() => {
      expect(screen.getByTestId("me-name")).toHaveTextContent(auditor.name);
      expect(screen.getByTestId("me-role")).toHaveTextContent("AUDITOR");
    });
    expect(pushMock).toHaveBeenCalledWith("/app/audit");
  });

  test("Start over with the sample workspace restores sample accounts and clears storage", async () => {
    const user = userEvent.setup();
    const customState: State = {
      workspace: "Custom Firm",
      accounts: [
        {
          id: "acc-1",
          name: "Nurul Aini",
          role: "ADMIN",
          addedAt: "2026-12-12T10:00:00.000Z",
        },
      ],
      currentId: null,
      docs: [],
      audit: [],
    };
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(customState));

    render(
      <AppStoreProvider initial={customState}>
        <LoginPicker />
      </AppStoreProvider>,
    );

    expect(
      screen.getByRole("button", { name: /Nurul Aini.*ADMIN/i }),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", {
        name: /start over with the sample workspace/i,
      }),
    );

    expect(window.sessionStorage.getItem(STORAGE_KEY)).toBeNull();
    for (const account of seedState.accounts) {
      expect(
        screen.getByRole("button", {
          name: new RegExp(`${account.name}.*${account.role}`, "i"),
        }),
      ).toBeInTheDocument();
    }
  });

  test.each(FORBIDDEN)(
    "login page never contains forbidden word '$label'",
    ({ pattern }) => {
      const { container } = render(<LoginPage />);
      expect(container.textContent).not.toMatch(pattern);
    },
  );
});
