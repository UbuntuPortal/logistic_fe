"use client";
// Small presentational pieces shared by the wallet sections. They exist so the
// panels stay focused on data and every section fails the same honest way.

import { AlertCircle, Loader2, RefreshCw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function SectionLoading({ label = "Loading" }: { label?: string }) {
  return (
    <div
      className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-6 text-sm text-gray-500"
      role="status"
    >
      <Loader2 className="h-4 w-4 animate-spin" />
      {label}…
    </div>
  );
}

export function SectionError({
  message,
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <Card>
      <CardContent className="flex flex-wrap items-center justify-between gap-3 pt-6">
        <div className="flex items-start gap-2">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p className="text-sm text-gray-600">
            {message ?? "We couldn't load this from the wallet service."}
          </p>
        </div>
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Retry
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <Card>
      <CardContent className="space-y-3 pt-6">
        <p className="font-medium text-gray-900">{title}</p>
        <p className="text-sm text-gray-600">{description}</p>
        {action}
      </CardContent>
    </Card>
  );
}

const STATUS_STYLES: Record<string, string> = {
  ACTIVE: "bg-green-100 text-green-700 hover:bg-green-100",
  SUCCESS: "bg-green-100 text-green-700 hover:bg-green-100",
  COMPLETED: "bg-green-100 text-green-700 hover:bg-green-100",
  APPROVED: "bg-green-100 text-green-700 hover:bg-green-100",
  PENDING: "bg-amber-100 text-amber-700 hover:bg-amber-100",
  PROCESSING: "bg-amber-100 text-amber-700 hover:bg-amber-100",
  FAILED: "bg-red-100 text-red-700 hover:bg-red-100",
  REJECTED: "bg-red-100 text-red-700 hover:bg-red-100",
};

export function StatusBadge({ status }: { status: string | null | undefined }) {
  const value = (status ?? "UNKNOWN").toUpperCase();
  return (
    <Badge
      className={cn(
        "border-transparent font-medium",
        STATUS_STYLES[value] ?? "bg-slate-100 text-gray-700 hover:bg-slate-100"
      )}
    >
      {value.charAt(0) + value.slice(1).toLowerCase()}
    </Badge>
  );
}

export function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
}) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
        {label}
      </p>
      <p className="mt-1 text-lg font-semibold text-gray-900">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-gray-500">{hint}</p>}
    </div>
  );
}
