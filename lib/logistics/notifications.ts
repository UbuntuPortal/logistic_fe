"use client";
// Notification feed shared by every workspace (carrier FE-09, admin ADM-02).
//
//   GET  /logistics/notifications/            → { unread, results }
//   POST /logistics/notifications/{id}/read/
//   POST /logistics/notifications/read-all/
//
// The server addresses notifications to the signed-in user, so the same feed
// serves a carrier and an admin. Nothing is created or marked read locally: the
// unread count changes only after the server confirms. There is no push
// contract, so the feed refreshes on window focus and, where a workspace asks
// for it, on a modest poll.

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchMutation, fetchStrict, LogisticsApiError } from "./api/client";
import type { AppNotificationDto, NotificationFeed } from "./api/contracts";

export type { AppNotificationDto, NotificationFeed };

/** Modest polling: there is no push contract, so never promise realtime. */
export const NOTIFICATION_POLL_MS = 60_000;

export const notificationKeys = {
  feed: ["notifications"] as const,
};

const retry = (count: number, err: unknown) =>
  !(
    err instanceof LogisticsApiError &&
    err.status >= 400 &&
    err.status < 500
  ) && count < 1;

export function useNotificationFeed(
  enabled: boolean,
  { poll = true }: { poll?: boolean } = {}
) {
  return useQuery({
    queryKey: notificationKeys.feed,
    enabled,
    retry,
    refetchInterval: poll ? NOTIFICATION_POLL_MS : false,
    refetchOnWindowFocus: true,
    staleTime: 15_000,
    queryFn: ({ signal }) =>
      fetchStrict<NotificationFeed>(
        "/logistics/notifications/",
        "Could not load notifications",
        { signal }
      ),
  });
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      fetchMutation<AppNotificationDto>(
        `/logistics/notifications/${encodeURIComponent(id)}/read/`,
        "Could not mark the notification read"
      ),
    onSuccess: updated => {
      // Reflect the server's answer immediately, then reconcile the count.
      qc.setQueryData<NotificationFeed>(notificationKeys.feed, prev => {
        if (!prev) return prev;
        const wasUnread = prev.results.some(
          n => n.id === updated?.id && !n.read
        );
        return {
          unread: Math.max(0, prev.unread - (wasUnread ? 1 : 0)),
          results: prev.results.map(n =>
            n.id === updated?.id ? { ...n, ...updated, read: true } : n
          ),
        };
      });
      void qc.invalidateQueries({ queryKey: notificationKeys.feed });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () =>
      fetchMutation<{ marked_read: number }>(
        "/logistics/notifications/read-all/",
        "Could not mark notifications read"
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: notificationKeys.feed }),
  });
}

/** Only follow in-app links; a notification is server data, not a redirect. */
export const safeNotificationHref = (href: string | null | undefined) =>
  href && href.startsWith("/") && !href.startsWith("//") ? href : null;
