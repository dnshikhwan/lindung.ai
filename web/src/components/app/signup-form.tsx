"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { SampleBadge } from "@/components/app/sample-badge";
import { homeFor } from "@/components/app/shell";
import { BrandMark } from "@/components/landing/brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useStore } from "@/lib/app/store";

export function SignupForm() {
  const { dispatch } = useStore();
  const router = useRouter();
  const [workspace, setWorkspace] = useState("");
  const [name, setName] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedWorkspace = workspace.trim();
    const trimmedName = name.trim();
    if (!trimmedWorkspace || !trimmedName) return;

    dispatch({
      type: "createWorkspace",
      workspace: trimmedWorkspace,
      name: trimmedName,
    });
    router.push(homeFor("ADMIN"));
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <noscript>
        <div className="mx-auto w-full max-w-md px-4 pt-6">
          <div className="rounded-xl border border-border bg-card p-5 text-card-foreground">
            <p className="text-base font-semibold">
              This screen needs JavaScript.
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Enable JavaScript in your browser to create a workspace.
            </p>
          </div>
        </div>
      </noscript>

      <header className="border-b border-border/80 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <Link
              href="/"
              className="flex shrink-0 items-center gap-2 rounded-md font-bold tracking-[-0.025em] text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <BrandMark className="size-6" />
              <span className="text-base">
                Lindung<span className="text-brand">.ai</span>
              </span>
            </Link>
            <SampleBadge />
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main
        id="main"
        className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10 sm:px-6"
      >
        <Card className="p-2 sm:p-4">
          <CardHeader>
            <CardTitle className="text-xl font-bold tracking-[-0.02em]">
              <h1>Create a workspace</h1>
            </CardTitle>
            <CardDescription>
              Start an empty workspace on sample data. You will enter as ADMIN.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="workspace-name"
                  className="block text-sm font-medium text-foreground"
                >
                  Workspace name
                </label>
                <input
                  id="workspace-name"
                  name="workspace"
                  type="text"
                  autoComplete="organization"
                  value={workspace}
                  onChange={(event) => setWorkspace(event.target.value)}
                  placeholder="Syarikat Contoh Sdn Bhd"
                  className="h-10 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="your-name"
                  className="block text-sm font-medium text-foreground"
                >
                  Your name
                </label>
                <input
                  id="your-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Nurul Aini"
                  className="h-10 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                />
              </div>

              <Button
                type="submit"
                size="lg"
                className="mt-2 w-full rounded-full"
              >
                Create workspace
              </Button>
            </form>
          </CardContent>

          <CardFooter className="justify-between gap-2 text-sm text-muted-foreground">
            <span>Have a sample workspace?</span>
            <Link
              href="/login"
              className="font-medium text-brand underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Log in
            </Link>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
