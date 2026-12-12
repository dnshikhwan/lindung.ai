"use client";

import { Eye, EyeOff, Lock } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { can } from "@/lib/app/permissions";
import { useStore } from "@/lib/app/store";

type RevealFormProps = {
  questionId: string;
  revealedReason: string | null;
  onReveal: (reason: string) => void;
  onHide: () => void;
};

export function RevealForm({
  questionId,
  revealedReason,
  onReveal,
  onHide,
}: RevealFormProps) {
  const { me } = useStore();
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!me) {
    return null;
  }

  if (!can(me.role, "reveal")) {
    return (
      <div className="flex items-start gap-3 rounded-xl border border-border bg-surface/60 p-4">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground">
          <Lock className="size-4" aria-hidden="true" />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-sm font-medium text-foreground">
            Only an officer can reveal values
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Personal values remain masked for {me.role} accounts. Switch to an
            OFFICER account in the header to reveal raw values with a logged
            reason.
          </p>
        </div>
      </div>
    );
  }

  if (revealedReason) {
    return (
      <div className="flex flex-col gap-3 rounded-xl border border-exposed-border bg-exposed-soft p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="border-exposed-border bg-background/80 text-exposed-foreground"
            >
              Raw
            </Badge>
            <span className="text-sm font-semibold text-exposed-foreground">
              Raw personal values revealed
            </span>
          </div>
          <p className="text-xs leading-relaxed break-words text-exposed-foreground/90">
            Logged reason: {revealedReason}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onHide}
          className="w-full shrink-0 border-exposed-border bg-background text-foreground hover:bg-surface sm:w-auto"
        >
          <EyeOff data-icon="inline-start" aria-hidden="true" />
          Hide raw values
        </Button>
      </div>
    );
  }

  const inputId = `reveal-reason-${questionId}`;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = reason.trim();
    if (!trimmed) {
      setError("Enter a reason");
      return;
    }
    setError(null);
    onReveal(trimmed);
    setReason("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-4 rounded-xl border border-border bg-surface/60 p-4"
    >
      <Field data-invalid={error ? true : undefined}>
        <FieldLabel htmlFor={inputId}>Reason for reveal</FieldLabel>
        <FieldDescription>
          Enter why you need the raw values. Your reason is recorded in the
          workspace audit log and never persisted with raw values.
        </FieldDescription>
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <Input
            id={inputId}
            name="reason"
            type="text"
            autoComplete="off"
            value={reason}
            onChange={(event) => {
              setReason(event.target.value);
              if (error) setError(null);
            }}
            aria-invalid={error ? true : undefined}
            placeholder="e.g. Customer dispute callback"
            className="h-10 flex-1 bg-background px-3"
          />
          <Button type="submit" className="h-10 shrink-0 px-4 sm:w-auto">
            <Eye data-icon="inline-start" aria-hidden="true" />
            Reveal raw values
          </Button>
        </div>
        {error ? <FieldError>{error}</FieldError> : null}
      </Field>
    </form>
  );
}
