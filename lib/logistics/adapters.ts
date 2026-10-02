// Converts the platform's snake_case wire shapes into the camelCase models the
// ported components already speak, and back again.
//
// Money arrives as decimal strings ("2805.00") and the components do arithmetic
// on it (`baseFreight + surcharges + markup`), so every monetary field is
// parsed to a number exactly once, here. Same for counts and weights.

import type {
  BookingDocumentHub,
  Invoice,
  PublishedRate,
  Tracking,
} from "./api/contracts";
import type { Booking as BookingDto, Rate as RateDto } from "./api/contracts";

/** The platform's wire shapes, under the names the adapters and tests use. */
export type { BookingDto, RateDto };
import type {
  Booking,
  BookingStatus,
  DocType,
  Payment,
  Rate,
  RateStatus,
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
  Math.max(0, Math.min(6, Math.round(stage))) as Stage;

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
  options: { adminView?: boolean } = {}
): Rate => {
  const full = dto as RateDto;
  const status = (full.status ?? "approved") as RateStatus;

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
    // base rate. Admin views additionally surface the net rate in aiFlag-style
    // metadata via `netRate`.
    baseRate: baseRateFromDto(dto),
    currency: "USD",
    validFrom: isoDate(dto.valid_from),
    validUntil: isoDate(dto.valid_until),
    transitDays: num(dto.transit_days, 0),
    includedServices: [],
    status,
    submittedBy: options.adminView ? "platform" : "",
    markupApplied: Boolean(full.markup_applied) || !options.adminView,
    markupPct:
      full.markup_pct === null || full.markup_pct === undefined
        ? 0
        : num(full.markup_pct),
    createdAt: new Date().toISOString(),
    netRate: options.adminView ? money(full.base_rate) : undefined,
    sellRate: money(full.sell_rate ?? full.price),
    daysUntilExpiry: num(dto.days_until_expiry, 0),
    published: Boolean(full.published),
  };
};

export const ratesFromDtos = (dtos: RateDto[], adminView = false): Rate[] =>
  dtos.map(d => rateFromDto(d, { adminView }));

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
