import { createElement } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { can, type Permission } from "@/lib/app/permissions";
import { reducer } from "@/lib/app/reducer";
import { QUESTIONS, SAMPLES, seedState, VAULT } from "@/lib/app/samples";
import { AppStoreProvider, useStore } from "@/lib/app/store";
import type { Role, Segment, State } from "@/lib/app/types";
import { FORBIDDEN } from "./forbidden";

const NOW = "2026-12-12T10:00:00.000Z";

function asRole(state: State, role: Role): State {
  const account = state.accounts.find((a) => a.role === role);
  if (!account) throw new Error(`No account for role ${role}`);
  return { ...state, currentId: account.id };
}

function extractTokens(segments: Segment[]): string[] {
  return segments.flatMap((s) => ("token" in s ? [s.token] : []));
}

describe("permissions", () => {
  const expected: Record<Role, Record<Permission, boolean>> = {
    ANALYST: {
      documents: true,
      upload: true,
      chat: true,
      reveal: false,
      audit: false,
      users: false,
    },
    OFFICER: {
      documents: true,
      upload: true,
      chat: true,
      reveal: true,
      audit: false,
      users: false,
    },
    AUDITOR: {
      documents: false,
      upload: false,
      chat: false,
      reveal: false,
      audit: true,
      users: false,
    },
    ADMIN: {
      documents: true,
      upload: true,
      chat: true,
      reveal: false,
      audit: true,
      users: true,
    },
  };

  const pairs: [Role, Permission, boolean][] = [];
  for (const role of Object.keys(expected) as Role[]) {
    for (const permission of Object.keys(expected[role]) as Permission[]) {
      pairs.push([role, permission, expected[role][permission]]);
    }
  }

  test("covers all 24 role/permission pairs", () => {
    expect(pairs).toHaveLength(24);
  });

  test.each(pairs)("can(%s, %s) === %s", (role, permission, allowed) => {
    expect(can(role, permission)).toBe(allowed);
  });
});

describe("samples and seedState", () => {
  test("seedState has one account per role", () => {
    const roles = seedState.accounts.map((a) => a.role).sort();
    expect(roles).toEqual(["ADMIN", "ANALYST", "AUDITOR", "OFFICER"]);
  });

  test("seedState has three indexed docs, one needs_review, and one failed", () => {
    const counts = seedState.docs.reduce<Record<string, number>>((acc, doc) => {
      acc[doc.status] = (acc[doc.status] ?? 0) + 1;
      return acc;
    }, {});
    expect(counts.indexed).toBe(3);
    expect(counts.needs_review).toBe(1);
    expect(counts.failed).toBe(1);
  });

  test("seedState.audit has at least five entries over two dates and no raw VAULT values", () => {
    expect(seedState.audit.length).toBeGreaterThanOrEqual(5);
    const dates = new Set(seedState.audit.map((e) => e.at.slice(0, 10)));
    expect(dates.size).toBeGreaterThanOrEqual(2);

    const serializedAudit = JSON.stringify(seedState.audit);
    for (const raw of Object.values(VAULT)) {
      expect(serializedAudit).not.toContain(raw);
    }
  });

  test("QUESTIONS includes one question with null sourceSampleId", () => {
    expect(QUESTIONS.some((q) => q.sourceSampleId === null)).toBe(true);
  });

  test("every token in SAMPLES, seedState.docs, and QUESTIONS has a VAULT entry", () => {
    const allTokens = [
      ...SAMPLES.flatMap((s) => extractTokens(s.segments)),
      ...seedState.docs.flatMap((d) => extractTokens(d.segments)),
      ...QUESTIONS.flatMap((q) => extractTokens(q.answer)),
    ];
    expect(allTokens.length).toBeGreaterThan(0);
    for (const token of allTokens) {
      expect(VAULT).toHaveProperty(token);
      expect(VAULT[token].trim().length).toBeGreaterThan(0);
    }
  });

  test.each(FORBIDDEN)("sample data copy never contains '$label'", ({ pattern }) => {
    const allText = [
      seedState.workspace,
      ...SAMPLES.flatMap((s) => [
        s.name,
        s.reason ?? "",
        ...s.segments.flatMap((seg) => ("text" in seg ? [seg.text] : [])),
      ]),
      ...QUESTIONS.flatMap((q) => [
        q.text,
        ...q.answer.flatMap((seg) => ("text" in seg ? [seg.text] : [])),
      ]),
    ].join("\n");
    expect(allText).not.toMatch(pattern);
  });
});

describe("reducer", () => {
  test("createWorkspace gives one ADMIN account, signed in, with no docs and no audit entries", () => {
    const next = reducer(
      seedState,
      { type: "createWorkspace", workspace: "Merdeka Holdings", name: "Hafiz" },
      NOW,
    );
    expect(next.workspace).toBe("Merdeka Holdings");
    expect(next.accounts).toHaveLength(1);
    expect(next.accounts[0]).toMatchObject({
      name: "Hafiz",
      role: "ADMIN",
      addedAt: NOW,
    });
    expect(next.currentId).toBe(next.accounts[0].id);
    expect(next.docs).toEqual([]);
    expect(next.audit).toEqual([]);
  });

  test("addSample twice gives two docs with different ids and status uploaded", () => {
    const indexedSample = SAMPLES.find((s) => s.outcome === "indexed")!;
    const start = asRole(seedState, "ANALYST");
    const afterFirst = reducer(
      start,
      { type: "addSample", sampleId: indexedSample.id },
      NOW,
    );
    const afterSecond = reducer(
      afterFirst,
      { type: "addSample", sampleId: indexedSample.id },
      NOW,
    );

    const added = afterSecond.docs.slice(start.docs.length);
    expect(added).toHaveLength(2);
    expect(added[0].id).not.toBe(added[1].id);
    expect(added[0].status).toBe("uploaded");
    expect(added[1].status).toBe("uploaded");
  });

  test("advance moves uploaded -> masked -> indexed for an indexed sample", () => {
    const indexedSample = SAMPLES.find((s) => s.outcome === "indexed")!;
    const start = asRole(seedState, "ANALYST");
    const added = reducer(
      start,
      { type: "addSample", sampleId: indexedSample.id },
      NOW,
    );
    const docId = added.docs[added.docs.length - 1].id;

    const masked = reducer(added, { type: "advance", docId }, NOW);
    expect(masked.docs.find((d) => d.id === docId)?.status).toBe("masked");

    const indexed = reducer(masked, { type: "advance", docId }, NOW);
    expect(indexed.docs.find((d) => d.id === docId)?.status).toBe("indexed");
  });

  test("advance moves needs_review and failed samples straight from uploaded", () => {
    const start = asRole(seedState, "ANALYST");
    for (const outcome of ["needs_review", "failed"] as const) {
      const sample = SAMPLES.find((s) => s.outcome === outcome)!;
      const added = reducer(
        start,
        { type: "addSample", sampleId: sample.id },
        NOW,
      );
      const docId = added.docs[added.docs.length - 1].id;
      const advanced = reducer(added, { type: "advance", docId }, NOW);
      const doc = advanced.docs.find((d) => d.id === docId);
      expect(doc?.status).toBe(outcome);
      expect(doc?.reason).toBe(sample.reason);
    }
  });

  test("reveal by OFFICER with a valid reason appends a REVEAL entry with that reason", () => {
    const start = asRole(seedState, "OFFICER");
    const question = QUESTIONS.find((q) => q.sourceSampleId !== null)!;
    const next = reducer(
      start,
      { type: "reveal", questionId: question.id, reason: "Customer dispute" },
      NOW,
    );
    expect(next).not.toBe(start);
    const last = next.audit[next.audit.length - 1];
    expect(last).toMatchObject({
      at: NOW,
      role: "OFFICER",
      action: "REVEAL",
      reason: "Customer dispute",
    });
  });

  test("reveal by ANALYST or with blank/whitespace reason returns the same state object", () => {
    const question = QUESTIONS.find((q) => q.sourceSampleId !== null)!;

    const asAnalyst = asRole(seedState, "ANALYST");
    expect(
      reducer(
        asAnalyst,
        { type: "reveal", questionId: question.id, reason: "Customer dispute" },
        NOW,
      ),
    ).toBe(asAnalyst);

    const asOfficer = asRole(seedState, "OFFICER");
    expect(
      reducer(
        asOfficer,
        { type: "reveal", questionId: question.id, reason: "   " },
        NOW,
      ),
    ).toBe(asOfficer);
  });

  test("an action the current role lacks permission for returns the same state object", () => {
    const sample = SAMPLES[0];
    const question = QUESTIONS[0];

    const asAuditor = asRole(seedState, "AUDITOR");
    expect(
      reducer(asAuditor, { type: "addSample", sampleId: sample.id }, NOW),
    ).toBe(asAuditor);
    expect(
      reducer(asAuditor, { type: "ask", questionId: question.id }, NOW),
    ).toBe(asAuditor);
    expect(
      reducer(
        asAuditor,
        { type: "reveal", questionId: question.id, reason: "Audit check" },
        NOW,
      ),
    ).toBe(asAuditor);
    expect(
      reducer(asAuditor, { type: "addUser", name: "Aina", role: "OFFICER" }, NOW),
    ).toBe(asAuditor);
    expect(
      reducer(
        asAuditor,
        { type: "setRole", accountId: seedState.accounts[0].id, role: "ADMIN" },
        NOW,
      ),
    ).toBe(asAuditor);

    const asAdmin = asRole(seedState, "ADMIN");
    expect(
      reducer(
        asAdmin,
        { type: "reveal", questionId: question.id, reason: "Admin check" },
        NOW,
      ),
    ).toBe(asAdmin);

    const asAnalyst = asRole(seedState, "ANALYST");
    expect(
      reducer(asAnalyst, { type: "addUser", name: "Aina", role: "OFFICER" }, NOW),
    ).toBe(asAnalyst);

    const signedOut: State = { ...seedState, currentId: null };
    expect(
      reducer(signedOut, { type: "addSample", sampleId: sample.id }, NOW),
    ).toBe(signedOut);
  });

  test("addUser and setRole work for ADMIN and disallow changing own role", () => {
    const asAdmin = asRole(seedState, "ADMIN");
    const added = reducer(
      asAdmin,
      { type: "addUser", name: "Aina", role: "OFFICER" },
      NOW,
    );
    expect(added.accounts).toHaveLength(asAdmin.accounts.length + 1);
    expect(added.audit[added.audit.length - 1].action).toBe("USER_ADDED");

    expect(
      reducer(asAdmin, { type: "setRole", accountId: asAdmin.currentId!, role: "ANALYST" }, NOW),
    ).toBe(asAdmin);

    const other = added.accounts.find((a) => a.id !== asAdmin.currentId)!;
    const changed = reducer(
      added,
      { type: "setRole", accountId: other.id, role: "AUDITOR" },
      NOW,
    );
    expect(changed.accounts.find((a) => a.id === other.id)?.role).toBe("AUDITOR");
    expect(changed.audit[changed.audit.length - 1].action).toBe("ROLE_CHANGED");
  });
});

describe("AppStoreProvider", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.sessionStorage.clear();
  });

  function AccountsList() {
    const { state, ready } = useStore();
    return createElement(
      "div",
      null,
      createElement("span", { "data-testid": "ready" }, String(ready)),
      createElement(
        "ul",
        null,
        state.accounts.map((a) => createElement("li", { key: a.id }, a.name)),
      ),
    );
  }

  test("renders seedState accounts when sessionStorage holds invalid JSON", async () => {
    window.sessionStorage.setItem("lindung-prototype", "{bad");
    render(
      createElement(AppStoreProvider, null, createElement(AccountsList)),
    );

    await waitFor(() => {
      expect(screen.getByTestId("ready")).toHaveTextContent("true");
    });
    for (const account of seedState.accounts) {
      expect(screen.getByText(account.name)).toBeInTheDocument();
    }
  });

  test("renders seedState accounts when sessionStorage.getItem throws", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("storage blocked");
    });

    render(
      createElement(AppStoreProvider, null, createElement(AccountsList)),
    );

    await waitFor(() => {
      expect(screen.getByTestId("ready")).toHaveTextContent("true");
    });
    for (const account of seedState.accounts) {
      expect(screen.getByText(account.name)).toBeInTheDocument();
    }
  });
});
