import { can } from "./permissions";
import { QUESTIONS, SAMPLES } from "./samples";
import type { Account, Action, AuditEntry, Doc, Sample, State } from "./types";

function nextId(prefix: string, items: { id: string }[]): string {
  const existing = new Set(items.map((item) => item.id));
  let n = items.length + 1;
  while (existing.has(`${prefix}-${n}`)) {
    n += 1;
  }
  return `${prefix}-${n}`;
}

function currentAccount(state: State): Account | null {
  if (!state.currentId) return null;
  return state.accounts.find((a) => a.id === state.currentId) ?? null;
}

function findSampleForDoc(doc: Doc): Sample | undefined {
  if (doc.sampleId) {
    const byId = SAMPLES.find((s) => s.id === doc.sampleId);
    if (byId) return byId;
  }
  return SAMPLES.find((s) => s.name === doc.name);
}

export function reducer(state: State, action: Action, now: string): State {
  const me = currentAccount(state);

  switch (action.type) {
    case "createWorkspace": {
      const workspace = action.workspace.trim();
      const name = action.name.trim();
      if (!workspace || !name) return state;

      const admin: Account = {
        id: "acc-1",
        name,
        role: "ADMIN",
        addedAt: now,
      };
      return {
        workspace,
        accounts: [admin],
        currentId: admin.id,
        docs: [],
        audit: [],
      };
    }

    case "login": {
      const target = state.accounts.find((a) => a.id === action.accountId);
      if (!target) return state;

      const entry: AuditEntry = {
        id: nextId("aud", state.audit),
        at: now,
        userName: target.name,
        role: target.role,
        action: "LOGIN",
      };
      return {
        ...state,
        currentId: target.id,
        audit: [...state.audit, entry],
      };
    }

    case "logout": {
      if (state.currentId === null) return state;
      return { ...state, currentId: null };
    }

    case "addSample": {
      if (!me || !can(me.role, "upload")) return state;
      const sample = SAMPLES.find((s) => s.id === action.sampleId);
      if (!sample) return state;

      const doc: Doc = {
        id: nextId("doc", state.docs),
        name: sample.name,
        status: "uploaded",
        addedAt: now,
        segments: sample.segments,
        sampleId: sample.id,
      };
      const entry: AuditEntry = {
        id: nextId("aud", state.audit),
        at: now,
        userName: me.name,
        role: me.role,
        action: "UPLOAD",
        documentName: sample.name,
      };
      return {
        ...state,
        docs: [...state.docs, doc],
        audit: [...state.audit, entry],
      };
    }

    case "advance": {
      if (!me || !can(me.role, "documents")) return state;
      const doc = state.docs.find((d) => d.id === action.docId);
      if (!doc) return state;
      if (doc.status !== "uploaded" && doc.status !== "masked") return state;

      const sample = findSampleForDoc(doc);
      let updated: Doc;

      if (doc.status === "uploaded") {
        if (
          sample &&
          (sample.outcome === "needs_review" || sample.outcome === "failed")
        ) {
          updated = {
            ...doc,
            status: sample.outcome,
            ...(sample.reason ? { reason: sample.reason } : {}),
          };
        } else {
          updated = { ...doc, status: "masked" };
        }
      } else {
        const outcome = sample ? sample.outcome : "indexed";
        updated = {
          ...doc,
          status: outcome,
          ...(sample?.reason ? { reason: sample.reason } : {}),
        };
      }

      return {
        ...state,
        docs: state.docs.map((d) => (d.id === doc.id ? updated : d)),
      };
    }

    case "ask": {
      if (!me || !can(me.role, "chat")) return state;
      const question = QUESTIONS.find((q) => q.id === action.questionId);
      if (!question) return state;

      const source = question.sourceSampleId
        ? SAMPLES.find((s) => s.id === question.sourceSampleId)
        : undefined;
      const entry: AuditEntry = {
        id: nextId("aud", state.audit),
        at: now,
        userName: me.name,
        role: me.role,
        action: "ASK",
        ...(source ? { documentName: source.name } : {}),
      };
      return {
        ...state,
        audit: [...state.audit, entry],
      };
    }

    case "reveal": {
      if (!me || !can(me.role, "reveal")) return state;
      const reason = action.reason.trim();
      if (!reason) return state;

      const question = QUESTIONS.find((q) => q.id === action.questionId);
      if (!question) return state;

      const source = question.sourceSampleId
        ? SAMPLES.find((s) => s.id === question.sourceSampleId)
        : undefined;
      const entry: AuditEntry = {
        id: nextId("aud", state.audit),
        at: now,
        userName: me.name,
        role: me.role,
        action: "REVEAL",
        ...(source ? { documentName: source.name } : {}),
        reason,
      };
      return {
        ...state,
        audit: [...state.audit, entry],
      };
    }

    case "addUser": {
      if (!me || !can(me.role, "users")) return state;
      const name = action.name.trim();
      if (!name) return state;

      const account: Account = {
        id: nextId("acc", state.accounts),
        name,
        role: action.role,
        addedAt: now,
      };
      const entry: AuditEntry = {
        id: nextId("aud", state.audit),
        at: now,
        userName: me.name,
        role: me.role,
        action: "USER_ADDED",
        reason: `${name} (${action.role})`,
      };
      return {
        ...state,
        accounts: [...state.accounts, account],
        audit: [...state.audit, entry],
      };
    }

    case "setRole": {
      if (!me || !can(me.role, "users")) return state;
      if (action.accountId === me.id) return state;

      const target = state.accounts.find((a) => a.id === action.accountId);
      if (!target || target.role === action.role) return state;

      const entry: AuditEntry = {
        id: nextId("aud", state.audit),
        at: now,
        userName: me.name,
        role: me.role,
        action: "ROLE_CHANGED",
        reason: `${target.name}: ${target.role} -> ${action.role}`,
      };
      return {
        ...state,
        accounts: state.accounts.map((a) =>
          a.id === target.id ? { ...a, role: action.role } : a,
        ),
        audit: [...state.audit, entry],
      };
    }
  }
}
