"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { Bell, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  describeError,
  useCarrierNotifications,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  type AppNotificationDto,
} from "@/lib/logistics/carrier/queries";
import { EmptyState, ErrorState, LoadingState } from "./CarrierStates";

// FE-09. The bell and inbox read only `GET /logistics/notifications/`, which
// returns notifications addressed to this user. The backend emits them after
// rate submission and booking accept/reject; nothing here creates one locally.
// There is no push contract, so the feed polls (see NOTIFICATION_POLL_MS) and
// refreshes on focus and after every carrier action.

const ago = (iso: string) => {
  try {
    return formatDistanceToNow(new Date(iso), { addSuffix: true });
  } catch {
    return "";
  }
};

/** Only follow in-app links; a notification is server data, not a redirect. */
const safeHref = (href: string | null) =>
  href && href.startsWith("/") && !href.startsWith("//") ? href : null;

function useOpenNotification() {
  const router = useRouter();
  const markRead = useMarkNotificationRead();
  return (n: AppNotificationDto) => {
    if (!n.read) {
      markRead.mutate(n.id, {
        onError: err => toast.error(describeError(err)),
      });
    }
    const href = safeHref(n.href);
    if (href) router.push(href);
  };
}

export function CarrierNotificationBell() {
  const feed = useCarrierNotifications();
  const markAll = useMarkAllNotificationsRead();
  const open = useOpenNotification();
  const unread = feed.data?.unread ?? 0;
  const recent = (feed.data?.results ?? []).slice(0, 8);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="relative inline-flex items-center justify-center rounded-md p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          aria-label={`Notifications, ${unread} unread`}
        >
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-medium text-white">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Notifications</span>
          {unread > 0 && (
            <button
              onClick={e => {
                e.preventDefault();
                markAll.mutate(undefined, {
                  onError: err => toast.error(describeError(err)),
                });
              }}
              disabled={markAll.isPending}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary disabled:opacity-60"
            >
              <CheckCheck className="h-3.5 w-3.5" /> Mark all read
            </button>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {feed.isLoading ? (
          <LoadingState />
        ) : feed.isError ? (
          <ErrorState error={feed.error} onRetry={() => feed.refetch()} />
        ) : recent.length === 0 ? (
          <EmptyState>No notifications yet.</EmptyState>
        ) : (
          recent.map(n => (
            <DropdownMenuItem
              key={n.id}
              onSelect={() => open(n)}
              className="flex cursor-pointer flex-col items-start gap-0.5 py-2"
            >
              <div className="flex w-full items-center gap-2">
                {!n.read && (
                  <span className="h-2 w-2 flex-shrink-0 rounded-full bg-primary" />
                )}
                <span
                  className={`truncate text-sm ${n.read ? "text-muted-foreground" : "font-semibold text-foreground"}`}
                >
                  {n.title}
                </span>
              </div>
              <span className="line-clamp-2 text-xs text-muted-foreground">
                {n.body}
              </span>
              <span className="text-[10px] text-muted-foreground">
                {ago(n.created_at)}
              </span>
            </DropdownMenuItem>
          ))
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link
            href="/carrier/notifications"
            className="justify-center text-xs font-semibold text-primary"
          >
            View all
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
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
                    {ago(n.created_at)}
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
