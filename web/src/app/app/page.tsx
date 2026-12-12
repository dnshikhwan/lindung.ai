"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { homeFor } from "@/components/app/shell";
import { useStore } from "@/lib/app/store";

export default function AppIndexPage() {
  const { ready, me } = useStore();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    router.replace(me ? homeFor(me.role) : "/login");
  }, [ready, me, router]);

  return null;
}
