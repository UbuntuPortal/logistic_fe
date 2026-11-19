"use client";
import { CheckCheck } from "lucide-react";
import { toast } from "sonner";
import {
  describeError,
  useCarrierNotifications,
  useCarrierSession,
  useMarkAllNotificationsRead,
} from "@/lib/logistics/carrier/queries";
import {
  NotificationBell,
  notificationAgo,
  useOpenNotification,
} from "@/components/logistics/common/NotificationBell";
import { EmptyState, ErrorState, LoadingState } from "./CarrierStates";

// FE-09. The bell and inbox read only `GET /logistics/notifications/`, which
// returns notifications addressed to this user. The backend emits them after
// rate submission and booking accept/reject; nothing here creates one locally.
// There is no push contract, so the feed polls (see NOTIFICATION_POLL_MS) and
// refreshes on focus and after every carrier action.

export function CarrierNotificationBell() {
  const { carrierId } = useCarrierSession();
  return (
    <NotificationBell
      enabled={!!carrierId}
      inboxHref="/carrier/notifications"
    />
  );
}

export default function CarrierNotificationsPage() {
  const feed = useCarrierNotifications();
  const markAll = useMarkAllNotificationsRead();
  const open = useOpenNotification();
  const unread = feed.data?.unread ?? 0;
  const items = feed.data?.results ?? [];

  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Carrier / Notifications
          </div>
          <h1 className="mt-1 text-2xl font-black text-foreground">
            Notifications
          </h1>
          <p className="text-sm text-muted-foreground">
            {unread} unread · refreshes every minute and when you return to this
            tab.
          </p>
        </div>
        <button
          onClick={() =>
            markAll.mutate(undefined, {
              onError: err => toast.error(describeError(err)),
            })
          }
          disabled={unread === 0 || markAll.isPending}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2 text-sm font-bold hover:bg-muted disabled:opacity-50"
        >
          <CheckCheck className="h-4 w-4" />
          {markAll.isPending ? "Marking…" : "Mark all read"}
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        {feed.isLoading ? (
          <LoadingState label="Loading notifications…" />
        ) : feed.isError ? (
          <ErrorState
            error={feed.error}
            onRetry={() => feed.refetch()}
            retrying={feed.isFetching}
          />
        ) : items.length === 0 ? (
          <EmptyState>No notifications yet.</EmptyState>
        ) : (
          <ul>
            {items.map(n => (
              <li
                key={n.id}
                className="border-t border-border first:border-t-0"
              >
                <button
                  onClick={() => open(n)}
                  className="flex w-full items-start gap-3 px-5 py-4 text-left hover:bg-surface"
                >
                  <span
                    className={`mt-1.5 h-2 w-2 flex-shrink-0 rounded-full ${n.read ? "bg-transparent" : "bg-primary"}`}
                  />
                  <span className="flex-1">
                    <span
                      className={`block text-sm ${n.read ? "text-muted-foreground" : "font-semibold text-foreground"}`}
                    >
                      {n.title}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {n.body}
                    </span>
                  </span>
                  <span className="whitespace-nowrap text-[10px] text-muted-foreground">
                    {notificationAgo(n.created_at)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
