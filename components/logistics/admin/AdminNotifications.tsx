"use client";
import Link from "next/link";
import { formatDistanceToNowStrict } from "date-fns";
import { useStore, type NotificationKind } from "@/lib/logistics/store";
import { LiveDataBanner } from "@/components/logistics/common/LiveDataBanner";

const ICON: Record<NotificationKind, string> = {
  markup_pending: "🔴",
  carrier_registered: "🟡",
  booking_confirmed: "🟢",
  schedule_submitted: "🔵",
  schedule_approved: "🟢",
  document_generated: "⚪",
  carrier_accepted: "🟢",
  payment_received: "🟢",
  vgm_accepted: "🟢",
  rate_submitted: "🟣",
  rate_approved: "🟢",
  rate_expiring: "🟠",
  stage_advanced: "🔵",
  invoice_issued: "🧾",
};

export default function AdminNotifications() {
  const { notifications, markAllRead, markRead } = useStore();
  const adminN = notifications.filter(n => n.audience === "ubuntu_admin");

  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Admin / Notifications
          </div>
          <h1 className="mt-1 text-2xl font-black text-foreground">
            Notification Center
          </h1>
        </div>
        <button
          onClick={() => markAllRead("ubuntu_admin")}
          className="rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold hover:bg-muted"
        >
          Mark all read
        </button>
      </div>

      <LiveDataBanner domain="notifications" />

      <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        {adminN.map(n => (
          <Link
            key={n.id}
            href={n.href ?? "/admin"}
            onClick={() => markRead(n.id)}
            className={`flex items-start gap-3 px-5 py-4 hover:bg-surface ${
              !n.read ? "bg-primary/[0.03]" : ""
            }`}
          >
            <div className="text-lg">{ICON[n.kind]}</div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <div className="font-bold text-foreground">{n.title}</div>
                {!n.read && (
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                )}
              </div>
              <div className="truncate text-xs text-muted-foreground">
                {n.body}
              </div>
              <div className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                {formatDistanceToNowStrict(new Date(n.createdAt))} ago
              </div>
            </div>
          </Link>
        ))}
        {adminN.length === 0 && (
          <div className="p-6 text-center text-sm text-muted-foreground">
            No notifications yet.
          </div>
        )}
      </div>
    </div>
  );
}
