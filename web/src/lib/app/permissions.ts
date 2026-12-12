import type { Role } from "./types";

export type Permission =
  | "documents"
  | "upload"
  | "chat"
  | "reveal"
  | "audit"
  | "users";

const ROLE_PERMISSIONS: Record<Role, ReadonlySet<Permission>> = {
  ANALYST: new Set(["documents", "upload", "chat"]),
  OFFICER: new Set(["documents", "upload", "chat", "reveal"]),
  AUDITOR: new Set(["audit"]),
  ADMIN: new Set(["documents", "upload", "chat", "audit", "users"]),
};

export function can(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].has(permission);
}
