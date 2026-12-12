import type { Metadata } from "next";
import { UsersScreen } from "@/components/app/users";

export const metadata: Metadata = {
  title: "Users — Lindung.ai",
  description: "Manage sample workspace accounts and roles in Lindung.ai.",
};

export default function UsersPage() {
  return <UsersScreen />;
}
