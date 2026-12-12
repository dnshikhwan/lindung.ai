import type { Metadata } from "next";
import { LoginPicker } from "@/components/app/login-picker";
import { AppStoreProvider } from "@/lib/app/store";

export const metadata: Metadata = {
  title: "Log in — Lindung.ai",
  description: "Choose a sample account to enter Lindung.ai.",
};

export default function LoginPage() {
  return (
    <AppStoreProvider>
      <LoginPicker />
    </AppStoreProvider>
  );
}
