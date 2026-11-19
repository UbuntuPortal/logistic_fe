"use client";
import type { ReactNode } from "react";
import {
  AlertTriangle,
  Construction,
  Loader2,
  Lock,
  RefreshCw,
} from "lucide-react";
import { isForbidden } from "@/lib/logistics/api/client";
import { describeError } from "@/lib/logistics/carrier/queries";

// Distinct loading / error / access-denied / empty states for carrier screens
// (FE-02, FE-03). An error is never rendered as "no data".

export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 px-5 py-12 text-sm text-muted-foreground"
    >
      <Loader2 className="h-4 w-4 animate-spin" /> {label}
    </div>
  );
}

export function ErrorState({
  error,
  onRetry,
  retrying,
  describe = describeError,
}: {
  error: unknown;
  onRetry?: () => void;
  retrying?: boolean;
  /** Message for the error; admin screens pass their own wording. */
  describe?: (err: unknown) => string;
}) {
  const forbidden = isForbidden(error);
  const Icon = forbidden ? Lock : AlertTriangle;
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 px-5 py-10 text-center"
    >
      <div
        className={`grid h-10 w-10 place-items-center rounded-xl ${
          forbidden
            ? "bg-warning/15 text-warning-foreground"
            : "bg-destructive/10 text-destructive"
        }`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div className="max-w-md text-sm text-foreground">
        {forbidden ? <strong>Access denied. </strong> : null}
        {describe(error)}
      </div>
      {onRetry && !forbidden && (
        <button
          onClick={onRetry}
          disabled={retrying}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-bold hover:bg-muted disabled:opacity-60"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${retrying ? "animate-spin" : ""}`}
          />
          {retrying ? "Retrying…" : "Retry"}
        </button>
      )}
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="px-5 py-12 text-center text-sm text-muted-foreground">
      {children}
    </div>
  );
}

/**
 * Shown for carrier screens with no carrier-facing backend (FE-10): schedules,
 * vessels and API integration. Nothing simulated sits behind it.
 */
export function ComingSoon({
  area = "Carrier",
  section,
  title,
  children,
}: {
  /** Breadcrumb prefix: "Carrier" or "Admin". */
  area?: string;
  section: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-6 lg:px-8">
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {area} / {section}
        </div>
        <h1 className="mt-1 text-2xl font-black text-foreground">{title}</h1>
      </div>
      <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-card">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
          <Construction className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-lg font-black text-foreground">Coming soon</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          {children}
        </p>
      </div>
    </div>
  );
}
