import type { Metadata } from "next";
import { SignupForm } from "@/components/app/signup-form";
import { AppStoreProvider } from "@/lib/app/store";

export const metadata: Metadata = {
  title: "Sign up — Lindung.ai",
  description: "Create a sample workspace in Lindung.ai.",
};

export default function SignupPage() {
  return (
    <AppStoreProvider>
      <SignupForm />
    </AppStoreProvider>
  );
}
