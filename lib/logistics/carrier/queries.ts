"use client";
// Carrier workspace data layer.
//
// Every carrier screen reads through these hooks rather than the shared
// logistics store. Two reasons, both from the carrier FE brief (FE-02):
//  1. A failed request must be visible and recoverable. `fetchStrict` throws a
//     typed `LogisticsApiError`; it never substitutes seed data.
//  2. The server owns state. Writes return the server's record and invalidate
//     the lists, so nothing is persisted locally that the API did not accept.
//
// Scoping is server-side: rates, bookings, vessels and schedules all answer a
// carrier with its own rows only. Nothing here filters by email or company
// name, and no write sends a user-typed company as identity.

import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { carrierRatesFromDtos } from "../adapters";
import { fetchMutation, fetchStrict, LogisticsApiError } from "../api/client";
import type {
  AppNotificationDto,
  Booking as BookingDto,
  Carrier,
  NotificationFeed,
  Rate as RateDto,
  RateCreate,
  Schedule as ScheduleDto,
  ScheduleCreate,
  Vessel,
  VesselWrite,
} from "../api/contracts";

export type {
  BookingDto,
  Carrier,
  NotificationFeed,
  AppNotificationDto,
  ScheduleDto,
  Vessel,
};

/** Modest polling: there is no push contract, so never promise realtime. */
export const NOTIFICATION_POLL_MS = 60_000;

export const carrierKeys = {
  all: ["carrier"] as const,
  rates: (status?: string) => ["carrier", "rates", status ?? "all"] as const,
  ratesAll: ["carrier", "rates"] as const,
  bookings: ["carrier", "bookings"] as const,
  profile: ["carrier", "profile"] as const,
  notifications: ["carrier", "notifications"] as const,
  vessels: ["carrier", "vessels"] as const,
  schedules: ["carrier", "schedules"] as const,
};

/** Do not retry a 4xx; the answer will not change. Retry a network blip once. */
const retry = (count: number, err: unknown) =>
  !(
    err instanceof LogisticsApiError &&
    err.status >= 400 &&
    err.status < 500
  ) && count < 1;

/** The list endpoints are unpaginated today; accept a page shape if one ships. */
const unwrap = <T>(body: T[] | { results?: T[] } | null): T[] =>
  Array.isArray(body) ? body : (body?.results ?? []);

// ---- Session ---------------------------------------------------------------

/**
 * The signed-in carrier's identity. `carrierId` comes from the login response,
 * assigned by platform operations — never typed by the user or derived from a
 * company name.
 */
export function useCarrierSession() {
  const { data, status } = useSession();
  return {
    status,
    carrierId: data?.user?.carrierId ?? null,
    role: data?.user?.role ?? null,
    sessionError: data?.error,
  };
}

// ---- Reads -----------------------------------------------------------------

export function useCarrierRates(status?: "pending") {
  const { carrierId } = useCarrierSession();
  return useQuery({
    queryKey: carrierKeys.rates(status),
    enabled: !!carrierId,
    retry,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
    queryFn: async ({ signal }) => {
      const qs = status ? `?status=${status}` : "";
      const body = await fetchStrict<RateDto[] | { results?: RateDto[] }>(
        `/logistics/rates/${qs}`,
        "Could not load your rates",
        { signal }
      );
      // Strips sell_rate / markup_pct before anything can render them.
      return carrierRatesFromDtos(unwrap(body));
    },
  });
}

export function useCarrierBookings() {
  const { carrierId } = useCarrierSession();
  return useQuery({
    queryKey: carrierKeys.bookings,
    enabled: !!carrierId,
    retry,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
    queryFn: async ({ signal }) =>
      unwrap(
        await fetchStrict<BookingDto[] | { results?: BookingDto[] }>(
          "/logistics/bookings/",
          "Could not load your bookings",
          { signal }
        )
      ),
  });
}

/**
 * The carrier's own record (`GET /logistics/carriers/` answers a carrier with
 * itself). Used for the display name and the manual-rate capability.
 */
export function useCarrierProfile() {
  const { carrierId } = useCarrierSession();
  return useQuery({
    queryKey: carrierKeys.profile,
    enabled: !!carrierId,
    retry,
    staleTime: 5 * 60_000,
    queryFn: async ({ signal }) => {
      const rows = unwrap(
        await fetchStrict<Carrier[] | { results?: Carrier[] }>(
          "/logistics/carriers/",
          "Could not load your carrier profile",
          { signal }
        )
      );
      return rows.find(c => c.id === carrierId) ?? rows[0] ?? null;
    },
  });
}

/**
 * Whether this carrier may type rates in by hand (guide §1.3, Door 1).
 *
 * OPEN CONTRACT ITEM (FE-05): the login contract only guarantees `role` and
 * `carrier_id`. The carrier record's `api_connected` flag is the only candidate
 * capability field and its shape is unverified. Until the backend confirms it,
 * an explicit `api_connected: true` hides manual entry; an absent field leaves
 * it available, which matches today's reality (Carrier Hub sync is not live, so
 * every carrier is a manual carrier). Never infer this from the company name.
 */
export function useManualRateCapability() {
  const profile = useCarrierProfile();
  const apiConnected = profile.data?.api_connected === true;
  return {
    loading: profile.isLoading,
    canSubmitManually: !apiConnected,
    apiConnected,
    capabilityKnown: typeof profile.data?.api_connected === "boolean",
  };
}

export function useCarrierNotifications() {
  const { carrierId } = useCarrierSession();
  return useQuery({
    queryKey: carrierKeys.notifications,
    enabled: !!carrierId,
    retry,
    refetchInterval: NOTIFICATION_POLL_MS,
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

export function useCarrierVessels() {
  const { carrierId } = useCarrierSession();
  return useQuery({
    queryKey: carrierKeys.vessels,
    enabled: !!carrierId,
    retry,
    staleTime: 60_000,
    refetchOnWindowFocus: true,
    queryFn: async ({ signal }) =>
      unwrap(
        await fetchStrict<Vessel[] | { results?: Vessel[] }>(
          "/logistics/vessels/",
          "Could not load your vessels",
          { signal }
        )
      ),
  });
}

/** Status, rejection reason and all — rendered as the server sends them. */
export function useCarrierSchedules() {
  const { carrierId } = useCarrierSession();
  return useQuery({
    queryKey: carrierKeys.schedules,
    enabled: !!carrierId,
    retry,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
    queryFn: async ({ signal }) =>
      unwrap(
        await fetchStrict<ScheduleDto[] | { results?: ScheduleDto[] }>(
          "/logistics/schedules/",
          "Could not load your schedules",
          { signal }
        )
      ),
  });
}

// ---- Writes ----------------------------------------------------------------

/** The form's fields. `carrier` is added from the session, not the form. */
export type CarrierRateInput = Omit<RateCreate, "carrier">;

export function useSubmitRate() {
  const qc = useQueryClient();
  const { carrierId } = useCarrierSession();
  return useMutation({
    mutationFn: (input: CarrierRateInput) => {
      if (!carrierId) {
        return Promise.reject(
          new LogisticsApiError(
            403,
            null,
            "Your account is not linked to a carrier."
          )
        );
      }
      return fetchMutation<RateDto>(
        "/logistics/rates/",
        "Could not submit the rate",
        // The token's carrier_id; the server refuses any disagreeing value.
        { method: "POST", body: { ...input, carrier: carrierId } }
      );
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: carrierKeys.ratesAll });
      // The backend emits the real "rate submitted" notification.
      void qc.invalidateQueries({ queryKey: carrierKeys.notifications });
    },
  });
}

// Vessels and schedules: nothing is written to the cache before the server
// answers. After a change the lists refetch, so any id or status shown is the
// one the server returned. Schedules are refreshed too because they display the
// vessel's name.

function refreshFleet(qc: QueryClient) {
  void qc.invalidateQueries({ queryKey: carrierKeys.vessels });
  void qc.invalidateQueries({ queryKey: carrierKeys.schedules });
}

export function useCreateVessel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: VesselWrite) =>
      fetchMutation<Vessel>("/logistics/vessels/", "Could not add the vessel", {
        method: "POST",
        body,
      }),
    onSuccess: () => refreshFleet(qc),
  });
}

export function useUpdateVessel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: VesselWrite }) =>
      fetchMutation<Vessel>(
        `/logistics/vessels/${encodeURIComponent(id)}/`,
        "Could not update the vessel",
        { method: "PATCH", body }
      ),
    onSuccess: () => refreshFleet(qc),
  });
}

/** Deactivates; the server keeps the row for historical schedules. */
export function useDeactivateVessel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      fetchMutation<void>(
        `/logistics/vessels/${encodeURIComponent(id)}/`,
        "Could not deactivate the vessel",
        { method: "DELETE" }
      ),
    onSuccess: () => refreshFleet(qc),
  });
}

export function useSubmitSchedule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ScheduleCreate) =>
      fetchMutation<ScheduleDto>(
        "/logistics/schedules/",
        "Could not submit the schedule",
        { method: "POST", body }
      ),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: carrierKeys.schedules });
      void qc.invalidateQueries({ queryKey: carrierKeys.notifications });
    },
  });
}

/** Replace one row with the server's record, then refetch the list. */
function applyBooking(qc: QueryClient, updated: BookingDto) {
  qc.setQueryData<BookingDto[]>(carrierKeys.bookings, prev =>
    prev?.map(b => (b.ref === updated.ref ? updated : b))
  );
  void qc.invalidateQueries({ queryKey: carrierKeys.bookings });
  void qc.invalidateQueries({ queryKey: carrierKeys.notifications });
}

export function useAcceptBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      ref,
      trackingNumber,
    }: {
      ref: string;
      trackingNumber?: string;
    }) =>
      fetchMutation<BookingDto>(
        `/logistics/bookings/${encodeURIComponent(ref)}/accept/`,
        "Could not accept the booking",
        {
          method: "POST",
          body: trackingNumber ? { tracking_number: trackingNumber } : {},
        }
      ),
    onSuccess: updated => applyBooking(qc, updated),
  });
}

export function useRejectBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ ref, reason }: { ref: string; reason: string }) =>
      fetchMutation<BookingDto>(
        `/logistics/bookings/${encodeURIComponent(ref)}/reject/`,
        "Could not reject the booking",
        { method: "POST", body: { reason } }
      ),
    onSuccess: updated => applyBooking(qc, updated),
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
      qc.setQueryData<NotificationFeed>(carrierKeys.notifications, prev => {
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
      void qc.invalidateQueries({ queryKey: carrierKeys.notifications });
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
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: carrierKeys.notifications }),
  });
}

// ---- Booking actionability ------------------------------------------------

/**
 * Whether to offer Accept/Reject on a row.
 *
 * The booking serializer exposes no explicit "allowed actions" field, so this
 * reads the server's own handover marker: `carrier_submission_stage` 2 means
 * already accepted. Terminal statuses are excluded. The server still validates
 * every call — a 400 is surfaced, never swallowed.
 */
const TERMINAL = new Set(["CANCELLED", "DELIVERED"]);
export function canCarrierAct(b: BookingDto): boolean {
  if (TERMINAL.has(String(b.status).toUpperCase())) return false;
  return (b.carrier_submission_stage ?? 0) < 2;
}

/** Plain-language message for a failed request, with 403 called out. */
export function describeError(err: unknown): string {
  if (err instanceof LogisticsApiError) {
    if (err.status === 403)
      return "You don't have access to this. If your carrier account was just linked, sign out and back in.";
    return err.message;
  }
  return err instanceof Error ? err.message : "Something went wrong";
}
