import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import ChatPage from "@/app/app/chat/page";
import { Chat } from "@/components/app/chat";
import { QUESTIONS, seedState, VAULT } from "@/lib/app/samples";
import { AppStoreProvider, STORAGE_KEY, useStore } from "@/lib/app/store";
import type { Role, State } from "@/lib/app/types";
import { FORBIDDEN } from "./forbidden";

let mockSearchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useSearchParams: () => mockSearchParams,
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
  }),
  usePathname: () => "/app/chat",
}));

function stateForRole(role: Role): State {
  const account = seedState.accounts.find((a) => a.role === role);
  if (!account) throw new Error(`Missing account for role ${role}`);
  return { ...seedState, currentId: account.id };
}

function AuditInspector() {
  const { state } = useStore();
  return (
    <output data-testid="audit-log">{JSON.stringify(state.audit)}</output>
  );
}

function AccountSwitcherHarness() {
  const { state, dispatch } = useStore();
  return (
    <div>
      {state.accounts.map((account) => (
        <button
          key={account.id}
          type="button"
          onClick={() => dispatch({ type: "login", accountId: account.id })}
        >
          Switch to {account.role}
        </button>
      ))}
    </div>
  );
}

describe("Chat and reveal", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mockSearchParams = new URLSearchParams();
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test("before asking, only suggested questions show and there are no text inputs", () => {
    const { container } = render(
      <AppStoreProvider initial={stateForRole("OFFICER")}>
        <Chat />
      </AppStoreProvider>,
    );

    for (const question of QUESTIONS) {
      expect(
        screen.getByRole("button", { name: new RegExp(question.text, "i") }),
      ).toBeInTheDocument();
    }

    expect(screen.queryByText("Answering…")).not.toBeInTheDocument();
    expect(screen.queryByText("[CARD_B81E05]")).not.toBeInTheDocument();
    expect(screen.queryByText("No matching document")).not.toBeInTheDocument();
    expect(
      screen.queryByText("Only an officer can reveal values"),
    ).not.toBeInTheDocument();
    expect(container.querySelectorAll("input, textarea")).toHaveLength(0);

    for (const rawValue of Object.values(VAULT)) {
      expect(container.textContent).not.toContain(rawValue);
    }
  });

  test("asking shows Answering…, then a masked answer with a source link", () => {
    const disputeQuestion = QUESTIONS[0];
    const { container } = render(
      <AppStoreProvider initial={stateForRole("ANALYST")}>
        <Chat />
        <AuditInspector />
      </AppStoreProvider>,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: new RegExp(disputeQuestion.text, "i"),
      }),
    );

    expect(screen.getByText("Answering…")).toBeInTheDocument();
    expect(screen.queryByText("[CARD_B81E05]")).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(screen.queryByText("Answering…")).not.toBeInTheDocument();
    expect(screen.getByText("[CARD_B81E05]")).toBeInTheDocument();
    expect(screen.getByText("[NRIC_7F3A91]")).toBeInTheDocument();
    expect(screen.getByText("[PHONE_2C44D0]")).toBeInTheDocument();
    expect(screen.getByText("[EMAIL_9A12BC]")).toBeInTheDocument();

    const sourceLink = screen.getByRole("link", {
      name: /Card dispute — case 4018\.pdf/i,
    });
    expect(sourceLink).toHaveAttribute("href", "/app/document?id=doc-1");

    for (const rawValue of Object.values(VAULT)) {
      expect(container.textContent).not.toContain(rawValue);
    }

    const audit = JSON.parse(screen.getByTestId("audit-log").textContent ?? "[]");
    expect(audit[audit.length - 1]).toMatchObject({
      action: "ASK",
      documentName: "Card dispute — case 4018.pdf",
    });
  });

  test("the null-source question shows No matching document and no source link", () => {
    const noneQuestion = QUESTIONS.find((q) => q.sourceSampleId === null)!;
    const { container } = render(
      <AppStoreProvider initial={stateForRole("OFFICER")}>
        <Chat />
      </AppStoreProvider>,
    );

    fireEvent.click(
      screen.getByRole("button", { name: new RegExp(noneQuestion.text, "i") }),
    );

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(screen.getByText("No matching document")).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(container.querySelectorAll("input, textarea")).toHaveLength(0);
  });

  test("ANALYST sees Only an officer can reveal values and no text input", () => {
    const disputeQuestion = QUESTIONS[0];
    const { container } = render(
      <AppStoreProvider initial={stateForRole("ANALYST")}>
        <Chat />
      </AppStoreProvider>,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: new RegExp(disputeQuestion.text, "i"),
      }),
    );
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(
      screen.getByText("Only an officer can reveal values"),
    ).toBeInTheDocument();
    expect(container.querySelectorAll("input, textarea")).toHaveLength(0);
  });

  test("OFFICER must enter a non-blank reason; blank or spaces shows Enter a reason and logs no audit entry", () => {
    const disputeQuestion = QUESTIONS[0];
    const { container } = render(
      <AppStoreProvider initial={stateForRole("OFFICER")}>
        <Chat />
        <AuditInspector />
      </AppStoreProvider>,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: new RegExp(disputeQuestion.text, "i"),
      }),
    );
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    const inputs = container.querySelectorAll("input, textarea");
    expect(inputs).toHaveLength(1);
    const reasonInput = screen.getByRole("textbox");

    const auditCountBefore = JSON.parse(
      screen.getByTestId("audit-log").textContent ?? "[]",
    ).length;

    // Submit blank
    fireEvent.click(screen.getByRole("button", { name: /reveal/i }));
    expect(screen.getByText("Enter a reason")).toBeInTheDocument();
    expect(container.textContent).not.toContain(VAULT["[CARD_B81E05]"]);

    // Submit spaces only
    fireEvent.change(reasonInput, { target: { value: "    " } });
    fireEvent.click(screen.getByRole("button", { name: /reveal/i }));
    expect(screen.getByText("Enter a reason")).toBeInTheDocument();
    expect(container.textContent).not.toContain(VAULT["[CARD_B81E05]"]);

    const auditAfter = JSON.parse(
      screen.getByTestId("audit-log").textContent ?? "[]",
    );
    expect(auditAfter).toHaveLength(auditCountBefore);
  });

  test("OFFICER with a valid reason reveals raw values, logs REVEAL, never stores raw values, and switching account hides them", () => {
    const disputeQuestion = QUESTIONS[0];
    const { container } = render(
      <AppStoreProvider initial={stateForRole("OFFICER")}>
        <AccountSwitcherHarness />
        <Chat />
        <AuditInspector />
      </AppStoreProvider>,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: new RegExp(disputeQuestion.text, "i"),
      }),
    );
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    const reasonInput = screen.getByRole("textbox");
    fireEvent.change(reasonInput, {
      target: { value: "Customer dispute verification" },
    });
    fireEvent.click(screen.getByRole("button", { name: /reveal/i }));

    expect(screen.queryByText("Enter a reason")).not.toBeInTheDocument();
    expect(screen.getByText(VAULT["[CARD_B81E05]"])).toBeInTheDocument();
    expect(screen.getByText(VAULT["[NRIC_7F3A91]"])).toBeInTheDocument();
    expect(screen.getAllByText("Raw").length).toBeGreaterThanOrEqual(4);

    const audit = JSON.parse(screen.getByTestId("audit-log").textContent ?? "[]");
    expect(audit[audit.length - 1]).toMatchObject({
      action: "REVEAL",
      documentName: "Card dispute — case 4018.pdf",
      reason: "Customer dispute verification",
    });

    // Revealed state and raw values must never be saved to sessionStorage
    const stored = window.sessionStorage.getItem(STORAGE_KEY) ?? "";
    for (const rawValue of Object.values(VAULT)) {
      expect(stored).not.toContain(rawValue);
    }

    // Switching account hides raw values
    fireEvent.click(screen.getByRole("button", { name: "Switch to ANALYST" }));
    for (const rawValue of Object.values(VAULT)) {
      expect(container.textContent).not.toContain(rawValue);
    }
    expect(screen.getByText("[CARD_B81E05]")).toBeInTheDocument();
    expect(
      screen.getByText("Only an officer can reveal values"),
    ).toBeInTheDocument();
  });

  test("with ?doc=, lists questions for that document's sample first", () => {
    // doc-2 is sample-clinic (q-clinic is normally index 1)
    mockSearchParams = new URLSearchParams("doc=doc-2");

    render(
      <AppStoreProvider initial={stateForRole("ANALYST")}>
        <Chat />
      </AppStoreProvider>,
    );

    const questionButtons = screen
      .getAllByRole("button")
      .filter((btn) =>
        QUESTIONS.some((q) => btn.textContent?.includes(q.text)),
      );

    expect(questionButtons).toHaveLength(QUESTIONS.length);
    expect(questionButtons[0]).toHaveTextContent(QUESTIONS[1].text);
  });

  test("AUDITOR gets Not available to your role on ChatPage", () => {
    render(
      <AppStoreProvider initial={stateForRole("AUDITOR")}>
        <ChatPage />
      </AppStoreProvider>,
    );

    expect(
      screen.getByText("Not available to your role"),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: new RegExp(QUESTIONS[0].text, "i") }),
    ).not.toBeInTheDocument();
  });

  test.each(FORBIDDEN)(
    "chat screen never contains forbidden word '$label'",
    ({ pattern }) => {
      const { container } = render(
        <AppStoreProvider initial={stateForRole("OFFICER")}>
          <ChatPage />
        </AppStoreProvider>,
      );

      expect(container.textContent).not.toMatch(pattern);

      fireEvent.click(
        screen.getByRole("button", {
          name: new RegExp(QUESTIONS[0].text, "i"),
        }),
      );
      act(() => {
        vi.advanceTimersByTime(1000);
      });

      expect(container.textContent).not.toMatch(pattern);
    },
  );
});
