"use client";
import { useEffect, useState } from "react";
import { ScrollText } from "lucide-react";
import { dtTime } from "@/lib/logistics/format";
import { describeAdminError } from "@/lib/logistics/admin/queries";
import { useAuditLogs, type AuditLog } from "@/lib/logistics/admin/records";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/logistics/carrier/CarrierStates";

// The platform's audit trail: `GET /logistics/audit-logs/`, admin only. Every
// state change with its actor and before/after snapshot, as the server
// recorded it. Read-only by design. Search is sent to the server; nothing is
// filtered here, and no sample entries stand in when the call fails.

const ACTION_TONE: Record<string, string> = {
  approved: "text-success",
  published: "text-teal",
  created: "text-primary",
  rejected: "text-red",
  deleted: "text-red",
  cancelled: "text-red",
};

const SEARCH_DEBOUNCE_MS = 300;

export default function AdminAuditLogs() {
  const [typed, setTyped] = useState("");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setQ(typed.trim()), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [typed]);

  const logs = useAuditLogs({ q });
  const page = logs.data;

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Admin / Audit Logs
          </div>
          <h1 className="mt-1 text-2xl font-black text-foreground">
            Audit Trail
          </h1>
          <p className="text-sm text-muted-foreground">
            Every platform state change, with actor and before/after.
          </p>
        </div>
        <input
          value={typed}
          onChange={e => setTyped(e.target.value)}
          placeholder="Search actor, action, target…"
          aria-label="Search the audit trail"
          className="h-10 w-64 max-w-full rounded-xl border border-border bg-card px-3 text-sm"
        />
      </div>

      {logs.isLoading ? (
        <Panel>
          <LoadingState label="Loading the audit trail…" />
        </Panel>
      ) : logs.isError ? (
        <Panel>
          <ErrorState
            error={logs.error}
            onRetry={() => logs.refetch()}
            retrying={logs.isFetching}
            describe={describeAdminError}
          />
        </Panel>
      ) : !page || page.rows.length === 0 ? (
        <Panel>
          <EmptyState>
            <ScrollText className="mx-auto mb-2 h-6 w-6 opacity-40" />
            {q
              ? "No audit entries match this search."
              : "No audit entries yet."}
          </EmptyState>
        </Panel>
      ) : (
        <div
          className={`space-y-2 transition-opacity ${
            logs.isPlaceholderData ? "opacity-60" : ""
          }`}
          aria-busy={logs.isFetching}
        >
          {page.partial && (
            <p className="text-xs text-muted-foreground">
              Showing the {page.rows.length} most recent entries
              {page.total !== null ? ` of ${page.total}` : ""}. Narrow the
              search to find older ones.
            </p>
          )}
          {page.rows.map(a => (
            <AuditRow
              key={a.id}
              log={a}
              open={open === a.id}
              onToggle={() => setOpen(open === a.id ? null : a.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card shadow-card">
      {children}
    </div>
  );
}

function AuditRow({
  log,
  open,
  onToggle,
}: {
  log: AuditLog;
  open: boolean;
  onToggle: () => void;
}) {
  const hasDetail =
    (log.before !== undefined && log.before !== null) ||
    (log.after !== undefined && log.after !== null);
  return (
    <div className="rounded-xl border border-border bg-card shadow-card">
      <button
        onClick={onToggle}
        disabled={!hasDetail}
        aria-expanded={hasDetail ? open : undefined}
        className="flex w-full flex-wrap items-center justify-between gap-2 p-4 text-left disabled:cursor-default"
      >
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`text-xs font-bold uppercase tracking-wide ${
              ACTION_TONE[String(log.action).toLowerCase()] ?? "text-foreground"
            }`}
          >
            {log.action}
          </span>
          <span className="text-sm text-foreground">{log.actor || "—"}</span>
          {log.target && (
            <span className="font-mono text-xs text-muted-foreground">
              {log.target}
            </span>
          )}
        </div>
        <span className="text-xs text-muted-foreground">
          {log.created_at ? dtTime(log.created_at) : "—"}
        </span>
      </button>
      {open && hasDetail && (
        <div className="grid gap-2 border-t border-border p-4 text-xs sm:grid-cols-2">
          <JsonBlock label="Before" value={log.before} />
          <JsonBlock label="After" value={log.after} />
        </div>
      )}
    </div>
  );
}

function JsonBlock({ label, value }: { label: string; value: unknown }) {
  return (
    <div>
      <div className="mb-1 font-bold uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <pre className="overflow-x-auto rounded-lg bg-surface p-2 font-mono text-[11px] text-foreground">
        {value === undefined || value === null
          ? "—"
          : JSON.stringify(value, null, 2)}
      </pre>
    </div>
  );
}
