import type { ReactNode } from "react";
import { AppShell } from "@/components/app/shell";
import { AppStoreProvider } from "@/lib/app/store";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AppStoreProvider>
      <AppShell>{children}</AppShell>
    </AppStoreProvider>
  );
}
