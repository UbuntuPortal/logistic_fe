"use client";
import Link from "next/link";
import {
  BookOpen,
  DollarSign,
  Building2,
  ClipboardCheck,
  Bell,
} from "lucide-react";
import { usd } from "@/lib/logistics/format";
import { StatusBadge } from "@/components/logistics/common/StatusBadge";
import {
  describeAdminError,
  useAdminMetrics,
  useAdminRates,
  useAdminSession,
} from "@/lib/logistics/admin/queries";
import {
  safeNotificationHref,
  useNotificationFeed,
} from "@/lib/logistics/notifications";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/logistics/carrier/CarrierStates";

// Admin overview (ADM-01). Every figure is the server's, from
// `GET /logistics/admin/metrics`: nothing is summed from a local booking list.
// Revenue is Ubuntu's earned markup on paid bookings as the server reports it,
// not gross booking value. Recent activity is the admin's notification feed
// (ADM-02); the markup queue is the server's approved-but-unmarked rates.

/** A decimal string from the API as money; "—" if it is not a number. */
export const money = (v: string | number | null | undefined) => {
  const n = typeof v === "number" ? v : Number(v);
  return v === null || v === undefined || v === "" || !Number.isFinite(n)
    ? "—"
    : usd(n);
};

export default function AdminOverview() {
  const { isAdmin } = useAdminSession();
  const metrics = useAdminMetrics();
  const feed = useNotificationFeed(isAdmin, { poll: false });
  const approved = useAdminRates({ status: "approved" });

  const m = metrics.data;
  const awaitingMarkup = (approved.data ?? []).filter(
    r => !r.markup_applied && !r.published
  );
  const recent = (feed.data?.results ?? []).slice(0, 8);

  const figure = (v: unknown, fmt: (x: never) => string = String) =>
    metrics.isLoading
      ? "…"
      : metrics.isError || v === undefined || v === null
        ? "—"
        : fmt(v as never);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 lg:px-8">
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          UbuntuLogistics
        </div>
        <h1 className="mt-1 text-2xl font-black text-foreground">
          Admin Overview
        </h1>
      </div>

      {metrics.isError && (
        <ErrorState
          describe={describeAdminError}
          error={metrics.error}
          onRetry={() => metrics.refetch()}
          retrying={metrics.isFetching}
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi
          icon={BookOpen}
          label="Total Bookings"
          value={figure(m?.total_bookings)}
          tone="primary"
          href="/admin/bookings"
        />
        <Kpi
          icon={DollarSign}
          label="Revenue This Month"
          hint="Ubuntu markup earned on paid bookings"
          value={figure(m?.revenue_month, money)}
          tone="success"
        />
        <Kpi
          icon={Building2}
          label="Active Carriers"
          value={figure(m?.active_carriers)}
          tone="teal"
          href="/admin/carriers"
        />
        <Kpi
          icon={ClipboardCheck}
          label="Pending Review"
          value={figure(m?.pending_review)}
          tone="amber"
          action={
            !metrics.isLoading && Number(m?.pending_review) > 0
              ? "Action required"
              : undefined
          }
          href="/admin/rates"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-card lg:col-span-2">
          <div className="flex items-center justify-between">
            <div className="font-bold text-foreground">Recent activity</div>
            <Link
              href="/admin/notifications"
              className="text-xs font-bold text-primary hover:underline"
            >
              Open notifications →
            </Link>
          </div>
          <div className="mt-3 divide-y divide-border">
            {feed.isLoading ? (
              <LoadingState label="Loading activity…" />
            ) : feed.isError ? (
              <ErrorState
                describe={describeAdminError}
                error={feed.error}
                onRetry={() => feed.refetch()}
                retrying={feed.isFetching}
              />
            ) : recent.length === 0 ? (
              <EmptyState>No activity yet.</EmptyState>
            ) : (
              recent.map(n => (
                <Link
                  key={n.id}
                  href={safeNotificationHref(n.href) ?? "/admin/notifications"}
                  className="flex items-start gap-3 py-3 hover:bg-surface"
                >
                  <Bell className="mt-0.5 h-4 w-4 text-primary" />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-foreground">
                      {n.title}
                    </div>
                    <div className="truncate text-xs text-muted-foreground">
                      {n.body}
                    </div>
                  </div>
                  {!n.read && (
                    <span
                      className="mt-1 h-2 w-2 rounded-full bg-primary"
                      aria-label="unread"
                    />
                  )}
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
          <div className="font-bold text-foreground">Pending markup queue</div>
          <div className="mt-3 space-y-2">
            {approved.isLoading ? (
              <LoadingState />
            ) : approved.isError ? (
              <p role="alert" className="text-xs text-destructive">
                {describeAdminError(approved.error)}
              </p>
            ) : awaitingMarkup.length === 0 ? (
              <div className="text-xs text-muted-foreground">All clear ✓</div>
            ) : (
              awaitingMarkup.slice(0, 6).map(r => (
                <Link
                  key={r.id}
                  href="/admin/markup"
                  className="border-amber/30 bg-amber/5 hover:border-amber block rounded-xl border p-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="text-amber font-mono text-xs font-bold">
                      {r.id}
                    </div>
                    <StatusBadge tone="amber">Markup pending</StatusBadge>
                  </div>
                  <div className="mt-1 text-sm font-bold text-foreground">
                    {r.carrier_name} · {r.pol_code} → {r.pod_code}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Net {money(r.base_rate)}
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Kpi({
  icon: Icon,
  label,
  value,
  tone,
  action,
  href,
  hint,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  tone: "primary" | "success" | "teal" | "amber";
  action?: string;
  href?: string;
  hint?: string;
}) {
  const toneMap = {
    primary: "bg-primary/10 text-primary",
    success: "bg-success/10 text-success",
    teal: "bg-teal/10 text-teal",
    amber: "bg-amber/10 text-amber",
  } as const;
  const inner = (
    <div
      className="rounded-2xl border border-border bg-card p-5 shadow-card"
      title={hint}
    >
      <div
        className={`grid h-10 w-10 place-items-center rounded-xl ${toneMap[tone]}`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div className="mt-3 text-2xl font-black text-foreground">{value}</div>
      <div className="text-sm text-muted-foreground">{label}</div>
      {action && (
        <div className="bg-amber/15 text-amber mt-2 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
          {action}
        </div>
      )}
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}
