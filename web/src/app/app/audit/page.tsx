import type { Metadata } from "next";
import { AuditLog } from "@/components/app/audit-log";

export const metadata: Metadata = {
  title: "Audit log — Lindung.ai",
  description: "Review and filter workspace activity in Lindung.ai.",
};

export default function AuditPage() {
  return <AuditLog />;
}
