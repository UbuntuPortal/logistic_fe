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
