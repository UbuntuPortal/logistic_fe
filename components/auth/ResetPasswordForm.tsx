"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AuthRequestError,
  confirmPasswordReset,
  RESET_CONFIRM_FIELDS,
} from "@/lib/auth/passwordReset";

const MIN_LENGTH = 8;

type Errors = { password?: string; confirm?: string; form?: string };

/**
 * Second half of password recovery: the user arrives from the reset email
 * with `uid` and `token` in the link and chooses a new password, which is sent
 * to `POST /auth/password-reset/confirm/` on the Auth service. Success is shown
 * only after the service accepts it.
 */
export function ResetPasswordForm({
  uid,
  token,
}: {
  uid: string | null;
  token: string | null;
}) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  if (!uid || !token) {
    return (
      <div role="alert" className="space-y-3 text-center text-sm">
        <p className="text-destructive">
          This reset link is incomplete or has been altered.
        </p>
        <Link href="/forgot-password" className="font-semibold text-primary">
          Request a new reset link
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div role="status" className="space-y-3 text-center text-sm">
        <p className="text-foreground">
          Your password has been reset. You can now sign in with it.
        </p>
        <Button className="w-full bg-primary" asChild>
          <Link href="/login">Go to sign in</Link>
        </Button>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (password.length < MIN_LENGTH)
      next.password = `Use at least ${MIN_LENGTH} characters.`;
    if (confirm !== password) next.confirm = "The passwords don't match.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      await confirmPasswordReset({ uid, token, password, confirm });
      setDone(true);
    } catch (err) {
      if (err instanceof AuthRequestError) {
        const f = err.fields;
        const fieldMsg = {
          password: f[RESET_CONFIRM_FIELDS.password] ?? f.password,
          confirm: f[RESET_CONFIRM_FIELDS.confirm],
        };
        const tokenProblem =
          f[RESET_CONFIRM_FIELDS.token] ?? f[RESET_CONFIRM_FIELDS.uid];
        setErrors({
          ...fieldMsg,
          form: tokenProblem
            ? `${tokenProblem} Request a new reset link.`
            : fieldMsg.password || fieldMsg.confirm
              ? undefined
              : err.message,
        });
      } else {
        setErrors({ form: "Could not reset your password. Please try again." });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <label className="block space-y-1 text-sm">
        <span className="font-medium">New password</span>
        <Input
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          aria-invalid={!!errors.password}
        />
        {errors.password && (
          <span role="alert" className="block text-xs text-destructive">
            {errors.password}
          </span>
        )}
      </label>
      <label className="block space-y-1 text-sm">
        <span className="font-medium">Confirm new password</span>
        <Input
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={e => setConfirm(e.target.value)}
          aria-invalid={!!errors.confirm}
        />
        {errors.confirm && (
          <span role="alert" className="block text-xs text-destructive">
            {errors.confirm}
          </span>
        )}
      </label>
      {errors.form && (
        <p
          role="alert"
          className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive"
        >
          {errors.form}
        </p>
      )}
      <Button type="submit" className="w-full bg-primary" disabled={saving}>
        {saving ? "Resetting…" : "Reset password"}
      </Button>
    </form>
  );
}

export default ResetPasswordForm;
