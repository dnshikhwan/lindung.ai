"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { can, type Permission } from "@/lib/app/permissions";
import { useStore } from "@/lib/app/store";
import { homeFor } from "./shell";

export function Guard({
  permission,
  children,
}: {
  permission: Permission;
  children: ReactNode;
}) {
  const { ready, me } = useStore();

  if (!ready || !me) {
    return null;
  }

  if (!can(me.role, permission)) {
    return (
      <Card className="mx-auto max-w-lg">
        <CardHeader>
          <CardTitle>Not available to your role</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Your current role ({me.role}) does not have access to this screen.
          </p>
          <Link
            href={homeFor(me.role)}
            className="inline-flex h-8 items-center justify-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Go to your home screen
          </Link>
        </CardContent>
      </Card>
    );
  }

  return <>{children}</>;
}
