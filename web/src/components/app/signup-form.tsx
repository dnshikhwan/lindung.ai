"use client";

import { ArrowRight, FileCheck2, MessageSquareText, ScrollText } from "lucide-react";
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
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useStore } from "@/lib/app/store";

const PIPELINE_STEPS = [
  {
    icon: FileCheck2,
    title: "Mask on intake",
    body: "Synthetic NRIC, phone, email, and card fields become replaceable tokens such as ",
    token: "[NRIC_7F3A91]",
    bodyEnd: ".",
  },
  {
    icon: MessageSquareText,
    title: "Ask on masked text",
    body: "Answers cite the source document while keeping raw personal values out of sight.",
  },
  {
    icon: ScrollText,
    title: "Audit every step",
    body: "Uploads, questions, role changes, and reveal reasons are recorded in the workspace log.",
  },
];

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
        <div className="mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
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

      <header className="sticky top-0 z-20 border-b border-border/80 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <Link
              href="/"
              className="flex shrink-0 items-center gap-2 rounded-md font-bold tracking-[-0.025em] text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <BrandMark className="size-6 sm:size-7" />
              <span className="text-base sm:text-lg">
                Lindung<span className="text-brand">.ai</span>
              </span>
            </Link>
            <SampleBadge />
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Log in
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main
        id="main"
        className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16"
      >
        <div className="grid w-full grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
          <aside
            aria-label="Workspace overview"
            className="order-2 flex flex-col gap-6 rounded-2xl border border-surface-contrast-border bg-surface-contrast p-6 text-surface-contrast-foreground sm:p-8 lg:order-1 lg:col-span-5"
          >
            <div className="flex flex-col gap-3">
              <h2 className="text-2xl font-bold leading-[1.15] tracking-[-0.03em] text-balance sm:text-3xl">
                Start from an empty workspace
              </h2>
              <p className="text-sm leading-relaxed text-pretty text-surface-contrast-muted sm:text-base">
                Walk through the first-run flow on synthetic records. All data
                stays in this browser tab and resets when you close it.
              </p>
            </div>

            <ol className="flex flex-col gap-4">
              {PIPELINE_STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <li
                    key={step.title}
                    className="flex items-start gap-3.5 rounded-xl border border-surface-contrast-border bg-surface-contrast-card p-4"
                  >
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand-soft-foreground">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <div className="flex min-w-0 flex-col gap-1">
                      <span className="text-sm font-semibold leading-snug text-surface-contrast-foreground">
                        {step.title}
                      </span>
                      <p className="text-xs leading-relaxed text-surface-contrast-muted sm:text-sm">
                        {step.body}
                        {step.token ? (
                          <code className="rounded-sm bg-brand-soft px-1.5 py-0.5 font-mono text-xs font-medium text-brand-soft-foreground">
                            {step.token}
                          </code>
                        ) : null}
                        {step.bodyEnd ?? null}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </aside>

          <section className="order-1 lg:order-2 lg:col-span-7">
            <Card className="rounded-2xl [--card-spacing:--spacing(6)] sm:[--card-spacing:--spacing(8)]">
              <CardHeader className="gap-2">
                <CardTitle className="text-2xl font-bold leading-[1.2] tracking-[-0.025em] sm:text-3xl">
                  <h1>Create a workspace</h1>
                </CardTitle>
                <CardDescription className="max-w-[52ch] text-sm leading-relaxed sm:text-base">
                  No password or email needed. Enter a workspace name and your
                  name to begin as ADMIN.
                </CardDescription>
              </CardHeader>

              <CardContent>
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="flex flex-col gap-6"
                >
                  <FieldGroup className="gap-5">
                    <Field>
                      <FieldLabel htmlFor="workspace-name">
                        Workspace name
                      </FieldLabel>
                      <Input
                        id="workspace-name"
                        name="workspace"
                        type="text"
                        autoComplete="organization"
                        value={workspace}
                        onChange={(event) => setWorkspace(event.target.value)}
                        placeholder="Syarikat Contoh Sdn Bhd"
                        className="h-11 px-3.5 text-base sm:text-sm"
                      />
                      <FieldDescription>
                        Use any synthetic company or team name.
                      </FieldDescription>
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="your-name">Your name</FieldLabel>
                      <Input
                        id="your-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="Nurul Aini"
                        className="h-11 px-3.5 text-base sm:text-sm"
                      />
                      <FieldDescription>
                        Shown in the account switcher and audit log.
                      </FieldDescription>
                    </Field>
                  </FieldGroup>

                  <Button
                    type="submit"
                    size="lg"
                    className="h-11 w-full rounded-full text-sm font-semibold"
                  >
                    Create workspace
                    <ArrowRight data-icon="inline-end" aria-hidden="true" />
                  </Button>
                </form>
              </CardContent>

              <CardFooter className="justify-between gap-3 text-sm text-muted-foreground">
                <span>Want to inspect the pre-filled workspace instead?</span>
                <Link
                  href="/login"
                  className="shrink-0 font-semibold text-brand underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  Log in
                </Link>
              </CardFooter>
            </Card>
          </section>
        </div>
      </main>
    </div>
  );
}
