"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  EMPTY_REFERENCE_DATA,
  type ReferenceCarrier,
  type ReferenceData,
} from "./reference";
import {
  useLogisticsSection,
  type LogisticsSection,
} from "./useLogisticsBasePath";

// ===== Booking =====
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

// 7-stage shipment tracker
export const STAGE_LABELS = [
  "Booking Submitted",
  "Admin Approved",
  "Payment Received",
  "Carrier Submitted",
  "Carrier Accepted",
  "In Transit",
  "Delivered",
] as const;
export type Stage = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type StageEvent = { stage: Stage; note: string; at: string; by: string };

export type Booking = {
  ref: string;
  mode: "Sea" | "Air";
  type: string;
  carrierId: string;
  carrierName: string;
  shipperEmail: string;
  shipperName: string;
  pol: string;
  polCode: string;
  pod: string;
  podCode: string;
  containers: number;
  containerType?: string;
  baseFreight: number;
  surcharges: number;
  markupPct: number;
  total: number;
  status: BookingStatus;
  stage: Stage;
  stageHistory: StageEvent[];
  paymentStatus: "unpaid" | "paid";
  eta: string;
  etd: string;
  createdAt: string;
  documents: Record<DocType, "missing" | "pending" | "complete" | "locked">;
  weightKg?: number;
  volumeCbm?: number;
  commodity?: string;
  hsCode?: string;
  trackingId?: string;
  carrierSubmissionStage?: 0 | 1 | 2;
  quotationType?: "instant" | "quotation";
  /** True when this booking was hydrated from the booking platform. */
  live?: boolean;
};

export type Payment = {
  id: string;
  ref: string;
  bookingRef: string;
  amount: number;
  currency: "USD";
  status: "paid" | "pending";
  issuedAt: string;
  dueAt: string;
  paidAt?: string;
  pdfUrl?: string;
};

export type DocType = "VGM" | "SI" | "HBL" | "EIR" | "AWB" | "Invoice";

// ===== Freight Rate =====
export type RateStatus =
  | "draft"
  | "pending"
  | "approved"
  | "rejected"
  | "expired";
export type Rate = {
  id: string;
  mode: "Sea" | "Air";
  pol: string;
  polCode: string;
  pod: string;
  podCode: string;
  carrierId: string;
  carrierName: string;
  carrierLogo?: string;
  containerType: string;
  baseRate: number;
  currency: "USD";
  validFrom: string; // yyyy-mm-dd
  validUntil: string;
  transitDays: number;
  includedServices: string[];
  status: RateStatus;
  submittedBy: string; // email
  markupApplied: boolean;
  /** Markup percentage the platform settled on (admin/carrier view only). */
  markupPct?: number;
  /** Absolute markup amount the platform settled on (admin/carrier view only). */
  markupAmount?: number;
  createdAt: string;
  aiFlag?: { severity: "ok" | "warn" | "risk"; reason: string };
  /** Admin/carrier view only — the platform's net rate behind the gross price. */
  netRate?: number;
  /** The gross price a customer pays. */
  sellRate?: number;
  daysUntilExpiry?: number;
  published?: boolean;
  live?: boolean;
};

// ===== Notifications =====
export type NotificationKind =
  | "markup_pending"
  | "booking_confirmed"
  | "carrier_accepted"
  | "schedule_submitted"
  | "schedule_approved"
  | "document_generated"
  | "payment_received"
  | "carrier_registered"
  | "vgm_accepted"
  | "rate_submitted"
  | "rate_approved"
  | "rate_expiring"
  | "stage_advanced"
  | "invoice_issued";

export type AppNotification = {
  id: string;
  kind: NotificationKind;
  audience: "cargo_owner" | "carrier" | "ubuntu_admin" | "forwarder";
  audienceTarget?: string;
  title: string;
  body: string;
  href?: string;
  read: boolean;
  createdAt: string;
};

export type Vessel = {
  id: string;
  carrierId: string;
  name: string;
  imo: string;
  type: "Container" | "RoRo" | "Tanker" | "Bulk";
  teu: number;
  flag: string;
  built: number;
  grt: number;
  status: "Active" | "Maintenance";
};

export type Schedule = {
  id: string;
  carrierId: string;
  vesselId: string;
  vesselName: string;
  polCode: string;
  podCode: string;
  etd: string;
  eta: string;
  availableTeu: number;
  cutoff: string;
  rate: number;
  status: "Draft" | "Submitted" | "Approved" | "Published" | "Rejected";
};

// ===== Seed helpers =====
const today = () => new Date().toISOString();
const futureDays = (n: number) =>
  new Date(Date.now() + n * 86400000).toISOString();
const dayOnly = (n: number) => futureDays(n).slice(0, 10);

export const mkBooking = (
  b: Omit<Booking, "stage" | "stageHistory" | "paymentStatus" | "trackingId"> &
    Partial<
      Pick<Booking, "stage" | "stageHistory" | "paymentStatus" | "trackingId">
    >
): Booking => ({
  stage: 0,
  stageHistory: [
    { stage: 0, note: "Booking submitted", at: b.createdAt, by: "system" },
  ],
  paymentStatus: "unpaid",
  trackingId: `TRK-${b.ref.split("-").pop()}`,
  ...b,
});

const seedBookings: Booking[] = [];

const seedVessels: Vessel[] = [
  {
    id: "v1",
    carrierId: "zim",
    name: "ZIM Sammy Ofer",
    imo: "9929429",
    type: "Container",
    teu: 16000,
    flag: "Israel",
    built: 2022,
    grt: 165000,
    status: "Active",
  },
  {
    id: "v2",
    carrierId: "zim",
    name: "ZIM Tarragona",
    imo: "9492192",
    type: "Container",
    teu: 4253,
    flag: "Israel",
    built: 2012,
    grt: 52000,
    status: "Active",
  },
  {
    id: "v3",
    carrierId: "zim",
    name: "ZIM Kingston",
    imo: "9501123",
    type: "Container",
    teu: 4253,
    flag: "Liberia",
    built: 2013,
    grt: 52000,
    status: "Active",
  },
  {
    id: "v4",
    carrierId: "zim",
    name: "ZIM Atlantic",
    imo: "9356781",
    type: "Container",
    teu: 2700,
    flag: "Malta",
    built: 2007,
    grt: 35000,
    status: "Active",
  },
  {
    id: "v5",
    carrierId: "zim",
    name: "ZIM Savannah",
    imo: "9356793",
    type: "Container",
    teu: 2700,
    flag: "Malta",
    built: 2008,
    grt: 35000,
    status: "Maintenance",
  },
];

const seedSchedules: Schedule[] = [
  {
    id: "s1",
    carrierId: "zim",
    vesselId: "v1",
    vesselName: "ZIM Sammy Ofer",
    polCode: "NGAPP",
    podCode: "NLRTM",
    etd: dayOnly(5),
    eta: dayOnly(39),
    availableTeu: 1400,
    cutoff: dayOnly(2),
    rate: 4253,
    status: "Published",
  },
  {
    id: "s2",
    carrierId: "zim",
    vesselId: "v2",
    vesselName: "ZIM Tarragona",
    polCode: "KEMBA",
    podCode: "DEHAM",
    etd: dayOnly(10),
    eta: dayOnly(40),
    availableTeu: 600,
    cutoff: dayOnly(7),
    rate: 4253,
    status: "Published",
  },
  {
    id: "s3",
    carrierId: "zim",
    vesselId: "v3",
    vesselName: "ZIM Kingston",
    polCode: "CNSHA",
    podCode: "NGAPP",
    etd: dayOnly(14),
    eta: dayOnly(50),
    availableTeu: 250,
    cutoff: dayOnly(11),
    rate: 4100,
    status: "Submitted",
  },
  {
    id: "s4",
    carrierId: "msc",
    vesselId: "msc-v1",
    vesselName: "MSC Loreto",
    polCode: "NLRTM",
    podCode: "USNYC",
    etd: dayOnly(3),
    eta: dayOnly(15),
    availableTeu: 900,
    cutoff: dayOnly(1),
    rate: 3500,
    status: "Published",
  },
];

const seedRates: Rate[] = [
  {
    id: "r1",
    mode: "Sea",
    pol: "Apapa (Lagos)",
    polCode: "NGAPP",
    pod: "Rotterdam",
    podCode: "NLRTM",
    carrierId: "msc",
    carrierName: "MSC",
    containerType: "40HC",
    baseRate: 4410,
    currency: "USD",
    validFrom: dayOnly(-10),
    validUntil: dayOnly(20),
    transitDays: 34,
    includedServices: ["POL THC", "Port of Origin", "Ocean Freight"],
    status: "approved",
    submittedBy: "admin",
    markupApplied: true,
    createdAt: futureDays(-10),
    aiFlag: {
      severity: "ok",
      reason: "Rate aligned with lane median ($4,380).",
    },
  },
  {
    id: "r2",
    mode: "Sea",
    pol: "Apapa (Lagos)",
    polCode: "NGAPP",
    pod: "Rotterdam",
    podCode: "NLRTM",
    carrierId: "cmacgm",
    carrierName: "CMA CGM",
    containerType: "40HC",
    baseRate: 4620,
    currency: "USD",
    validFrom: dayOnly(-5),
    validUntil: dayOnly(6),
    transitDays: 32,
    includedServices: ["POL THC", "Ocean Freight", "BAF"],
    status: "approved",
    submittedBy: "admin",
    markupApplied: true,
    createdAt: futureDays(-5),
    aiFlag: {
      severity: "warn",
      reason: "Rate expires in 6 days — schedule refresh.",
    },
  },
  {
    id: "r3",
    mode: "Sea",
    pol: "Apapa (Lagos)",
    polCode: "NGAPP",
    pod: "Rotterdam",
    podCode: "NLRTM",
    carrierId: "hapag",
    carrierName: "Hapag-Lloyd",
    containerType: "40HC",
    baseRate: 4250,
    currency: "USD",
    validFrom: dayOnly(-3),
    validUntil: dayOnly(27),
    transitDays: 30,
    includedServices: ["POL THC", "Port of Origin", "Ocean Freight", "ISPS"],
    status: "approved",
    submittedBy: "admin",
    markupApplied: true,
    createdAt: futureDays(-3),
  },
  {
    id: "r4",
    mode: "Sea",
    pol: "Mombasa",
    polCode: "KEMBA",
    pod: "Hamburg",
    podCode: "DEHAM",
    carrierId: "msc",
    carrierName: "MSC",
    containerType: "20GP",
    baseRate: 2100,
    currency: "USD",
    validFrom: dayOnly(-2),
    validUntil: dayOnly(28),
    transitDays: 28,
    includedServices: ["Ocean Freight", "POL THC"],
    status: "approved",
    submittedBy: "admin",
    markupApplied: true,
    createdAt: futureDays(-2),
  },
  {
    id: "r5",
    mode: "Sea",
    pol: "Shanghai",
    polCode: "CNSHA",
    pod: "Apapa (Lagos)",
    podCode: "NGAPP",
    carrierId: "zim",
    carrierName: "ZIM",
    containerType: "40HC",
    baseRate: 3980,
    currency: "USD",
    validFrom: dayOnly(-1),
    validUntil: dayOnly(45),
    transitDays: 36,
    includedServices: ["Ocean Freight", "BAF", "CAF"],
    status: "approved",
    submittedBy: "admin",
    markupApplied: true,
    createdAt: futureDays(-1),
  },
  {
    id: "r6",
    mode: "Sea",
    pol: "Apapa (Lagos)",
    polCode: "NGAPP",
    pod: "Rotterdam",
    podCode: "NLRTM",
    carrierId: "zim",
    carrierName: "ZIM",
    containerType: "40HC",
    baseRate: 4180,
    currency: "USD",
    validFrom: dayOnly(0),
    validUntil: dayOnly(60),
    transitDays: 34,
    includedServices: ["POL THC", "Ocean Freight"],
    status: "pending",
    submittedBy: "a.cohen@zim.com",
    markupApplied: false,
    createdAt: today(),
    aiFlag: { severity: "ok", reason: "Within ±5% of lane average." },
  },
];

const seedNotifications: AppNotification[] = [];

// Lightweight localStorage persistence (client-only)
const load = <T,>(key: string, fallback: T): T => {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

const STORE_KEY_PREFIX = "ubuntu_africa_logistics_store_v1";

/**
 * The provider is mounted per dashboard, so local bookings are scoped to the
 * section — a BCO and an FF user sharing a browser do not see each other's work.
 */
const storeKeyFor = (section: LogisticsSection) =>
  `${STORE_KEY_PREFIX}_${section.replace("/", "")}`;

// ===== Context =====
type StoreCtx = {
  section: LogisticsSection;
  bookings: Booking[];
  setBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
  notifications: AppNotification[];
  setNotifications: React.Dispatch<React.SetStateAction<AppNotification[]>>;
  vessels: Vessel[];
  setVessels: React.Dispatch<React.SetStateAction<Vessel[]>>;
  schedules: Schedule[];
  setSchedules: React.Dispatch<React.SetStateAction<Schedule[]>>;
  carriers: ReferenceCarrier[];
  setCarriers: React.Dispatch<React.SetStateAction<ReferenceCarrier[]>>;
  /** Platform-owned reference lists, hydrated from `/logistics/reference-data`. */
  reference: ReferenceData;
  setReference: React.Dispatch<React.SetStateAction<ReferenceData>>;
  rates: Rate[];
  setRates: React.Dispatch<React.SetStateAction<Rate[]>>;
  payments: Payment[];
  setPayments: React.Dispatch<React.SetStateAction<Payment[]>>;
  /** False while seed data is on screen because the platform was unreachable. */
  sample: Record<
    "bookings" | "rates" | "payments" | "notifications" | "schedules",
    boolean
  >;
  setSample: (
    k: "bookings" | "rates" | "payments" | "notifications" | "schedules",
    v: boolean
  ) => void;
  addBooking: (b: Booking) => void;
  addNotification: (
    n: Omit<AppNotification, "id" | "read" | "createdAt"> & {
      createdAt?: string;
    }
  ) => void;
  markRead: (id: string) => void;
  markAllRead: (audience?: AppNotification["audience"]) => void;
  applyMarkup: (ref: string, pct: number) => void;
  updateDocStatus: (
    ref: string,
    doc: DocType,
    status: Booking["documents"][DocType]
  ) => void;
  advanceStage: (ref: string, stage: Stage, note: string, by?: string) => void;
  markPaid: (ref: string) => void;
  addRate: (r: Omit<Rate, "id" | "createdAt">) => void;
  updateRate: (id: string, patch: Partial<Rate>) => void;
  deleteRate: (id: string) => void;
  approveRate: (id: string) => void;
  updateCarrierSubmission: (ref: string, stage: 0 | 1 | 2) => void;
  addCarrier: (c: ReferenceCarrier) => void;
};

const StoreContext = createContext<StoreCtx | null>(null);
let nextBookingSeq = 424;

type SampleKeys = StoreCtx["sample"];

const initialSample = (): SampleKeys => ({
  bookings: true,
  rates: true,
  payments: true,
  notifications: true,
  schedules: true,
});

export function DataStoreProvider({ children }: { children: ReactNode }) {
  const section = useLogisticsSection();
  const storeKey = storeKeyFor(section);

  const [bookings, setBookings] = useState<Booking[]>(() => {
    const saved = load<{ bookings?: Booking[] } | null>(storeKey, null);
    return saved?.bookings?.length ? saved.bookings : seedBookings;
  });
  const [notifications, setNotifications] =
    useState<AppNotification[]>(seedNotifications);
  const [vessels, setVessels] = useState<Vessel[]>(seedVessels);
  const [schedules, setSchedules] = useState<Schedule[]>(seedSchedules);
  const [carriers, setCarriers] = useState<ReferenceCarrier[]>(
    EMPTY_REFERENCE_DATA.carriers
  );
  const [reference, setReference] =
    useState<ReferenceData>(EMPTY_REFERENCE_DATA);
  const [rates, setRates] = useState<Rate[]>(seedRates);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [sample, setSampleState] = useState<SampleKeys>(initialSample);

  // Seed data is only ever shown as a fallback, so the store key is re-read
  // when the user crosses from one dashboard to another.
  useEffect(() => {
    const saved = load<{ bookings?: Booking[] } | null>(storeKey, null);
    setBookings(saved?.bookings?.length ? saved.bookings : seedBookings);
    setSampleState(initialSample());
  }, [storeKey]);

  useEffect(() => {
    try {
      window.localStorage.setItem(storeKey, JSON.stringify({ bookings }));
    } catch {
      /* storage unavailable */
    }
  }, [bookings, storeKey]);

  const setSample: StoreCtx["setSample"] = useCallback((k, v) => {
    setSampleState(prev => (prev[k] === v ? prev : { ...prev, [k]: v }));
  }, []);

  const addNotif: StoreCtx["addNotification"] = n =>
    setNotifications(prev => [
      {
        id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        read: false,
        createdAt: n.createdAt ?? new Date().toISOString(),
        ...n,
      },
      ...prev,
    ]);

  const value = useMemo<StoreCtx>(
    () => ({
      section,
      sample,
      setSample,
      bookings,
      setBookings,
      notifications,
      setNotifications,
      vessels,
      setVessels,
      schedules,
      setSchedules,
      carriers,
      setCarriers,
      reference,
      setReference,
      rates,
      setRates,
      payments,
      setPayments,
      addBooking: b => setBookings(prev => [b, ...prev]),
      addNotification: addNotif,
      markRead: id =>
        setNotifications(prev =>
          prev.map(n => (n.id === id ? { ...n, read: true } : n))
        ),
      markAllRead: audience =>
        setNotifications(prev =>
          prev.map(n =>
            audience
              ? n.audience === audience
                ? { ...n, read: true }
                : n
              : { ...n, read: true }
          )
        ),
      applyMarkup: (ref, pct) =>
        setBookings(prev =>
          prev.map(b => {
            if (b.ref !== ref) return b;
            const total =
              b.baseFreight +
              b.surcharges +
              Math.round(b.baseFreight * (pct / 100));
            const now = new Date().toISOString();
            const stageHistory = [
              ...b.stageHistory,
              {
                stage: 1 as Stage,
                note: `Markup ${pct}% applied — approved`,
                at: now,
                by: "admin",
              },
            ];
            return {
              ...b,
              markupPct: pct,
              total,
              status: "CONFIRMED" as BookingStatus,
              stage: 1 as Stage,
              stageHistory,
            };
          })
        ),
      updateDocStatus: (ref, doc, status) =>
        setBookings(prev =>
          prev.map(b =>
            b.ref === ref
              ? { ...b, documents: { ...b.documents, [doc]: status } }
              : b
          )
        ),
      advanceStage: (ref, stage, note, by = "admin") =>
        setBookings(prev =>
          prev.map(b => {
            if (b.ref !== ref) return b;
            const now = new Date().toISOString();
            const statusMap: Record<Stage, BookingStatus> = {
              0: "PENDING MARKUP",
              1: "CONFIRMED",
              2: "CONFIRMED",
              3: "CONFIRMED",
              4: "LOADED",
              5: "IN TRANSIT",
              6: "DELIVERED",
            };
            if (stage === 3) {
              addNotif({
                kind: "booking_confirmed",
                audience: "carrier",
                title: "New booking forwarded",
                body: `${ref} — ${b.pol} → ${b.pod} · awaiting your acceptance`,
                href: `${section}/bookings`,
              });
            }
            if (stage === 4) {
              addNotif({
                kind: "carrier_accepted",
                audience: "cargo_owner",
                audienceTarget: b.shipperEmail,
                title: "Carrier accepted your booking ✓",
                body: `${ref} — ${b.carrierName} confirmed`,
                href: `${section}/bookings/${ref}`,
              });
            }
            if (stage >= 5) {
              addNotif({
                kind: "stage_advanced",
                audience: "cargo_owner",
                audienceTarget: b.shipperEmail,
                title: `Shipment update: ${STAGE_LABELS[stage]}`,
                body: `${ref} — ${note}`,
                href: `${section}/bookings/${ref}`,
              });
            }
            return {
              ...b,
              stage,
              status: statusMap[stage],
              stageHistory: [...b.stageHistory, { stage, note, at: now, by }],
            };
          })
        ),
      markPaid: ref =>
        setBookings(prev =>
          prev.map(b => {
            if (b.ref !== ref) return b;
            return { ...b, paymentStatus: "paid" };
          })
        ),
      addRate: r =>
        setRates(prev => [
          { ...r, id: `r-${Date.now()}`, createdAt: new Date().toISOString() },
          ...prev,
        ]),
      updateRate: (id, patch) =>
        setRates(prev => prev.map(r => (r.id === id ? { ...r, ...patch } : r))),
      deleteRate: id => setRates(prev => prev.filter(r => r.id !== id)),
      approveRate: id =>
        setRates(prev =>
          prev.map(r =>
            r.id === id
              ? { ...r, status: "approved" as RateStatus, markupApplied: true }
              : r
          )
        ),
      updateCarrierSubmission: (ref, stage) =>
        setBookings(prev =>
          prev.map(b =>
            b.ref === ref ? { ...b, carrierSubmissionStage: stage } : b
          )
        ),
      addCarrier: c => setCarriers(prev => [c, ...prev]),
    }),
    [
      section,
      sample,
      bookings,
      notifications,
      vessels,
      schedules,
      carriers,
      reference,
      rates,
      payments,
      setSample,
    ]
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore() {
  const c = useContext(StoreContext);
  if (!c) throw new Error("useStore must be inside DataStoreProvider");
  return c;
}

export const nextBookingRef = () => {
  const ref = `UPE-2026-0${nextBookingSeq}`;
  nextBookingSeq += 1;
  return ref;
};

// ===== Helpers =====
export const rateExpiryTone = (
  validUntil: string
): "green" | "amber" | "red" => {
  const days = Math.round(
    (new Date(validUntil).getTime() - Date.now()) / 86400000
  );
  if (days < 0) return "red";
  if (days <= 14) return "amber";
  return "green";
};
export const daysUntil = (d: string) =>
  Math.round((new Date(d).getTime() - Date.now()) / 86400000);
