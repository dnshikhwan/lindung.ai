import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import DocumentsPage from "@/app/app/documents/page";
import { piiCount } from "@/components/app/documents-table";
import { StatusLabel } from "@/components/app/status-label";
import { SAMPLES, seedState } from "@/lib/app/samples";
import { AppStoreProvider } from "@/lib/app/store";
import type { Doc, DocStatus, Role, State } from "@/lib/app/types";
import { FORBIDDEN } from "./forbidden";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: vi.fn(),
    push: vi.fn(),
  }),
  usePathname: () => "/app/documents",
}));

function stateForRole(role: Role, docs: Doc[] = seedState.docs): State {
  const account = seedState.accounts.find((a) => a.role === role);
  if (!account) throw new Error(`Missing account for role ${role}`);
  return { ...seedState, currentId: account.id, docs };
}

describe("StatusLabel", () => {
  test.each<[DocStatus, string]>([
    ["uploaded", "Uploaded"],
    ["masked", "Masked"],
    ["indexed", "Indexed"],
    ["needs_review", "Needs review"],
    ["failed", "Failed"],
  ])("renders %s as %s", (status, expected) => {
    render(<StatusLabel status={status} />);
    expect(screen.getByText(expected)).toBeInTheDocument();
  });
});

describe("piiCount", () => {
  test("counts token segments in a document", () => {
    expect(piiCount(seedState.docs[0])).toBe(4);
    expect(piiCount(seedState.docs[1])).toBe(3);
    expect(piiCount(seedState.docs[3])).toBe(0);
  });
});

describe("DocumentsPage", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test("renders columns Name, Status, PII found, Added and links document names to /app/document?id=<id>", async () => {
    render(
      <AppStoreProvider initial={stateForRole("ANALYST")}>
        <DocumentsPage />
      </AppStoreProvider>,
    );

    const table = await screen.findByRole("table");
    const headers = within(table)
      .getAllByRole("columnheader")
      .map((el) => el.textContent?.trim());

    expect(headers).toEqual(["Name", "Status", "PII found", "Added"]);

    const firstDoc = seedState.docs[0];
    const link = within(table).getByRole("link", { name: firstDoc.name });
    expect(link).toHaveAttribute("href", `/app/document?id=${firstDoc.id}`);
  });

  test("empty workspace shows No documents yet and the add button", async () => {
    render(
      <AppStoreProvider initial={stateForRole("ADMIN", [])}>
        <DocumentsPage />
      </AppStoreProvider>,
    );

    expect(await screen.findByText("No documents yet")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /add sample/i }),
    ).toBeInTheDocument();
  });

  test("adding a sample shows Uploaded, then Masked, then Indexed with fake timers", () => {
    vi.useFakeTimers();

    render(
      <AppStoreProvider initial={stateForRole("ANALYST", [])}>
        <DocumentsPage />
      </AppStoreProvider>,
    );

    const addButton = screen.getByRole("button", { name: /add sample/i });
    fireEvent.click(addButton);

    const table = screen.getByRole("table");
    expect(within(table).getByText(SAMPLES[0].name)).toBeInTheDocument();
    expect(within(table).getByText("Uploaded")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(within(table).getByText("Masked")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(within(table).getByText("Indexed")).toBeInTheDocument();
  });

  test("resumes advancing a document left mid-way after reload", () => {
    vi.useFakeTimers();

    const midWayDoc: Doc = {
      id: "doc-resume",
      name: SAMPLES[0].name,
      status: "masked",
      addedAt: "2026-12-12T10:00:00.000Z",
      segments: SAMPLES[0].segments,
      sampleId: SAMPLES[0].id,
    };

    render(
      <AppStoreProvider initial={stateForRole("ANALYST", [midWayDoc])}>
        <DocumentsPage />
      </AppStoreProvider>,
    );

    expect(screen.getByText("Masked")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(screen.getByText("Indexed")).toBeInTheDocument();
  });

  test("adding the same sample twice gives two rows", async () => {
    render(
      <AppStoreProvider initial={stateForRole("ANALYST", [])}>
        <DocumentsPage />
      </AppStoreProvider>,
    );

    fireEvent.click(await screen.findByRole("button", { name: /add sample/i }));
    fireEvent.click(screen.getByRole("button", { name: /add sample/i }));

    const table = screen.getByRole("table");
    const links = within(table).getAllByRole("link", { name: SAMPLES[0].name });
    expect(links).toHaveLength(2);
    expect(links[0].getAttribute("href")).not.toBe(
      links[1].getAttribute("href"),
    );
  });

  test("needs_review and failed rows show – for PII found", async () => {
    render(
      <AppStoreProvider initial={stateForRole("ANALYST")}>
        <DocumentsPage />
      </AppStoreProvider>,
    );

    const table = await screen.findByRole("table");
    const rows = within(table).getAllByRole("row").slice(1);

    const reviewRow = rows.find((r) =>
      r.textContent?.includes("Needs review"),
    );
    const failedRow = rows.find((r) => r.textContent?.includes("Failed"));

    expect(reviewRow).toBeDefined();
    expect(failedRow).toBeDefined();

    const reviewCells = within(reviewRow!).getAllByRole("cell");
    const failedCells = within(failedRow!).getAllByRole("cell");

    expect(reviewCells[2]).toHaveTextContent("–");
    expect(failedCells[2]).toHaveTextContent("–");
  });

  test("renders no file input", async () => {
    const { container } = render(
      <AppStoreProvider initial={stateForRole("ANALYST")}>
        <DocumentsPage />
      </AppStoreProvider>,
    );

    await screen.findByRole("table");
    expect(container.querySelector('input[type="file"]')).toBeNull();
  });

  test("AUDITOR sees Not available to your role", async () => {
    render(
      <AppStoreProvider initial={stateForRole("AUDITOR")}>
        <DocumentsPage />
      </AppStoreProvider>,
    );

    expect(
      await screen.findByText("Not available to your role"),
    ).toBeInTheDocument();
  });

  test.each(FORBIDDEN)(
    "documents screen copy never contains forbidden word '$label'",
    async ({ pattern }) => {
      const { container } = render(
        <AppStoreProvider initial={stateForRole("ANALYST")}>
          <DocumentsPage />
        </AppStoreProvider>,
      );

      await screen.findByRole("table");
      expect(container.textContent).not.toMatch(pattern);
    },
  );
});
