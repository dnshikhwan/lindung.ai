"use client";

import { UserPlus, Users } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Guard } from "@/components/app/guard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useStore } from "@/lib/app/store";
import type { Role } from "@/lib/app/types";

const ROLES: Role[] = ["ANALYST", "OFFICER", "AUDITOR", "ADMIN"];

const ROLE_ITEMS = ROLES.map((role) => ({
  value: role,
  label: role,
}));

const ROLE_NOTES: Record<Role, string> = {
  ANALYST: "Documents and masked chat",
  OFFICER: "Masked chat plus logged reveal",
  AUDITOR: "Audit log only",
  ADMIN: "Documents, chat, audit log, and users",
};

function formatDate(iso: string): string {
  return iso.slice(0, 10);
}

function UsersContent() {
  const { state, dispatch, me } = useStore();
  const [name, setName] = useState("");
  const [role, setRole] = useState<Role>("ANALYST");

  if (!me) {
    return null;
  }

  function handleAddUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    dispatch({ type: "addUser", name: trimmed, role });
    setName("");
  }

  const accountCount = state.accounts.length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl font-bold leading-[1.2] tracking-[-0.025em] text-foreground sm:text-3xl">
            Users
          </h1>
          <p className="max-w-[60ch] text-sm leading-relaxed text-muted-foreground">
            Add sample workspace accounts and adjust their roles. Every addition
            and role change is recorded in the audit log.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-muted-foreground">
          <Users className="size-4 shrink-0 text-brand" aria-hidden="true" />
          <span className="font-mono font-medium tabular-nums text-foreground">
            {accountCount}
          </span>
          <span>{accountCount === 1 ? "account" : "accounts"}</span>
        </div>
      </div>

      <Card className="[--card-spacing:--spacing(4)] sm:[--card-spacing:--spacing(6)]">
        <CardHeader className="gap-1.5">
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <UserPlus className="size-4 text-brand" aria-hidden="true" />
            Add user
          </CardTitle>
          <CardDescription>
            Create a sample account for this browser session. No email or
            password is required.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleAddUser}
            noValidate
            className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_11rem_auto] sm:items-end"
          >
            <Field>
              <FieldLabel htmlFor="new-user-name">Name</FieldLabel>
              <Input
                id="new-user-name"
                name="name"
                type="text"
                autoComplete="off"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Aina Sofea"
                className="h-10 px-3"
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="new-user-role">Role</FieldLabel>
              <Select
                items={ROLE_ITEMS}
                value={role}
                onValueChange={(value) => {
                  if (value) {
                    setRole(value as Role);
                  }
                }}
              >
                <SelectTrigger
                  id="new-user-role"
                  aria-label="Role"
                  className="h-10 w-full bg-background"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="start">
                  <SelectGroup>
                    {ROLE_ITEMS.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>

            <Button type="submit" className="h-10 px-5 sm:w-auto">
              <UserPlus data-icon="inline-start" aria-hidden="true" />
              Add user
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="[--card-spacing:--spacing(4)] sm:[--card-spacing:--spacing(6)]">
        <CardHeader className="gap-1.5">
          <CardTitle className="text-base font-semibold">
            Workspace accounts
          </CardTitle>
          <CardDescription>
            Change any teammate&apos;s role below. Your own role is locked while
            you are signed in.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground sm:px-6">
                  Name
                </TableHead>
                <TableHead className="px-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground sm:px-4">
                  Role
                </TableHead>
                <TableHead className="px-3 text-right text-xs font-semibold uppercase tracking-wide text-muted-foreground sm:px-6">
                  Added
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {state.accounts.map((account) => {
                const isMe = account.id === me.id;
                const lockHintId = `own-role-lock-${account.id}`;

                return (
                  <TableRow key={account.id}>
                    <TableCell className="px-3 py-3 whitespace-normal break-words sm:px-6">
                      <div className="flex flex-col gap-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-foreground">
                            {account.name}
                          </span>
                          {isMe ? (
                            <Badge variant="secondary">You</Badge>
                          ) : null}
                        </div>
                        <span className="hidden text-xs text-muted-foreground sm:inline">
                          {ROLE_NOTES[account.role]}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell className="px-2 py-3 sm:px-4">
                      <div className="flex flex-col gap-1">
                        <Select
                          items={ROLE_ITEMS}
                          value={account.role}
                          disabled={isMe}
                          onValueChange={(value) => {
                            if (value && !isMe) {
                              dispatch({
                                type: "setRole",
                                accountId: account.id,
                                role: value as Role,
                              });
                            }
                          }}
                        >
                          <SelectTrigger
                            aria-label={`Role for ${account.name}`}
                            aria-describedby={isMe ? lockHintId : undefined}
                            size="sm"
                            className="w-[7rem] bg-background sm:w-[8.5rem]"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent align="start">
                            <SelectGroup>
                              {ROLE_ITEMS.map((item) => (
                                <SelectItem key={item.value} value={item.value}>
                                  {item.label}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                        {isMe ? (
                          <span
                            id={lockHintId}
                            className="text-xs text-muted-foreground"
                          >
                            Current account
                          </span>
                        ) : null}
                      </div>
                    </TableCell>

                    <TableCell className="px-3 py-3 text-right font-mono text-xs tabular-nums text-muted-foreground sm:px-6">
                      <time dateTime={account.addedAt}>
                        {formatDate(account.addedAt)}
                      </time>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export function UsersScreen() {
  return (
    <Guard permission="users">
      <UsersContent />
    </Guard>
  );
}
