"use client";
import { useMemo, useState } from "react";
import { ScrollText } from "lucide-react";
import { LiveDataBanner } from "@/components/logistics/common/LiveDataBanner";
import { useStore, type AuditLog } from "@/lib/logistics/store";
import { dt } from "@/lib/logistics/format";

// The platform's audit trail — `GET /logistics/audit-logs/`, admin only. Every
// state change with its actor and before/after snapshot. Read-only by design:
// the trail is written by the platform, never the browser.

const ACTION_TONE: Record<string, string> = {
  approved: "text-success",
  published: "text-teal",
  created: "text-primary",
  rejected: "text-red",
  deleted: "text-red",
};

export default function AdminAuditLogs() {
  const { auditLogs } = useStore();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      auditLogs.filter(a =>
        !q
          ? true
          : [a.actor, a.action, a.target]
              .join(" ")
              .toLowerCase()
              .includes(q.toLowerCase())
      ),
    [auditLogs, q]
  );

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
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search actor, action, target…"
          className="h-10 w-64 rounded-xl border border-border bg-card px-3 text-sm"
        />
      </div>

      <LiveDataBanner domain="audit" />

      <div className="space-y-2">
        {filtered.map(a => (
          <AuditRow
            key={a.id}
            log={a}
            open={open === a.id}
            onToggle={() => setOpen(open === a.id ? null : a.id)}
          />
        ))}
        {filtered.length === 0 && (
          <div className="rounded-2xl border border-border bg-card p-12 text-center text-sm text-muted-foreground shadow-card">
            <ScrollText className="mx-auto mb-2 h-6 w-6 opacity-40" />
            No audit entries match this view.
          </div>
        )}
      </div>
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
  const hasDetail = log.before !== undefined || log.after !== undefined;
  return (
    <div className="rounded-xl border border-border bg-card shadow-card">
      <button
        onClick={onToggle}
        disabled={!hasDetail}
        className="flex w-full flex-wrap items-center justify-between gap-2 p-4 text-left disabled:cursor-default"
      >
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`text-xs font-bold uppercase tracking-wide ${
              ACTION_TONE[log.action] ?? "text-foreground"
            }`}
          >
            {log.action}
          </span>
          <span className="text-sm text-foreground">{log.actor}</span>
          {log.target && (
            <span className="font-mono text-xs text-muted-foreground">
              {log.target}
            </span>
          )}
        </div>
        <span className="text-xs text-muted-foreground">
          {dt(log.createdAt)}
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
        {value === undefined ? "—" : JSON.stringify(value, null, 2)}
      </pre>
    </div>
  );
}
