"use client";

import { FilePlus2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { can } from "@/lib/app/permissions";
import { SAMPLES } from "@/lib/app/samples";
import { useStore } from "@/lib/app/store";
import { cn } from "@/lib/utils";

const SAMPLE_ITEMS = SAMPLES.map((sample) => ({
  value: sample.id,
  label: sample.name,
}));

export function AddSample({ className }: { className?: string }) {
  const { dispatch, me } = useStore();
  const [sampleId, setSampleId] = useState(SAMPLES[0].id);

  if (!me || !can(me.role, "upload")) {
    return null;
  }

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center",
        className,
      )}
    >
      <Select
        items={SAMPLE_ITEMS}
        value={sampleId}
        onValueChange={(value) => {
          if (value) {
            setSampleId(value);
          }
        }}
      >
        <SelectTrigger
          aria-label="Choose a sample document"
          className="w-full min-w-0 bg-surface sm:w-64"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="end">
          <SelectGroup>
            {SAMPLE_ITEMS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <Button
        type="button"
        onClick={() => dispatch({ type: "addSample", sampleId })}
        className="w-full sm:w-auto"
      >
        <FilePlus2 data-icon="inline-start" aria-hidden="true" />
        Add sample document
      </Button>
    </div>
  );
}
