"use client";
// Domain calls against the Ubuntu Logistics booking platform.
// Paths mirror https://rootapi.ubuntuport.com/api/schema.yaml.
//
// Read paths use `fetchRemote` and degrade to seed data. Write paths use
// `fetchMutation` and throw `LogisticsApiError` so the UI can surface the
// platform's validation messages.

import {
  fetchMutation,
  fetchRemote,
  fetchUpload,
  type RemoteResult,
} from "./api/client";
import type {
  AdminMetrics,
  AirBookingCreate,
  AppNotificationDto,
  Booking,
  BookingCreate,
  BookingDocument,
  BookingDocumentHub,
  Invoice,
  NotificationFeed,
  PublishedRate,
  Rate,
  RateCreate,
  ReferenceData,
  TradeDocumentUpload,
  Tracking,
} from "./api/contracts";

export type { RemoteResult };
export { LogisticsApiError } from "./api/client";

const qs = (params: Record<string, string | number | boolean | undefined>) => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  const str = search.toString();
  return str ? `?${str}` : "";
};

// ---- Rates -----------------------------------------------------------------

/** Customer lane search. Published, marked-up, unexpired rates only. */
export const searchRates = (
  fallback: PublishedRate[],
  params: {
    pol_code?: string;
    pod_code?: string;
    mode?: "Sea" | "Air";
    container_type?: string;
    sort?: "price" | "transit" | "expiry";
    order?: "asc" | "desc";
  } = {}
): Promise<RemoteResult<PublishedRate[]>> =>
  fetchRemote(`/logistics/rates/search${qs(params)}`, fallback);

/** Carrier/admin rate list, including net rate and markup. */
export const listRates = (
  fallback: Rate[],
  params: {
    status?: string;
    carrier?: string;
    container_type?: string;
    q?: string;
  } = {}
): Promise<RemoteResult<Rate[]>> =>
  fetchRemote(`/logistics/rates/${qs(params)}`, fallback);

export const submitRate = (payload: RateCreate): Promise<Rate> =>
  fetchMutation("/logistics/rates/", "Could not submit the rate", {
    method: "POST",
    body: payload,
  });

export const approveRate = (id: string): Promise<Rate> =>
  fetchMutation(
    `/logistics/rates/${id}/approve/`,
    "Could not approve the rate"
  );

/** Omit `pct` to accept the platform's suggested markup. */
export const applyRateMarkup = (id: string, pct?: string): Promise<Rate> =>
  fetchMutation(
    `/logistics/rates/${id}/markup/`,
    "Could not apply markup",
    pct === undefined ? { method: "POST" } : { method: "POST", body: { pct } }
  );

export const publishRate = (id: string): Promise<Rate> =>
  fetchMutation(
    `/logistics/rates/${id}/publish/`,
    "Could not publish the rate"
  );

export const rejectRate = (id: string, reason?: string): Promise<Rate> =>
  fetchMutation(`/logistics/rates/${id}/reject/`, "Could not reject the rate", {
    method: "POST",
    body: reason ? { reason } : undefined,
  });

// ---- Bookings --------------------------------------------------------------

export const listBookings = (
  fallback: Booking[],
  params: { status?: string; mode?: "Sea" | "Air"; q?: string } = {}
): Promise<RemoteResult<Booking[]>> =>
  fetchRemote(`/logistics/bookings/${qs(params)}`, fallback);

export const getBooking = (
  ref: string,
  fallback: Booking | null
): Promise<RemoteResult<Booking | null>> =>
  fetchRemote(`/logistics/bookings/${encodeURIComponent(ref)}/`, fallback);

/** Books against a published rate. The client sends no money fields. */
export const createBooking = (payload: BookingCreate): Promise<Booking> =>
  fetchMutation("/logistics/bookings/", "Could not create the booking", {
    method: "POST",
    body: payload,
  });

/** Priced server-side on the greater of actual and volumetric weight. */
export const createAirBooking = (payload: AirBookingCreate): Promise<Booking> =>
  fetchMutation("/logistics/bookings/air", "Could not create the air booking", {
    method: "POST",
    body: payload,
  });

export const cancelBooking = (ref: string, reason?: string): Promise<Booking> =>
  fetchMutation(
    `/logistics/bookings/${encodeURIComponent(ref)}/cancel/`,
    "Could not cancel the booking",
    {
      method: "POST",
      body: reason ? { reason } : undefined,
    }
  );

/** Carrier/admin. Mints the tracking number and opens the shipment. */
export const acceptBooking = (
  ref: string,
  trackingNumber?: string
): Promise<Booking> =>
  fetchMutation(
    `/logistics/bookings/${encodeURIComponent(ref)}/accept/`,
    "Could not accept the booking",
    {
      method: "POST",
      body: trackingNumber ? { tracking_number: trackingNumber } : undefined,
    }
  );

export const rejectBooking = (ref: string, reason?: string): Promise<Booking> =>
  fetchMutation(
    `/logistics/bookings/${encodeURIComponent(ref)}/reject/`,
    "Could not reject the booking",
    {
      method: "POST",
      body: reason ? { reason } : undefined,
    }
  );

// ---- Payments & invoices ---------------------------------------------------

/** Issues the invoice and returns the amount due plus bank details. */
export const checkout = (
  ref: string,
  fallback: Invoice | null
): Promise<RemoteResult<Invoice | null>> =>
  fetchRemote(
    `/logistics/bookings/${encodeURIComponent(ref)}/checkout`,
    fallback
  );

export const listInvoices = (
  fallback: Invoice[]
): Promise<RemoteResult<Invoice[]>> =>
  fetchRemote("/logistics/invoices/", fallback);

export const payBooking = (
  ref: string,
  method: "wallet" | "bank_transfer"
): Promise<{ booking_status: string; idempotent_replay: boolean }> =>
  fetchMutation(
    `/logistics/payments/${encodeURIComponent(ref)}/pay`,
    "Could not record the payment",
    {
      method: "POST",
      body: { method },
    }
  );

export const invoicePdfUrl = (ref: string) =>
  `/api/logistics/invoices/${encodeURIComponent(ref)}/pdf`;

// ---- Documents -------------------------------------------------------------

export const getDocuments = (
  ref: string,
  fallback: BookingDocumentHub
): Promise<RemoteResult<BookingDocumentHub>> =>
  fetchRemote(
    `/logistics/bookings/${encodeURIComponent(ref)}/documents/`,
    fallback
  );

/** Admin-only. `type` is vgm | si | hbl | eir | awb | invoice. */
export const issueDocument = (
  ref: string,
  type: string,
  fields?: Record<string, unknown>
): Promise<BookingDocument> =>
  fetchMutation(
    `/logistics/bookings/${encodeURIComponent(ref)}/documents/${type}/`,
    `Could not issue the ${type.toUpperCase()}`,
    fields ? { method: "POST", body: { fields } } : { method: "POST" }
  );

/**
 * Document PDFs need the platform's Authorization header, so they are proxied
 * through a route handler that attaches the session token server-side.
 * Returns null when the document has not been issued for the booking.
 */
export const fetchDocumentPdf = async (
  ref: string,
  type: string
): Promise<string | null> => {
  const url = `/api/logistics/bookings/${encodeURIComponent(ref)}/documents/${encodeURIComponent(type)}/pdf`;
  const resp = await fetch(url, { headers: { Accept: "application/pdf" } });
  if (!resp.ok) return null;
  return url;
};

/**
 * The booking-document endpoints are issue-only, so user file uploads go to the
 * platform's TradeDocument resource. Requires the user's id and a document type.
 */
export const uploadTradeDocument = (
  userId: string,
  documentType: string,
  file: File
): Promise<TradeDocumentUpload> => {
  const form = new FormData();
  form.append("user_id", userId);
  form.append("document_type", documentType);
  form.append("file", file);
  return fetchUpload(
    "/documents/trade-docs/",
    form,
    "Could not upload the document"
  );
};

// ---- Tracking --------------------------------------------------------------

export const trackShipment = (
  trackingId: string,
  fallback: Tracking | null
): Promise<RemoteResult<Tracking | null>> =>
  fetchRemote(
    `/shipments/tracking/${encodeURIComponent(trackingId)}/`,
    fallback
  );

// ---- Notifications ---------------------------------------------------------

export const listNotifications = (
  fallback: NotificationFeed
): Promise<RemoteResult<NotificationFeed>> =>
  fetchRemote("/logistics/notifications/", fallback);

export const markNotificationRead = (id: string): Promise<unknown> =>
  fetchMutation(
    `/logistics/notifications/${id}/read/`,
    "Could not mark the notification read"
  );

export const markAllNotificationsRead = (): Promise<{ marked_read: number }> =>
  fetchMutation(
    "/logistics/notifications/read-all/",
    "Could not mark notifications read"
  );

// ---- Reference & admin -----------------------------------------------------

export const getReferenceData = (
  fallback: ReferenceData
): Promise<RemoteResult<ReferenceData>> =>
  fetchRemote("/logistics/reference-data", fallback);

/** Lane with no published rate — routed to the enquiry pipeline. */
export const submitEnquiry = (payload: {
  origin_port: string;
  destination_port: string;
  commodity?: string;
  message?: string;
}): Promise<unknown> =>
  fetchMutation("/logistics/enquiries", "Could not submit the enquiry", {
    method: "POST",
    body: payload,
  });

export const getAdminMetrics = (
  fallback: AdminMetrics
): Promise<RemoteResult<AdminMetrics>> =>
  fetchRemote("/logistics/admin/metrics", fallback);

export type {
  AdminMetrics,
  AirBookingCreate,
  AppNotificationDto,
  Booking,
  BookingCreate,
  BookingDocument,
  BookingDocumentHub,
  Invoice,
  NotificationFeed,
  PublishedRate,
  Rate,
  RateCreate,
  ReferenceData,
  Tracking,
};
