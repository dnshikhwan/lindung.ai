"use client";

import {
  ArrowUpRight,
  FileQuestion,
  FileText,
  Loader2,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { can } from "@/lib/app/permissions";
import { QUESTIONS, SAMPLES } from "@/lib/app/samples";
import { useStore } from "@/lib/app/store";
import type { Doc, Question } from "@/lib/app/types";
import { cn } from "@/lib/utils";
import { MaskedText } from "./masked-text";
import { RevealForm } from "./reveal-form";

const ANSWER_DELAY_MS = 450;

function sampleIdForDoc(doc: Doc | undefined): string | null {
  if (!doc) return null;
  if (doc.sampleId) return doc.sampleId;
  return SAMPLES.find((sample) => sample.name === doc.name)?.id ?? null;
}

function findSourceDoc(
  question: Question,
  docs: Doc[],
  focusedDoc: Doc | undefined,
): Doc | null {
  if (!question.sourceSampleId) return null;

  if (focusedDoc && sampleIdForDoc(focusedDoc) === question.sourceSampleId) {
    return focusedDoc;
  }

  return (
    docs.find((doc) => sampleIdForDoc(doc) === question.sourceSampleId) ?? null
  );
}

export function Chat() {
  const searchParams = useSearchParams();
  const docId = searchParams.get("doc");
  const { state, ready, dispatch, me } = useStore();

  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
  const [answering, setAnswering] = useState(false);
  const [revealedByAccount, setRevealedByAccount] = useState<
    Record<string, Record<string, string>>
  >({});

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const focusedDoc = useMemo(
    () => (docId ? state.docs.find((doc) => doc.id === docId) : undefined),
    [docId, state.docs],
  );

  const focusedSampleId = useMemo(
    () => sampleIdForDoc(focusedDoc),
    [focusedDoc],
  );

  const orderedQuestions = useMemo(() => {
    if (!focusedSampleId) return QUESTIONS;
    const matching = QUESTIONS.filter(
      (q) => q.sourceSampleId === focusedSampleId,
    );
    const others = QUESTIONS.filter(
      (q) => q.sourceSampleId !== focusedSampleId,
    );
    return [...matching, ...others];
  }, [focusedSampleId]);

  if (!ready || !me) {
    return null;
  }

  const activeQuestion = activeQuestionId
    ? QUESTIONS.find((q) => q.id === activeQuestionId) ?? null
    : null;

  const hasTokens = activeQuestion
    ? activeQuestion.answer.some((segment) => "token" in segment)
    : false;

  const sourceDoc = activeQuestion
    ? findSourceDoc(activeQuestion, state.docs, focusedDoc)
    : null;

  const revealedReason =
    activeQuestion && can(me.role, "reveal")
      ? (revealedByAccount[me.id]?.[activeQuestion.id] ?? null)
      : null;

  const isRevealed = Boolean(revealedReason);

  function handleAsk(question: Question) {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    setActiveQuestionId(question.id);
    setAnswering(true);
    dispatch({ type: "ask", questionId: question.id });

    timerRef.current = window.setTimeout(() => {
      setAnswering(false);
      timerRef.current = null;
    }, ANSWER_DELAY_MS);
  }

  function handleReveal(reason: string) {
    if (!me || !activeQuestion || !can(me.role, "reveal")) return;
    dispatch({ type: "reveal", questionId: activeQuestion.id, reason });
    setRevealedByAccount((prev) => ({
      ...prev,
      [me.id]: {
        ...(prev[me.id] ?? {}),
        [activeQuestion.id]: reason,
      },
    }));
  }

  function handleHide() {
    if (!me || !activeQuestion) return;
    setRevealedByAccount((prev) => {
      const accountMap = prev[me.id];
      if (!accountMap || !(activeQuestion.id in accountMap)) return prev;
      const nextAccountMap = { ...accountMap };
      delete nextAccountMap[activeQuestion.id];
      return {
        ...prev,
        [me.id]: nextAccountMap,
      };
    });
  }

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl font-bold leading-[1.2] tracking-[-0.025em] text-foreground sm:text-3xl">
            Chat
          </h1>
          <p className="max-w-[60ch] text-sm leading-relaxed text-muted-foreground">
            Choose a suggested question to query masked documents. Personal
            values stay replaced with tokens unless an officer logs a reason to
            reveal them.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-muted-foreground">
          <ShieldCheck
            className="size-4 shrink-0 text-brand"
            aria-hidden="true"
          />
          <span className="font-medium text-foreground">Masked by default</span>
        </div>
      </div>

      {focusedDoc ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-border/60 bg-brand-soft/40 px-4 py-2.5 text-sm">
          <div className="flex min-w-0 items-center gap-2 text-foreground">
            <FileText
              className="size-4 shrink-0 text-brand"
              aria-hidden="true"
            />
            <span className="truncate">
              Showing questions for{" "}
              <strong className="font-semibold">{focusedDoc.name}</strong> first
            </span>
          </div>
          <Link
            href={`/app/document?id=${encodeURIComponent(focusedDoc.id)}`}
            className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-brand-soft-foreground underline-offset-4 hover:underline"
          >
            View document
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      ) : null}

      <div
        className={cn(
          "grid min-w-0 grid-cols-1 gap-6",
          activeQuestion
            ? "lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start"
            : "max-w-3xl",
        )}
      >
        <Card className="min-w-0">
          <CardHeader className="border-b border-border">
            <div className="flex flex-col gap-1">
              <CardTitle className="flex items-center gap-2 text-base font-semibold">
                <MessageSquare
                  className="size-4 shrink-0 text-brand"
                  aria-hidden="true"
                />
                <span>Suggested questions</span>
              </CardTitle>
              <CardDescription>
                Select a prepared question to run against the sample index.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-2">
              {orderedQuestions.map((question) => {
                const isActive = activeQuestion?.id === question.id;
                const isFocused =
                  Boolean(focusedSampleId) &&
                  question.sourceSampleId === focusedSampleId;

                return (
                  <li key={question.id}>
                    <button
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleAsk(question)}
                      className={cn(
                        "flex w-full cursor-pointer flex-col gap-2 rounded-xl border px-3.5 py-3 text-left text-sm leading-snug transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                        isActive
                          ? "border-brand-border bg-brand-soft/60 font-medium text-foreground"
                          : "border-border bg-background text-foreground hover:border-brand-border/60 hover:bg-surface/70",
                      )}
                    >
                      <span className="break-words">{question.text}</span>
                      {isFocused ? (
                        <Badge
                          variant="outline"
                          className="w-fit border-brand-border bg-brand-soft text-brand-soft-foreground"
                        >
                          Selected document
                        </Badge>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>

        {activeQuestion ? (
          <Card className="min-w-0">
            <CardHeader className="border-b border-border">
              <div className="flex min-w-0 flex-col gap-1">
                <CardTitle className="text-base leading-snug font-semibold break-words">
                  {activeQuestion.text}
                </CardTitle>
                <CardDescription>
                  {answering
                    ? "Searching indexed masked segments."
                    : isRevealed
                      ? "Showing raw personal values for this session."
                      : hasTokens
                        ? "Personal values are replaced with tokens."
                        : "Checked all indexed documents in this workspace."}
                </CardDescription>
              </div>
              {!answering && hasTokens ? (
                <CardAction>
                  {isRevealed ? (
                    <Badge
                      variant="outline"
                      className="border-exposed-border bg-exposed-soft text-exposed-foreground"
                    >
                      Raw
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className="border-brand-border bg-brand-soft text-brand-soft-foreground"
                    >
                      Masked
                    </Badge>
                  )}
                </CardAction>
              ) : null}
            </CardHeader>

            <CardContent className="flex flex-col gap-5">
              {answering ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex min-h-32 items-center gap-3 rounded-xl border border-border bg-surface/60 px-4 py-6 text-sm text-muted-foreground"
                >
                  <Loader2
                    className="size-4 shrink-0 animate-spin text-brand motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                  <span>Answering…</span>
                </div>
              ) : (
                <>
                  {hasTokens ? (
                    <div className="rounded-xl border border-border bg-surface/60 p-4 sm:p-5">
                      <MaskedText
                        segments={activeQuestion.answer}
                        revealed={isRevealed}
                      />
                    </div>
                  ) : (
                    <div className="flex items-start gap-3 rounded-xl border border-border bg-surface/60 p-4 sm:p-5">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground">
                        <FileQuestion className="size-4" aria-hidden="true" />
                      </div>
                      <div className="flex min-w-0 flex-col gap-1">
                        <p className="text-sm font-semibold text-foreground">
                          No matching document
                        </p>
                        <MaskedText
                          segments={activeQuestion.answer}
                          revealed={false}
                          className="text-muted-foreground"
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                      Source
                    </span>
                    {sourceDoc ? (
                      <Link
                        href={`/app/document?id=${encodeURIComponent(sourceDoc.id)}`}
                        className="inline-flex max-w-full items-center gap-1.5 rounded-md font-medium text-brand-soft-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        <FileText
                          className="size-4 shrink-0 text-brand"
                          aria-hidden="true"
                        />
                        <span className="min-w-0 break-words">
                          {sourceDoc.name}
                        </span>
                        <ArrowUpRight
                          className="size-3.5 shrink-0"
                          aria-hidden="true"
                        />
                      </Link>
                    ) : (
                      <span className="text-sm text-muted-foreground">
                        {hasTokens ? "No matching document" : "None"}
                      </span>
                    )}
                  </div>

                  {hasTokens ? (
                    <>
                      <Separator />
                      <RevealForm
                        key={activeQuestion.id}
                        questionId={activeQuestion.id}
                        revealedReason={revealedReason}
                        onReveal={handleReveal}
                        onHide={handleHide}
                      />
                    </>
                  ) : null}
                </>
              )}
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
