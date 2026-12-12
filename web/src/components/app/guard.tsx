"use client";

import { ShieldOff } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
      <Card className="mx-auto my-8 max-w-lg">
        <CardHeader className="gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl border border-border bg-surface text-muted-foreground">
            <ShieldOff className="size-5" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-1">
            <CardTitle>Not available to your role</CardTitle>
            <CardDescription className="max-w-[52ch] leading-relaxed">
              Switch accounts in the header to inspect screens granted to other
              roles, or return to your default workspace view.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Signed in as</span>
            <span className="font-medium text-foreground">{me.name}</span>
            <Badge variant="secondary">{me.role}</Badge>
          </div>
        </CardContent>
        <CardFooter>
          <Button
            render={<Link href={homeFor(me.role)} />}
            nativeButton={false}
          >
            Go to your home screen
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return <>{children}</>;
}
