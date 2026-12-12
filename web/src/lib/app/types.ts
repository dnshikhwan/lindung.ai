export type Role = "ANALYST" | "OFFICER" | "AUDITOR" | "ADMIN";

export type DocStatus =
  | "uploaded"
  | "masked"
  | "indexed"
  | "needs_review"
  | "failed";

export type PiiType = "NRIC" | "PHONE" | "EMAIL" | "CARD";

export type Segment =
  | { text: string }
  | { token: string; type: PiiType };

export type Doc = {
  id: string;
  name: string;
  status: DocStatus;
  addedAt: string;
  segments: Segment[];
  reason?: string;
  sampleId?: string;
};

export type Account = {
  id: string;
  name: string;
  role: Role;
  addedAt: string;
};

export type AuditAction =
  | "LOGIN"
  | "UPLOAD"
  | "ASK"
  | "REVEAL"
  | "USER_ADDED"
  | "ROLE_CHANGED";

export type AuditEntry = {
  id: string;
  at: string;
  userName: string;
  role: Role;
  action: AuditAction;
  documentName?: string;
  reason?: string;
};

export type State = {
  workspace: string;
  accounts: Account[];
  currentId: string | null;
  docs: Doc[];
  audit: AuditEntry[];
};

export type Action =
  | { type: "createWorkspace"; workspace: string; name: string }
  | { type: "login"; accountId: string }
  | { type: "logout" }
  | { type: "addSample"; sampleId: string }
  | { type: "advance"; docId: string }
  | { type: "ask"; questionId: string }
  | { type: "reveal"; questionId: string; reason: string }
  | { type: "addUser"; name: string; role: Role }
  | { type: "setRole"; accountId: string; role: Role };

export type Sample = {
  id: string;
  name: string;
  segments: Segment[];
  outcome: "indexed" | "needs_review" | "failed";
  reason?: string;
};

export type Question = {
  id: string;
  text: string;
  answer: Segment[];
  sourceSampleId: string | null;
};
