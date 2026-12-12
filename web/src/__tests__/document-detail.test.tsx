import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import DocumentPage from "@/app/app/document/page";
import { DocumentDetail } from "@/components/app/document-detail";
import { MaskedText } from "@/components/app/masked-text";
import { seedState, VAULT } from "@/lib/app/samples";
import { AppStoreProvider } from "@/lib/app/store";
import type { Role, State } from "@/lib/app/types";
import { FORBIDDEN } from "./forbidden";

let mockSearchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useSearchParams: () => mockSearchParams,
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
  }),
  usePathname: () => "/app/document",
}));

function stateForRole(role: Role): State {
  const account = seedState.accounts.find((a) => a.role === role);
  if (!account) throw new Error(`Missing account for role ${role}`);
  return { ...seedState, currentId: account.id };
}

describe("MaskedText", () => {
  const sampleDoc = seedState.docs[0];

  test("renders masked tokens when revealed is false and never renders VAULT values", () => {
    const { container } = render(
      <MaskedText segments={sampleDoc.segments} revealed={false} />,
    );

    expect(screen.getByText("[NRIC_7F3A91]")).toBeInTheDocument();
    expect(screen.getByText("[CARD_B81E05]")).toBeInTheDocument();
    expect(screen.getByText("[PHONE_2C44D0]")).toBeInTheDocument();
    expect(screen.getByText("[EMAIL_9A12BC]")).toBeInTheDocument();

    for (const rawValue of Object.values(VAULT)) {
      expect(container.textContent).not.toContain(rawValue);
      expect(container.innerHTML).not.toContain(rawValue);
    }
  });

  test("renders VAULT values with the word Raw when revealed is true", () => {
    render(<MaskedText segments={sampleDoc.segments} revealed={true} />);

    expect(screen.getByText(VAULT["[NRIC_7F3A91]"])).toBeInTheDocument();
    expect(screen.getByText(VAULT["[CARD_B81E05]"])).toBeInTheDocument();
    expect(screen.getByText(VAULT["[PHONE_2C44D0]"])).toBeInTheDocument();
    expect(screen.getByText(VAULT["[EMAIL_9A12BC]"])).toBeInTheDocument();
    expect(screen.getAllByText("Raw").length).toBeGreaterThanOrEqual(4);
  });
});

describe("DocumentDetail", () => {
  beforeEach(() => {
    mockSearchParams = new URLSearchParams();
    window.sessionStorage.clear();
  });

  test("shows masked tokens and a count per PII type for an indexed document", async () => {
    const doc = seedState.docs[0];
    mockSearchParams = new URLSearchParams(`id=${doc.id}`);

    render(
      <AppStoreProvider initial={stateForRole("ANALYST")}>
        <DocumentDetail />
      </AppStoreProvider>,
    );

    expect(await screen.findByText(doc.name)).toBeInTheDocument();
    expect(screen.getByText("[NRIC_7F3A91]")).toBeInTheDocument();
    expect(screen.getByText("[CARD_B81E05]")).toBeInTheDocument();
    expect(screen.getByText("[PHONE_2C44D0]")).toBeInTheDocument();
    expect(screen.getByText("[EMAIL_9A12BC]")).toBeInTheDocument();

    const summary = screen.getByRole("region", {
      name: /masked tokens by type/i,
    });
    for (const type of ["NRIC", "PHONE", "EMAIL", "CARD"]) {
      const item = within(summary).getByText(type).closest("div");
      expect(item).not.toBeNull();
      expect(item).toHaveTextContent("1");
    }
  });

  test("shows 0 for absent PII types on a document with a subset of PII types", async () => {
    // doc-2 (Clinic intake summary) has NRIC, PHONE, EMAIL (1 each) and 0 CARD
    const doc = seedState.docs[1];
    mockSearchParams = new URLSearchParams(`id=${doc.id}`);

    render(
      <AppStoreProvider initial={stateForRole("ANALYST")}>
        <DocumentDetail />
      </AppStoreProvider>,
    );

    await screen.findByText(doc.name);
    const summary = screen.getByRole("region", {
      name: /masked tokens by type/i,
    });
    const cardItem = within(summary).getByText("CARD").closest("div");
    expect(cardItem).not.toBeNull();
    expect(cardItem).toHaveTextContent("0");
  });

  test("never renders any VAULT value even for OFFICER", async () => {
    const doc = seedState.docs[0];
    mockSearchParams = new URLSearchParams(`id=${doc.id}`);

    const { container } = render(
      <AppStoreProvider initial={stateForRole("OFFICER")}>
        <DocumentDetail />
      </AppStoreProvider>,
    );

    await screen.findByText(doc.name);
    for (const rawValue of Object.values(VAULT)) {
      expect(container.textContent).not.toContain(rawValue);
      expect(container.innerHTML).not.toContain(rawValue);
    }
  });

  test("shows doc.reason for needs_review document", async () => {
    const needsReview = seedState.docs.find((d) => d.status === "needs_review")!;
    mockSearchParams = new URLSearchParams(`id=${needsReview.id}`);

    render(
      <AppStoreProvider initial={stateForRole("ANALYST")}>
        <DocumentDetail />
      </AppStoreProvider>,
    );

    expect(await screen.findByText(needsReview.name)).toBeInTheDocument();
    expect(screen.getByText("Needs review")).toBeInTheDocument();
    expect(screen.getByText(needsReview.reason!)).toBeInTheDocument();
  });

  test("shows doc.reason for failed document", async () => {
    const failed = seedState.docs.find((d) => d.status === "failed")!;
    mockSearchParams = new URLSearchParams(`id=${failed.id}`);

    render(
      <AppStoreProvider initial={stateForRole("ANALYST")}>
        <DocumentDetail />
      </AppStoreProvider>,
    );

    expect(await screen.findByText(failed.name)).toBeInTheDocument();
    expect(screen.getByText("Failed")).toBeInTheDocument();
    expect(screen.getByText(failed.reason!)).toBeInTheDocument();
  });

  test("unknown ?id= shows Document not found with a link to Documents", async () => {
    mockSearchParams = new URLSearchParams("id=does-not-exist");

    render(
      <AppStoreProvider initial={stateForRole("ANALYST")}>
        <DocumentDetail />
      </AppStoreProvider>,
    );

    expect(await screen.findByText("Document not found")).toBeInTheDocument();
    const docsLink = screen.getByRole("link", { name: /documents/i });
    expect(docsLink).toHaveAttribute("href", "/app/documents");
  });

  test("Ask about this document links to /app/chat?doc=<id>", async () => {
    const doc = seedState.docs[0];
    mockSearchParams = new URLSearchParams(`id=${doc.id}`);

    render(
      <AppStoreProvider initial={stateForRole("ANALYST")}>
        <DocumentDetail />
      </AppStoreProvider>,
    );

    await screen.findByText(doc.name);
    const askLink = screen.getByRole("link", {
      name: /ask about this document/i,
    });
    expect(askLink).toHaveAttribute("href", `/app/chat?doc=${doc.id}`);
  });

  test("AUDITOR gets Not available to your role on DocumentPage", async () => {
    const doc = seedState.docs[0];
    mockSearchParams = new URLSearchParams(`id=${doc.id}`);

    render(
      <AppStoreProvider initial={stateForRole("AUDITOR")}>
        <DocumentPage />
      </AppStoreProvider>,
    );

    expect(
      await screen.findByText("Not available to your role"),
    ).toBeInTheDocument();
    expect(screen.queryByText(doc.name)).not.toBeInTheDocument();
  });

  test.each(FORBIDDEN)(
    "document detail never contains forbidden word '$label'",
    async ({ pattern }) => {
      const doc = seedState.docs[0];
      mockSearchParams = new URLSearchParams(`id=${doc.id}`);

      const { container } = render(
        <AppStoreProvider initial={stateForRole("ANALYST")}>
          <DocumentPage />
        </AppStoreProvider>,
      );

      await screen.findByText(doc.name);
      expect(container.textContent).not.toMatch(pattern);
    },
  );
});
