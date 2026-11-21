// Wire types for the Ubuntu Logistics booking platform.
// Mirrors https://rootapi.ubuntuport.com/api/schema.yaml (OpenAPI 3.0.3).
// Every shape here is snake_case exactly as the platform serializes it —
// conversion into the camelCase store models happens in `adapters.ts`.

export interface PublishedRate {
  id: string;
  mode: "Sea" | "Air";
  carrier: string;
  carrier_name: string;
  pol: string;
  pol_code: string;
  pod: string;
  pod_code: string;
  container_type: string;
  /** Gross, marked-up price the customer pays. Decimal string. */
  price: string;
  currency: string;
  valid_from: string;
  valid_until: string;
  transit_days: number;
  days_until_expiry: number;
}

export type RateStatus =
  | "draft"
  | "pending"
  | "approved"
  | "rejected"
  | "expired";

/** Full rate — carrier/admin view, includes net rate and markup. */
export interface Rate extends PublishedRate {
  base_rate: string;
  status: RateStatus;
  effective_status?: string;
  markup_pct: string | null;
  markup_applied: boolean;
  markup_amount?: string;
  sell_rate?: string;
  published: boolean;
  /** True when the rate is approved, marked up, published and unexpired. */
  is_bookable?: boolean;
  source?: "manual" | "carrier_api" | "csv";
}

export interface RateCreate {
  carrier: string;
  mode?: "Sea" | "Air";
  pol: string;
  pol_code: string;
  pod: string;
  pod_code: string;
  container_type?: string;
  base_rate: string;
  valid_from: string;
  valid_until: string;
  transit_days?: number;
}

/**
 * A carrier's own rate submission. Deliberately has **no `carrier` field**: the
 * platform derives it from the token's `carrier_id` claim, and sending a
 * disagreeing one is refused with `"Carriers may only submit rates for
 * themselves."` (guide step 23).
 */
export type CarrierRateCreate = Omit<RateCreate, "carrier">;

export interface BookingCreate {
  /** id of a published rate */
  rate: string;
  containers: number;
  container_type?: string;
  commodity?: string;
  hs_code?: string;
  weight_kg?: string;
  volume_cbm?: string;
  etd?: string;
  eta?: string;
}

export type BookingStatus =
  | "PENDING RATE"
  | "PENDING MARKUP"
  | "PENDING QUOTATION"
  | "AWAITING PAYMENT"
  | "CONFIRMED"
  | "IN TRANSIT"
  | "AT PORT"
  | "DELIVERED"
  | "PENDING DOCS"
  | "LOADED"
  | "CANCELLED";

export interface BookingDocument {
  doc_type: string;
  doc_number: string | null;
  status: "missing" | "pending" | "complete" | "locked";
  pdf_url: string | null;
  version: number;
}

export interface Booking {
  ref: string;
  mode: "Sea" | "Air";
  status: BookingStatus | string;
  stage: number;
  stage_label: string;
  carrier: string | null;
  carrier_name: string | null;
  pol: string | null;
  pol_code: string | null;
  pod: string | null;
  pod_code: string | null;
  containers: number;
  container_type: string | null;
  commodity: string | null;
  base_freight: string;
  surcharges: string;
  markup_pct: string | null;
  markup_amount?: string;
  total: string;
  currency: string;
  payment_status: "unpaid" | "paid";
  tracking_id: string | null;
  documents: Partial<Record<string, string>>;
  etd: string | null;
  eta: string | null;
  created_at: string;
  /**
   * How far the booking has been handed to the carrier: 0 pending, 1 submitted,
   * 2 accepted. Returned by accept/reject and the booking detail; absent from
   * the list serialization on some rows, so optional.
   */
  carrier_submission_stage?: number | null;
  /** The carrier's Master Bill of Lading number, once supplied. */
  mbl_number?: string | null;
  /** Recorded by `POST …/reject/` (guide step 24). */
  cancellation_reason?: string | null;
  /**
   * UNVERIFIED — the guide does not name a shipper field on the booking
   * serializer. Rendered when present; the UI shows "—" otherwise rather than
   * inventing one.
   */
  shipper_name?: string | null;
}

export interface AirBookingCreate {
  rate: string;
  weight_kg: string;
  volume_cbm?: string;
  commodity?: string;
  pieces?: number;
}

export type InvoiceStatus = "pending" | "paid";

export interface Invoice {
  ref: string;
  booking_ref: string;
  amount: string;
  currency: string;
  status: InvoiceStatus;
  effective_status?: "pending" | "paid" | "overdue";
  issued_at: string | null;
  due_at: string | null;
  paid_at: string | null;
  pdf_url: string | null;
}

/**
 * `GET /logistics/bookings/{ref}/checkout` — the customer's real invoice for one
 * booking. This is a *different* shape from the invoice list: the reference is
 * `invoice_ref` (not `ref`), the amount is `amount_due` (not `amount`) and the
 * status is `invoice_status` (not `status`). The guide calls those three out as
 * traps (step 12); reading `amount` here silently yields `$0.00`.
 *
 * The call creates the invoice on first use, so the number is stable and finance
 * owns it — never invent one in the browser.
 */
export interface BookingCheckout {
  booking_ref: string;
  invoice_ref: string;
  currency: string;
  base_freight: string;
  surcharges: string;
  markup_pct: string;
  markup_amount: string;
  total: string;
  amount_due: string;
  payment_status: "unpaid" | "paid";
  invoice_status: "pending" | "paid";
  split?: { ubuntu_earns: string; carrier_receives: string };
  bank_transfer?: {
    bank: string;
    account: string;
    swift: string;
    reference: string;
  };
}

export interface BookingDocumentHub {
  booking_ref: string;
  unlocked: boolean;
  sequence: string[];
  documents: BookingDocument[];
}

export interface TimelineMilestone {
  milestone: string;
  reached: boolean;
  at: string | null;
}

export interface TrackingEvent {
  milestone: string;
  description: string;
  location: string;
  occurred_at: string;
}

export interface Tracking {
  tracking_id: string;
  status: "Pending" | "In Transit" | "Delivered" | "Cancelled";
  current_milestone: string | null;
  estimated_delivery: string | null;
  vessel_name: string | null;
  timeline: TimelineMilestone[];
  events: TrackingEvent[];
}

export interface AppNotificationDto {
  id: string;
  kind: string;
  title: string;
  body: string;
  href: string | null;
  read: boolean;
  created_at: string;
}

export interface NotificationFeed {
  unread: number;
  results: AppNotificationDto[];
}

export interface ReferenceData {
  ports: { code: string; name: string; country?: string; region?: string }[];
  airports: { code: string; name: string; country?: string }[];
  carriers: { code: string; name: string }[];
  container_types: { code: string; name: string }[];
  incoterms: string[];
  commodities: { code: string; name: string }[];
}

export interface AdminMetrics {
  total_bookings: number;
  active_carriers: number;
  pending_review: number;
  revenue_month: string;
}

/**
 * Row counts for the admin/carrier rate review-queue tabs, scoped server-side to
 * whoever is asking.
 *
 * UNVERIFIED SHAPE — read from the guide ("row counts for the review-queue
 * tabs"), not from a live response or the backend source. Confirm before a UI
 * depends on a specific key: only `all` and the `RateStatus` values are named
 * here, and the type is deliberately partial so an unexpected key does not break
 * the build.
 */
export interface RateCounts {
  all?: number;
  draft?: number;
  pending?: number;
  approved?: number;
  rejected?: number;
  expired?: number;
  published?: number;
}

/**
 * A sailing schedule row. `GET /logistics/schedules/`.
 *
 * A carrier receives its own schedules in every status (submitted, approved,
 * published, rejected); every other non-admin role receives published rows
 * only. Capacity, cutoff, rate and rejection fields arrived with the carrier
 * schedules/vessels addendum and need the matching backend migration, so they
 * are optional here.
 */
export interface Schedule {
  id: string;
  carrier: string;
  carrier_name: string;
  vessel: string;
  vessel_name: string;
  route: string;
  pol: string;
  pol_code: string;
  pod: string;
  pod_code: string;
  departure_date: string;
  arrival_date: string;
  transit_days: number;
  status: string;
  published: boolean;
  available_teu?: number | null;
  cutoff_date?: string | null;
  /** The carrier's own rate for the sailing, as a decimal string. */
  rate?: string | null;
  rejection_reason?: string | null;
}

/**
 * `POST /logistics/schedules/` — a carrier submits a sailing for admin review.
 * No `carrier` field: the server takes it from the token and checks that
 * `vessel` belongs to that carrier. It derives `route` and `transit_days`
 * when they are omitted. The response comes back with status `submitted`.
 */
export interface ScheduleCreate {
  vessel: string;
  pol: string;
  pol_code: string;
  pod: string;
  pod_code: string;
  departure_date: string;
  arrival_date: string;
  route?: string;
  transit_days?: number;
  available_teu?: number;
  cutoff_date?: string;
  rate?: string;
}

/**
 * A carrier's vessel. `GET /logistics/vessels/` answers with the caller's own
 * fleet. `DELETE /logistics/vessels/{id}/` deactivates (`is_active: false`);
 * the row stays so historical schedules keep their reference.
 */
export interface Vessel {
  id: string;
  name: string;
  imo?: string | null;
  vessel_type?: string | null;
  teu_capacity?: number | null;
  gross_tonnage?: number | null;
  flag_state?: string | null;
  year_built?: number | null;
  is_active: boolean;
  /** Present on the admin view (all carriers' vessels). */
  carrier?: string | null;
  carrier_name?: string | null;
}

/** `POST /logistics/vessels/` (all but `name` optional) and `PATCH .../{id}/`. */
export type VesselWrite = Partial<
  Omit<Vessel, "id" | "is_active" | "carrier_name">
>;

/**
 * `POST /logistics/schedules/{id}/decision/` (admin, ADM-08).
 *
 * OPEN CONTRACT ITEM: the route exists on the platform but the guide does not
 * give the body. It says decisions use the lowercase API statuses
 * (submitted → approved → published, or rejected with an optional reason), so
 * the target status is sent as `status` with an optional `reason`. Built in
 * one place (scheduleDecisionBody) so a correction is one edit.
 */
export type ScheduleDecision = "approved" | "rejected" | "published";

/**
 * A carrier record — used by the admin carrier list and the admin onboarding
 * stage. `GET /logistics/carriers/` (guide step 25: "a carrier sees its own
 * record only").
 *
 * UNVERIFIED SHAPE — the guide names the endpoint and the onboarding stage
 * vocabulary but not the field set. Only `id`, `name` and `stage` are treated as
 * guaranteed; everything else is optional so an absent field is a compile-time
 * concern rather than a runtime crash.
 */
export type CarrierStage =
  | "prospect"
  | "contacted"
  | "sba_signed"
  | "tech_setup"
  | "fulfilled"
  | "live";

export interface Carrier {
  id: string;
  name: string;
  stage: CarrierStage | string;
  code?: string;
  legal_name?: string | null;
  hq?: string | null;
  region?: string | null;
  scac?: string | null;
  email?: string | null;
  /** True when rates are pulled from the carrier's own API (guide §1.3, Door 2). */
  api_connected?: boolean;
  /**
   * `DELETE /logistics/carriers/{id}/` is a soft deactivation (ADM-07). The
   * flag's name is not in the guide; `is_active` is assumed and an absent
   * flag is treated as active.
   */
  is_active?: boolean;
}

/** `POST /logistics/carriers/` and `PATCH .../{id}/` (admin, ADM-07). */
export type CarrierWrite = Partial<
  Pick<
    Carrier,
    "name" | "code" | "legal_name" | "hq" | "region" | "scac" | "email"
  >
>;

/**
 * A markup rule. `CRUD /logistics/markup-policies/` (guide §1.3). Blank scope
 * fields mean "matches anything"; the most specific rule wins.
 *
 * UNVERIFIED SHAPE — the guide describes the scope fields and the 25% cap but
 * not the serialization. Confirm before relying on a specific key.
 */
export interface MarkupPolicy {
  id: string;
  carrier?: string | null;
  carrier_name?: string | null;
  pol_code?: string | null;
  pod_code?: string | null;
  /** Inert on the current backend — a `Rate` has no commodity field. */
  commodity?: string | null;
  /** Percentage as a decimal string, e.g. "12.5". */
  pct: string;
  priority?: number;
  active?: boolean;
}

export interface MarkupPolicyCreate {
  carrier?: string;
  pol_code?: string;
  pod_code?: string;
  commodity?: string;
  pct: string;
  priority?: number;
  active?: boolean;
}

/** One state change with its actor. `GET /logistics/audit-logs/`. */
export interface AuditLog {
  id: string;
  actor: string;
  action: string;
  target?: string | null;
  before?: unknown;
  after?: unknown;
  created_at: string;
}

/** Which channel a booking would be sent to the carrier over. */
export interface SubmissionRoute {
  route: "api" | "inttra" | "manual";
  reason?: string | null;
}

export interface TradeDocumentUpload {
  id: number;
  user_id: string;
  document_type: string;
  file: string;
  created_at: string;
  verified: boolean;
}

export interface ApiErrorBody {
  detail?: string;
  [field: string]: string[] | string | undefined;
}
