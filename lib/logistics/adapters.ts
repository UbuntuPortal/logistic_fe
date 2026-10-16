// Converts the platform's snake_case wire shapes into the camelCase models the
// ported components already speak, and back again.
//
// Money arrives as decimal strings ("2805.00") and the components do arithmetic
// on it (`baseFreight + surcharges + markup`), so every monetary field is
// parsed to a number exactly once, here. Same for counts and weights.

import type {
  BookingCheckout,
  BookingDocumentHub,
  Invoice,
  PublishedRate,
  Tracking,
} from "./api/contracts";
import type { Booking as BookingDto, Rate as RateDto } from "./api/contracts";
import type {
  AuditLog as AuditLogDto,
  Carrier as CarrierDto,
  MarkupPolicy as MarkupPolicyDto,
  Schedule as ScheduleDto,
} from "./api/contracts";

/** The platform's wire shapes, under the names the adapters and tests use. */
export type { BookingDto, RateDto };
import type {
  AdminCarrier,
  AuditLog,
  Booking,
  BookingStatus,
  DocType,
  MarkupPolicy,
  Payment,
  Rate,
  RateStatus,
  Schedule,
  Stage,
} from "./store";

/** "2805.00" | 2805 | null | undefined -> number */
export const money = (value: string | number | null | undefined): number => {
  if (value === null || value === undefined || value === "") return 0;
  const parsed = typeof value === "number" ? value : Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const num = (
  value: string | number | null | undefined,
  fallback = 0
): number => {
  if (value === null || value === undefined || value === "") return fallback;
  const parsed = typeof value === "number" ? value : Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

/** The store's ISO-8601 date convention: empty string when the platform sends null. */
export const isoDate = (value: string | Date | null | undefined): string =>
  value instanceof Date ? value.toISOString() : (value ?? "");

export const DOC_TYPES: DocType[] = [
  "VGM",
  "SI",
  "HBL",
  "EIR",
  "AWB",
  "Invoice",
];

const STAGE_LABELS: string[] = [
  "Booking Submitted",
  "Admin Approved",
  "Payment Received",
  "Carrier Submitted",
  "Carrier Accepted",
  "In Transit",
  "Delivered",
];

const clampStage = (stage: number): Stage =>
  Math.max(0, Math.min(10, Math.round(stage))) as Stage;

/**
 * The carrier-submission counter is 0–2 (pending, submitted, accepted). A
 * booking that has not reached this channel at all reports nothing, which the
 * store reads as "pending".
 */
const clampCarrierStage = (stage: number | null | undefined): 0 | 1 | 2 =>
  (stage === null || stage === undefined
    ? 0
    : Math.max(0, Math.min(2, Math.round(stage)))) as 0 | 1 | 2;

// ---- Bookings --------------------------------------------------------------

/**
 * The platform gives us a numeric `stage`; the store wants a Stage plus a
 * history log. We synthesise one history entry from the current stage so the
 * StageBar and the timeline have something coherent to render, and the stage
 * label keeps the store's own copy rather than the platform's string.
 */
export const bookingFromDto = (dto: BookingDto): Booking => {
  const stage = clampStage(dto.stage);
  const at = dto.created_at ?? new Date().toISOString();
  const paymentStatus: Booking["paymentStatus"] =
    dto.payment_status === "paid" ? "paid" : "unpaid";

  const documents = {} as Record<DocType, Booking["documents"][DocType]>;
  for (const doc of DOC_TYPES) documents[doc] = "locked";
  for (const [key, value] of Object.entries(dto.documents ?? {})) {
    const match = DOC_TYPES.find(d => d.toLowerCase() === key.toLowerCase());
    if (match) documents[match] = value as Booking["documents"][DocType];
  }

  const booking: Booking = {
    ref: dto.ref,
    mode: dto.mode === "Air" ? "Air" : "Sea",
    type: dto.commodity || (dto.mode === "Air" ? "Air Freight" : "Sea Freight"),
    carrierId: dto.carrier ?? "",
    carrierName: dto.carrier_name ?? "Unassigned",
    shipperEmail: "",
    shipperName: "",
    pol: dto.pol ?? dto.pol_code ?? "",
    polCode: dto.pol_code ?? "",
    pod: dto.pod ?? dto.pod_code ?? "",
    podCode: dto.pod_code ?? "",
    containers: num(dto.containers, 1),
    containerType: dto.container_type ?? "",
    baseFreight: money(dto.base_freight),
    surcharges: money(dto.surcharges),
    markupPct:
      dto.markup_pct === null || dto.markup_pct === undefined
        ? 0
        : num(dto.markup_pct),
    total: money(dto.total),
    status: (dto.status ?? "AWAITING PAYMENT") as BookingStatus,
    stage,
    stageHistory: [
      {
        stage,
        note: dto.stage_label || STAGE_LABELS[stage] || "Booking updated",
        at,
        by: "platform",
      },
    ],
    paymentStatus,
    eta: isoDate(dto.eta),
    etd: isoDate(dto.etd),
    createdAt: at,
    documents,
    trackingId: dto.tracking_id ?? undefined,
    commodity: dto.commodity ?? undefined,
    carrierSubmissionStage: clampCarrierStage(dto.carrier_submission_stage),
    mblNumber: dto.mbl_number ?? undefined,
  };

  return booking;
};

export const bookingsFromDtos = (dtos: BookingDto[]): Booking[] =>
  dtos.map(bookingFromDto);

// ---- Rates -----------------------------------------------------------------

const baseRateFromDto = (dto: RateDto | PublishedRate): number =>
  money((dto as RateDto).base_rate ?? dto.price);

export const rateFromDto = (
  dto: RateDto | PublishedRate,
  options: { adminView?: boolean; carrierView?: boolean } = {}
): Rate => {
  const full = dto as RateDto;
  const status = (full.status ?? "approved") as RateStatus;
  // A carrier view is still a "net rate visible" view — but only its own, and
  // never Ubuntu's margin.
  const netRateVisible = options.adminView || options.carrierView;

  return {
    id: dto.id,
    mode: dto.mode === "Air" ? "Air" : "Sea",
    pol: dto.pol ?? dto.pol_code ?? "",
    polCode: dto.pol_code ?? "",
    pod: dto.pod ?? dto.pod_code ?? "",
    podCode: dto.pod_code ?? "",
    carrierId: dto.carrier ?? "",
    carrierName: dto.carrier_name ?? "",
    containerType: dto.container_type ?? "",
    // Customers only ever see the gross price, so that is what we store as the
    // base rate. Admin and carrier views surface the net rate in metadata via
    // `netRate`.
    baseRate: baseRateFromDto(dto),
    currency: "USD",
    validFrom: isoDate(dto.valid_from),
    validUntil: isoDate(dto.valid_until),
    transitDays: num(dto.transit_days, 0),
    includedServices: [],
    status,
    effectiveStatus: full.effective_status,
    submittedBy: options.adminView ? "platform" : "",
    markupApplied: Boolean(full.markup_applied) || !netRateVisible,
    // Ubuntu's margin. A carrier view must not carry it, so this is omitted
    // rather than zeroed — zero would render as "0% markup", which is a lie.
    markupPct: options.carrierView
      ? undefined
      : full.markup_pct === null || full.markup_pct === undefined
        ? 0
        : num(full.markup_pct),
    createdAt: new Date().toISOString(),
    netRate: netRateVisible ? money(full.base_rate) : undefined,
    // The gross price encodes the margin, so a carrier view drops it too.
    sellRate: options.carrierView
      ? undefined
      : money(full.sell_rate ?? full.price),
    isBookable: Boolean(full.is_bookable),
    daysUntilExpiry: num(dto.days_until_expiry, 0),
    published: Boolean(full.published),
  };
};

export const ratesFromDtos = (dtos: RateDto[], adminView = false): Rate[] =>
  dtos.map(d => rateFromDto(d, { adminView }));

/**
 * A carrier's own rate, with Ubuntu's margin removed.
 *
 * `GET /logistics/rates/` returns the carrier's *own* net `base_rate` — which is
 * correct and is what they see — but it also returns `sell_rate` and
 * `markup_pct`, which are Ubuntu's margin and none of a carrier's business
 * (guide step 22). This is the single place that keeps them out of the store and
 * off the screen; `__tests__/carrier-rate.test.ts` fails if they reappear.
 *
 * Defence in depth: the server scopes the list to the carrier, and middleware
 * gates the route. This adapter is what stops a mis-scoped token from rendering
 * the margin.
 */
export const carrierRateFromDto = (dto: RateDto): Rate =>
  rateFromDto(dto, { carrierView: true });

export const carrierRatesFromDtos = (dtos: RateDto[]): Rate[] =>
  dtos.map(carrierRateFromDto);

// ---- Payments --------------------------------------------------------------

/**
 * The store's Payment model predates the platform and is unused by the ported
 * payment pages, which read `Invoice` directly. This exists only so an invoice
 * feed can be rendered with the store's shape if a component needs it.
 */
export const paymentsFromInvoices = (invoices: Invoice[]): Payment[] =>
  invoices.map(inv => ({
    id: inv.ref,
    ref: inv.ref,
    bookingRef: inv.booking_ref,
    amount: money(inv.amount),
    currency: "USD",
    status: inv.effective_status === "paid" ? "paid" : "pending",
    issuedAt: inv.issued_at ?? "",
    dueAt: inv.due_at ?? "",
    paidAt: inv.paid_at ?? undefined,
    pdfUrl: inv.pdf_url ?? undefined,
  }));

/**
 * `GET /logistics/bookings/{ref}/checkout` in the store's camelCase shape.
 *
 * The payment page renders money straight from this — the platform's numbers,
 * never a local surcharge table — so the field mapping lives in one place and is
 * unit-tested against the guide's example payload.
 */
export interface CheckoutView {
  bookingRef: string;
  invoiceRef: string;
  currency: string;
  baseFreight: number;
  surcharges: number;
  markupPct: number;
  markupAmount: number;
  total: number;
  amountDue: number;
  paymentStatus: "paid" | "unpaid";
  invoiceStatus: "pending" | "paid";
  ubuntuEarns?: number;
  carrierReceives?: number;
  bank?: { bank: string; account: string; swift: string; reference: string };
}

export const checkoutFromDto = (dto: BookingCheckout): CheckoutView => ({
  bookingRef: dto.booking_ref,
  invoiceRef: dto.invoice_ref,
  currency: dto.currency ?? "USD",
  baseFreight: money(dto.base_freight),
  surcharges: money(dto.surcharges),
  markupPct: num(dto.markup_pct, 0),
  markupAmount: money(dto.markup_amount),
  total: money(dto.total),
  amountDue: money(dto.amount_due),
  paymentStatus: dto.payment_status === "paid" ? "paid" : "unpaid",
  invoiceStatus: dto.invoice_status === "paid" ? "paid" : "pending",
  ubuntuEarns:
    dto.split?.ubuntu_earns === undefined
      ? undefined
      : money(dto.split.ubuntu_earns),
  carrierReceives:
    dto.split?.carrier_receives === undefined
      ? undefined
      : money(dto.split.carrier_receives),
  bank: dto.bank_transfer,
});

// ---- Documents -------------------------------------------------------------

export interface DocumentHub {
  bookingRef: string;
  unlocked: boolean;
  sequence: DocType[];
  documents: Record<DocType, Booking["documents"][DocType]>;
}

export const documentHubFromDto = (dto: BookingDocumentHub): DocumentHub => {
  const documents = {} as Record<DocType, Booking["documents"][DocType]>;
  for (const doc of DOC_TYPES) documents[doc] = "locked";

  const sequence: DocType[] = [];
  for (const entry of dto.documents ?? []) {
    const match = DOC_TYPES.find(
      d => d.toLowerCase() === String(entry.doc_type).toLowerCase()
    );
    if (!match) continue;
    documents[match] = entry.status as Booking["documents"][DocType];
    sequence.push(match);
  }

  return {
    bookingRef: dto.booking_ref,
    unlocked: Boolean(dto.unlocked),
    sequence: sequence.length ? sequence : DOC_TYPES.slice(0, 4),
    documents,
  };
};

// ---- Tracking --------------------------------------------------------------

/**
 * The ported Tracking component keeps its own shipment fixtures, so live
 * tracking is exposed as a normalised object that mirrors that shape. The page
 * decides whether to use it.
 */
export interface TrackingView {
  trackingId: string;
  status: Tracking["status"];
  currentMilestone: string;
  estimatedDelivery: string;
  vesselName: string;
  milestones: { name: string; reached: boolean; at: string }[];
  events: { date: string; text: string; location: string }[];
}

export const trackingFromDto = (dto: Tracking): TrackingView => ({
  trackingId: dto.tracking_id,
  status: dto.status,
  currentMilestone: dto.current_milestone ?? "",
  estimatedDelivery: isoDate(dto.estimated_delivery),
  vesselName: dto.vessel_name ?? "",
  milestones: (dto.timeline ?? []).map(m => ({
    name: m.milestone,
    reached: m.reached,
    at: isoDate(m.at),
  })),
  events: (dto.events ?? []).map(e => ({
    date: e.occurred_at,
    text: e.description,
    location: e.location,
  })),
});

// ---- Schedules -------------------------------------------------------------

export const scheduleFromDto = (dto: ScheduleDto): Schedule => ({
  id: dto.id,
  carrierId: dto.carrier,
  carrierName: dto.carrier_name,
  vesselId: dto.vessel,
  vesselName: dto.vessel_name,
  route: dto.route,
  pol: dto.pol,
  polCode: dto.pol_code,
  pod: dto.pod,
  podCode: dto.pod_code,
  departureDate: isoDate(dto.departure_date),
  arrivalDate: isoDate(dto.arrival_date),
  transitDays: num(dto.transit_days, 0),
  status: dto.status,
  published: Boolean(dto.published),
});

export const schedulesFromDtos = (dtos: ScheduleDto[]): Schedule[] =>
  dtos.map(scheduleFromDto);

/**
 * Vessels are not their own resource — the platform has no `/logistics/vessels/`.
 * A vessel is a field on a schedule row, so any "my vessels" list is a
 * de-duplicated view of the schedules. Never invent a vessel.
 */
export const vesselsFromSchedules = (
  schedules: Schedule[]
): { id: string; name: string; route: string; departures: number }[] => {
  const byId = new Map<
    string,
    { id: string; name: string; route: string; departures: number }
  >();
  for (const s of schedules) {
    if (!s.vesselName) continue;
    const key = s.vesselId || s.vesselName;
    const existing = byId.get(key);
    if (existing) existing.departures += 1;
    else
      byId.set(key, {
        id: key,
        name: s.vesselName,
        route: s.route,
        departures: 1,
      });
  }
  return [...byId.values()];
};

// ---- Carriers --------------------------------------------------------------

export const carrierFromDto = (dto: CarrierDto): AdminCarrier => ({
  id: dto.id,
  code: dto.code ?? dto.id,
  name: dto.name,
  stage: dto.stage,
  legalName: dto.legal_name ?? undefined,
  hq: dto.hq ?? undefined,
  region: dto.region ?? undefined,
  scac: dto.scac ?? undefined,
  email: dto.email ?? undefined,
  apiConnected: Boolean(dto.api_connected),
});

export const carriersFromDtos = (dtos: CarrierDto[]): AdminCarrier[] =>
  dtos.map(carrierFromDto);

// ---- Markup policies -------------------------------------------------------

export const markupPolicyFromDto = (dto: MarkupPolicyDto): MarkupPolicy => ({
  id: dto.id,
  carrier: dto.carrier ?? undefined,
  carrierName: dto.carrier_name ?? undefined,
  polCode: dto.pol_code ?? undefined,
  podCode: dto.pod_code ?? undefined,
  commodity: dto.commodity ?? undefined,
  pct: num(dto.pct, 0),
  priority: dto.priority,
  active: dto.active,
});

export const markupPoliciesFromDtos = (
  dtos: MarkupPolicyDto[]
): MarkupPolicy[] => dtos.map(markupPolicyFromDto);

// ---- Audit logs ------------------------------------------------------------

export const auditLogFromDto = (dto: AuditLogDto): AuditLog => ({
  id: dto.id,
  actor: dto.actor,
  action: dto.action,
  target: dto.target ?? undefined,
  before: dto.before,
  after: dto.after,
  createdAt: isoDate(dto.created_at),
});

export const auditLogsFromDtos = (dtos: AuditLogDto[]): AuditLog[] =>
  dtos.map(auditLogFromDto);
