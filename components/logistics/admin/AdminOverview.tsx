"use client";
import Link from "next/link";
import { useMemo } from "react";
import {
  BookOpen,
  DollarSign,
  Building2,
  PercentSquare,
  Bell,
} from "lucide-react";
import { useStore } from "@/lib/logistics/store";
import { useAdminMetrics } from "@/lib/logistics/useLogisticsHydrate";
import { usd } from "@/lib/logistics/format";
import { StatusBadge } from "@/components/logistics/common/StatusBadge";
import { LiveDataBanner } from "@/components/logistics/common/LiveDataBanner";

export default function AdminOverview() {
  const { bookings, carriers, notifications } = useStore();
  const { data: metrics } = useAdminMetrics();

  const monthRevenue = useMemo(
    () =>
      bookings
        .filter(b => b.status !== "CANCELLED")
        .reduce(
          (s, b) => s + Math.round(b.baseFreight * (b.markupPct / 100)),
          0
        ),
    [bookings]
  );
  const pendingMarkup = bookings.filter(
    b => b.status === "PENDING MARKUP"
  ).length;
  // The platform owns this count; `carriers.length` is only the fallback when
  // the metrics endpoint is unreachable.
  const activeCarriers = metrics?.active_carriers ?? carriers.length;
  const adminFeed = notifications
    .filter(n => n.audience === "ubuntu_admin")
    .slice(0, 8);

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

      <LiveDataBanner domain="bookings" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi
          icon={BookOpen}
          label="Total Bookings"
          value={bookings.length.toString()}
          tone="primary"
        />
        <Kpi
          icon={DollarSign}
          label="Revenue This Month"
          value={usd(monthRevenue)}
          tone="success"
        />
        <Kpi
          icon={Building2}
          label="Active Carriers"
          value={activeCarriers.toString()}
          tone="teal"
        />
        <Kpi
          icon={PercentSquare}
          label="Pending Markups"
          value={pendingMarkup.toString()}
          tone="amber"
          action={pendingMarkup > 0 ? "Action required" : undefined}
          href="/admin/markup"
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
            {adminFeed.map(n => (
              <Link
                key={n.id}
                href={n.href ?? "/admin"}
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
                  <span className="mt-1 h-2 w-2 rounded-full bg-primary" />
                )}
              </Link>
            ))}
            {adminFeed.length === 0 && (
              <div className="py-6 text-center text-sm text-muted-foreground">
                No activity yet.
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
          <div className="font-bold text-foreground">Pending markup queue</div>
          <div className="mt-3 space-y-2">
            {bookings
              .filter(b => b.status === "PENDING MARKUP")
              .map(b => (
                <Link
                  key={b.ref}
                  href="/admin/markup"
                  className="border-amber/30 bg-amber/5 hover:border-amber block rounded-xl border p-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="text-amber font-mono text-xs font-bold">
                      {b.ref}
                    </div>
                    <StatusBadge tone="amber">Markup pending</StatusBadge>
                  </div>
                  <div className="mt-1 text-sm font-bold text-foreground">
                    {b.carrierName} · {b.pol} → {b.pod}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Base {usd(b.baseFreight)}
                  </div>
                </Link>
              ))}
            {pendingMarkup === 0 && (
              <div className="text-xs text-muted-foreground">All clear ✓</div>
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
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  tone: "primary" | "success" | "teal" | "amber";
  action?: string;
  href?: string;
}) {
  const toneMap = {
    primary: "bg-primary/10 text-primary",
    success: "bg-success/10 text-success",
    teal: "bg-teal/10 text-teal",
    amber: "bg-amber/10 text-amber",
  } as const;
  const inner = (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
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
