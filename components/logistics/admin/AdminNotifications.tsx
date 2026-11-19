"use client";
import { toast } from "sonner";
import {
  useMarkAllNotificationsRead,
  useNotificationFeed,
} from "@/lib/logistics/notifications";
import {
  describeAdminError,
  useAdminSession,
} from "@/lib/logistics/admin/queries";
import {
  notificationAgo,
  useOpenNotification,
} from "@/components/logistics/common/NotificationBell";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/logistics/carrier/CarrierStates";

// Admin inbox (ADM-02): `GET /logistics/notifications/` with the server's
// unread count. Opening an item marks it read on the server and follows its
// in-app link to the related queue; "Mark all read" calls read-all. The list
// and badge change only after the server confirms. There is no push endpoint;
// the feed refreshes on focus (and the header bell polls modestly).

const ICON: Record<string, string> = {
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
  const { isAdmin } = useAdminSession();
  const feed = useNotificationFeed(isAdmin, { poll: false });
  const markAll = useMarkAllNotificationsRead();
  const open = useOpenNotification();
  const items = feed.data?.results ?? [];
  const unread = feed.data?.unread ?? 0;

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
          {feed.isSuccess && (
            <p className="text-sm text-muted-foreground">{unread} unread</p>
          )}
        </div>
        <button
          onClick={() =>
            markAll.mutate(undefined, {
              onError: err => toast.error(describeAdminError(err)),
            })
          }
          disabled={unread === 0 || markAll.isPending}
          className="rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold hover:bg-muted disabled:opacity-50"
        >
          {markAll.isPending ? "Marking…" : "Mark all read"}
        </button>
      </div>

      <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        {feed.isLoading ? (
          <LoadingState label="Loading notifications…" />
        ) : feed.isError ? (
          <ErrorState
            describe={describeAdminError}
            error={feed.error}
            onRetry={() => feed.refetch()}
            retrying={feed.isFetching}
          />
        ) : items.length === 0 ? (
          <EmptyState>No notifications yet.</EmptyState>
        ) : (
          items.map(n => (
            <button
              key={n.id}
              onClick={() => open(n)}
              className={`flex w-full items-start gap-3 px-5 py-4 text-left hover:bg-surface ${
                !n.read ? "bg-primary/[0.03]" : ""
              }`}
            >
              <div className="text-lg" aria-hidden>
                {ICON[n.kind] ?? "🔔"}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <div className="font-bold text-foreground">{n.title}</div>
                  {!n.read && (
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-primary"
                      aria-label="unread"
                    />
                  )}
                </div>
                <div className="truncate text-xs text-muted-foreground">
                  {n.body}
                </div>
                <div className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                  {notificationAgo(n.created_at)}
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
