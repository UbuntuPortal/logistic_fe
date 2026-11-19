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
  safeNotificationHref,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotificationFeed,
  type AppNotificationDto,
} from "@/lib/logistics/notifications";
import { LogisticsApiError } from "@/lib/logistics/api/client";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/logistics/carrier/CarrierStates";

// The header bell for any workspace (carrier FE-09, admin ADM-02). It reads the
// server's notification feed and unread count; the badge changes only after
// the server confirms a read.

export const notificationAgo = (iso: string) => {
  try {
    return formatDistanceToNow(new Date(iso), { addSuffix: true });
  } catch {
    return "";
  }
};

export const notificationError = (err: unknown) =>
  err instanceof LogisticsApiError && err.status === 403
    ? "You don't have access to these notifications."
    : err instanceof Error
      ? err.message
      : "Something went wrong";

/** Mark read on the server (when unread) and follow an in-app link. */
export function useOpenNotification() {
  const router = useRouter();
  const markRead = useMarkNotificationRead();
  return (n: AppNotificationDto) => {
    if (!n.read) {
      markRead.mutate(n.id, {
        onError: err => toast.error(notificationError(err)),
      });
    }
    const href = safeNotificationHref(n.href);
    if (href) router.push(href);
  };
}

export function NotificationBell({
  enabled,
  inboxHref,
}: {
  /** Load only once the session is known to belong to this workspace. */
  enabled: boolean;
  inboxHref: string;
}) {
  const feed = useNotificationFeed(enabled);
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
                  onError: err => toast.error(notificationError(err)),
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
                {notificationAgo(n.created_at)}
              </span>
            </DropdownMenuItem>
          ))
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link
            href={inboxHref}
            className="justify-center text-xs font-semibold text-primary"
          >
            View all
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
