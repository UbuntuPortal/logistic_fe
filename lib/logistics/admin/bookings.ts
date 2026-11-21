"use client";
// Admin booking oversight (admin FE guide ADM-10 … ADM-13).
//
//   GET  /logistics/bookings/?q=&status=&mode=        list (bare array)
//   GET  /logistics/bookings/{ref}/                   detail
//   GET  /logistics/bookings/{ref}/documents/         document hub
//   GET  /logistics/bookings/{ref}/submission-route/  api | inttra | manual
//   POST …/accept/  { tracking_number? }              → LOADED, stage 5
//   POST …/reject/  { reason? }                       → CANCELLED
//   POST …/cancel/  { reason? }
//   POST …/carrier-submission/ { route?, note? }
//   POST …/mbl/     { mbl_number }
//   POST …/documents/{type}/          issue
//   POST …/documents/{type}/release/  release a lock
//
// Same rules as the rest of the admin layer: reads throw (no seed data), the
// server owns every status and amount, and nothing changes on screen until the
// server answers. Filtering is the server's: `q`, `status` and `mode` go on the
// query string and the rows come back already filtered.
//
// The stage escape hatch is deliberately absent: the guide calls it an operator
// escape hatch that no product screen should call.

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { fetchMutation, fetchStrict, LogisticsApiError } from "../api/client";
import type {
  Booking as BookingDto,
  BookingDocument,
  BookingDocumentHub,
  SubmissionRoute,
} from "../api/contracts";
import { adminKeys, useAdminSession } from "./queries";

export type {
  BookingDto,
  BookingDocument,
  BookingDocumentHub,
  SubmissionRoute,
};

/** The complete status list from the guide's appendix, in lifecycle order. */
export const BOOKING_STATUSES = [
  "PENDING RATE",
  "PENDING MARKUP",
  "PENDING QUOTATION",
  "AWAITING PAYMENT",
  "CONFIRMED",
  "LOADED",
  "IN TRANSIT",
  "AT PORT",
  "PENDING DOCS",
  "DELIVERED",
  "CANCELLED",
] as const;

export const TERMINAL_STATUSES = ["DELIVERED", "CANCELLED"] as const;

export type BookingMode = "Sea" | "Air";

export type AdminBookingFilters = {
  q?: string;
  status?: string;
  mode?: BookingMode | "";
};

/** Detail adds fields the list rows may omit. All optional: render what comes. */
export interface AdminBookingDetail extends BookingDto {
  surcharge_breakdown?: Record<string, string> | null;
  ubuntu_earns?: string | null;
  carrier_receives?: string | null;
  stage_history?: {
    stage: number;
    stage_label?: string;
    note?: string;
    at: string;
    by?: string;
  }[];
  awb_number?: string | null;
}

/**
 * What `POST …/carrier-submission/` reports. UNVERIFIED: the admin guide names
 * the outcome fields (`success`, `route`, a carrier reference, `needs_setup`,
 * `error`) without a sample, and the endpoint may instead return the updated
 * booking. Every field is optional and read defensively.
 */
export interface CarrierSubmissionResult extends Partial<BookingDto> {
  success?: boolean;
  route?: SubmissionRoute["route"];
  carrier_reference?: string | null;
  carrier_ref?: string | null;
  needs_setup?: boolean;
  error?: string | null;
  detail?: string;
}

export const bookingKeys = {
  all: ["admin", "bookings"] as const,
  list: (f: AdminBookingFilters) => ["admin", "bookings", "list", f] as const,
  detail: (ref: string) => ["admin", "bookings", "detail", ref] as const,
  documents: (ref: string) => ["admin", "bookings", "documents", ref] as const,
  route: (ref: string) => ["admin", "bookings", "route", ref] as const,
};

const retry = (count: number, err: unknown) =>
  !(
    err instanceof LogisticsApiError &&
    err.status >= 400 &&
    err.status < 500
  ) && count < 1;

const unwrap = <T>(body: T[] | { results?: T[] } | null): T[] =>
  Array.isArray(body) ? body : (body?.results ?? []);

const enc = encodeURIComponent;

/** Query string for the server filters; blanks are left off. */
export function bookingQuery(f: AdminBookingFilters): string {
  const p = new URLSearchParams();
  const q = f.q?.trim();
  if (q) p.set("q", q);
  if (f.status) p.set("status", f.status);
  if (f.mode) p.set("mode", f.mode);
  const s = p.toString();
  return s ? `?${s}` : "";
}

// ---- ADM-10 list and detail ------------------------------------------------

export function useAdminBookings(filters: AdminBookingFilters = {}) {
  const { isAdmin } = useAdminSession();
  const key = {
    q: filters.q?.trim() || undefined,
    status: filters.status || undefined,
    mode: filters.mode || undefined,
  };
  return useQuery({
    queryKey: bookingKeys.list(key),
    enabled: isAdmin,
    retry,
    staleTime: 15_000,
    placeholderData: keepPreviousData,
    queryFn: async ({ signal }) =>
      unwrap(
        await fetchStrict<BookingDto[] | { results?: BookingDto[] }>(
          `/logistics/bookings/${bookingQuery(key)}`,
          "Could not load bookings",
          { signal }
        )
      ),
  });
}

export function useAdminBooking(ref: string) {
  const { isAdmin } = useAdminSession();
  return useQuery({
    queryKey: bookingKeys.detail(ref),
    enabled: isAdmin && !!ref,
    retry,
    queryFn: ({ signal }) =>
      fetchStrict<AdminBookingDetail>(
        `/logistics/bookings/${enc(ref)}/`,
        "Could not load the booking",
        { signal }
      ),
  });
}

// ---- ADM-13 documents ------------------------------------------------------

export function useBookingDocuments(ref: string) {
  const { isAdmin } = useAdminSession();
  return useQuery({
    queryKey: bookingKeys.documents(ref),
    enabled: isAdmin && !!ref,
    retry,
    queryFn: ({ signal }) =>
      fetchStrict<BookingDocumentHub>(
        `/logistics/bookings/${enc(ref)}/documents/`,
        "Could not load the documents",
        { signal }
      ),
  });
}

/**
 * The documents a booking carries, in the order the server lists them. The
 * hub's `sequence` is the sea order even on air bookings, so it is not used to
 * drive the list.
 */
export const bookingDocuments = (hub: BookingDocumentHub | undefined) =>
  hub?.documents ?? [];

/**
 * What an admin can do with one document, from its own status. The PDF
 * endpoint doesn't enforce locks, so the UI does: a locked document offers
 * Release, not Download, and a missing one only offers Issue.
 */
export function documentActions(doc: Pick<BookingDocument, "status">) {
  return {
    download: doc.status === "complete" || doc.status === "pending",
    issue: doc.status === "missing",
    release: doc.status === "locked",
  };
}

// ---- ADM-11 carrier submission route ----------------------------------------

export function useSubmissionRoute(ref: string, enabled = true) {
  const { isAdmin } = useAdminSession();
  return useQuery({
    queryKey: bookingKeys.route(ref),
    enabled: isAdmin && !!ref && enabled,
    retry: false,
    queryFn: ({ signal }) =>
      fetchStrict<SubmissionRoute>(
        `/logistics/bookings/${enc(ref)}/submission-route/`,
        "Could not look up the submission route",
        { signal }
      ),
  });
}

// ---- ADM-12 named actions ---------------------------------------------------

const isTerminal = (status: string) =>
  (TERMINAL_STATUSES as readonly string[]).includes(status);

/**
 * Which named actions to offer, from the server's own fields. The server still
 * decides: a refusal is shown and the booking is left as it was.
 *  - Accept / Reject: until the carrier handover is complete
 *    (`carrier_submission_stage` 2) and while the booking is still open.
 *  - Cancel: while the booking is still open.
 *  - Send to carrier: once paid, before the carrier has accepted.
 */
export function adminBookingActions(
  b: Pick<BookingDto, "status" | "payment_status" | "carrier_submission_stage">
) {
  const open = !isTerminal(String(b.status));
  const handedOver = (b.carrier_submission_stage ?? 0) >= 2;
  return {
    accept: open && !handedOver,
    reject: open && !handedOver,
    cancel: open,
    submit: open && !handedOver && b.payment_status === "paid",
  };
}

/** Refetch everything a booking write can change. */
function afterWrite(qc: QueryClient, ref: string, updated?: unknown) {
  if (updated && typeof updated === "object" && "ref" in updated) {
    qc.setQueryData(bookingKeys.detail(ref), (prev: unknown) =>
      prev && typeof prev === "object" ? { ...prev, ...updated } : updated
    );
  }
  void qc.invalidateQueries({ queryKey: bookingKeys.all });
  void qc.invalidateQueries({ queryKey: adminKeys.metrics });
}

export function useAdminAcceptBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      ref,
      trackingNumber,
    }: {
      ref: string;
      trackingNumber?: string;
    }) =>
      fetchMutation<AdminBookingDetail>(
        `/logistics/bookings/${enc(ref)}/accept/`,
        "Could not accept the booking",
        {
          method: "POST",
          body: trackingNumber?.trim()
            ? { tracking_number: trackingNumber.trim() }
            : undefined,
        }
      ),
    onSuccess: (updated, { ref }) => afterWrite(qc, ref, updated),
  });
}

/** Reject and cancel share a body: the reason only when one is typed. */
const reasonBody = (reason?: string) =>
  reason?.trim() ? { reason: reason.trim() } : undefined;

export function useAdminRejectBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ ref, reason }: { ref: string; reason?: string }) =>
      fetchMutation<AdminBookingDetail>(
        `/logistics/bookings/${enc(ref)}/reject/`,
        "Could not reject the booking",
        { method: "POST", body: reasonBody(reason) }
      ),
    onSuccess: (updated, { ref }) => afterWrite(qc, ref, updated),
  });
}

export function useAdminCancelBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ ref, reason }: { ref: string; reason?: string }) =>
      fetchMutation<AdminBookingDetail>(
        `/logistics/bookings/${enc(ref)}/cancel/`,
        "Could not cancel the booking",
        { method: "POST", body: reasonBody(reason) }
      ),
    onSuccess: (updated, { ref }) => afterWrite(qc, ref, updated),
  });
}

/** Never retried automatically: a resend could hand the booking over twice. */
export function useRecordCarrierSubmission() {
  const qc = useQueryClient();
  return useMutation({
    retry: false,
    mutationFn: ({
      ref,
      route,
      note,
    }: {
      ref: string;
      route?: SubmissionRoute["route"];
      note?: string;
    }) =>
      fetchMutation<CarrierSubmissionResult>(
        `/logistics/bookings/${enc(ref)}/carrier-submission/`,
        "Could not send the booking to the carrier",
        {
          method: "POST",
          body: {
            ...(route ? { route } : {}),
            ...(note?.trim() ? { note: note.trim() } : {}),
          },
        }
      ),
    onSuccess: (result, { ref }) => afterWrite(qc, ref, result),
  });
}

/**
 * Plain reading of a submission answer. `success: false` or an `error` is a
 * failure even on HTTP 200; with no outcome fields at all (the endpoint
 * returned the booking), the submission was recorded.
 */
export function submissionOutcome(r: CarrierSubmissionResult) {
  const reference = r.carrier_reference ?? r.carrier_ref ?? null;
  const failed = r.success === false || !!r.error;
  return {
    ok: !failed,
    route: r.route ?? null,
    reference,
    needsSetup: !!r.needs_setup,
    error: r.error ?? (failed ? (r.detail ?? null) : null),
  };
}

export function useSupplyMbl() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ ref, mbl }: { ref: string; mbl: string }) =>
      fetchMutation<AdminBookingDetail>(
        `/logistics/bookings/${enc(ref)}/mbl/`,
        "Could not record the MBL number",
        { method: "POST", body: { mbl_number: mbl.trim() } }
      ),
    onSuccess: (updated, { ref }) => afterWrite(qc, ref, updated),
  });
}

export function useIssueDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ ref, type }: { ref: string; type: string }) =>
      fetchMutation<BookingDocument>(
        `/logistics/bookings/${enc(ref)}/documents/${enc(type.toLowerCase())}/`,
        `Could not issue the ${type.toUpperCase()}`,
        { method: "POST" }
      ),
    onSuccess: (_doc, { ref }) => afterWrite(qc, ref),
  });
}

export function useReleaseDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ ref, type }: { ref: string; type: string }) =>
      fetchMutation<BookingDocument>(
        `/logistics/bookings/${enc(ref)}/documents/${enc(type.toLowerCase())}/release/`,
        `Could not release the ${type.toUpperCase()}`,
        { method: "POST" }
      ),
    onSuccess: (_doc, { ref }) => afterWrite(qc, ref),
  });
}

/** The same-origin proxy that attaches the session token to the PDF request. */
export const documentPdfHref = (ref: string, type: string) =>
  `/api/logistics/bookings/${enc(ref)}/documents/${enc(type.toLowerCase())}/pdf`;
