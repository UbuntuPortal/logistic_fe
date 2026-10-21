"use client";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import {
  Ship,
  Search,
  Check,
  Loader2,
  Download,
  ArrowRight,
  ArrowLeft,
  Copy,
  Lock,
  CheckCircle2,
  FileCheck,
  Anchor,
  Clock,
  Zap,
  FileDown,
} from "lucide-react";
import { ProgressSteps } from "@/components/logistics/common/ProgressSteps";
import { StatusBadge } from "@/components/logistics/common/StatusBadge";
import { LiveDataBanner } from "@/components/logistics/common/LiveDataBanner";
import {
  PORT_REGIONS,
  portByCode,
  portsByRegion,
  portLabel,
  type ReferencePort,
} from "@/lib/logistics/reference";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { generateVGM } from "@/lib/logistics/pdf/vgm";
import { generateSI } from "@/lib/logistics/pdf/si";
import { generateHBL } from "@/lib/logistics/pdf/hbl";
import { generateEIR } from "@/lib/logistics/pdf/eir";
import {
  createBooking,
  submitEnquiry,
  LogisticsApiError,
} from "@/lib/logistics/services";
import { generateInvoice } from "@/lib/logistics/pdf/invoice";
import { usd } from "@/lib/logistics/format";
import { useStore, nextBookingRef, type Booking } from "@/lib/logistics/store";
import { bookingFromDto } from "@/lib/logistics/adapters";
import { useLogisticsUser } from "@/lib/logistics/useLogisticsUser";
import { useLogisticsBasePath } from "@/lib/logistics/useLogisticsBasePath";

const STEPS = [
  "Cargo & Route",
  "Carrier",
  "Verify & Quote",
  "Documents",
  "Journey",
];

export type CargoDetails = {
  pol: string;
  pod: string;
  date: string;
  container: string;
  count: number;
  commodity: string;
  weight: number;
  volume: number;
  shipper: string;
  consignee: string;
  notify: string;
  incoterms: string;
  hazardous: boolean;
  loc: boolean;
};

// Build a Booking-like object for PDF generators from local wizard state.
function toBooking(
  cargo: CargoDetails,
  carrier: QuotedCarrier | null,
  ports: ReferencePort[],
  ref?: string | null
): Booking {
  const polCode = cargo.pol.match(/\(([A-Z]{5})\)$/)?.[1] ?? "NGAPP";
  const podCode = cargo.pod.match(/\(([A-Z]{5})\)$/)?.[1] ?? "NLRTM";
  const polPort = portByCode(ports, polCode);
  const podPort = portByCode(ports, podCode);
  const price = (carrier?.price ?? 0) * (cargo.count ?? 1);
  const bookingRef = ref ?? "UPE-2026-DRAFT";
  return {
    ref: bookingRef,
    mode: "Sea",
    type: `FCL ${cargo.container}`,
    carrierId: carrier?.code ?? "",
    carrierName: carrier?.name ?? "",
    shipperEmail: "shipper@example.com",
    shipperName: cargo.shipper,
    pol: polPort?.name ?? cargo.pol,
    polCode,
    pod: podPort?.name ?? cargo.pod,
    podCode,
    containers: cargo.count,
    containerType: cargo.container,
    baseFreight: price,
    surcharges: 250,
    markupPct: 0,
    total: price + 250,
    status: "CONFIRMED",
    stage: 4,
    stageHistory: [],
    paymentStatus: "paid",
    trackingId: `TRK-${bookingRef.split("-").pop()}`,
    eta: "2026-08-18",
    etd: cargo.date ?? "2026-07-15",
    createdAt: new Date().toISOString(),
    documents: {
      VGM: "complete",
      SI: "complete",
      HBL: "complete",
      EIR: "complete",
      AWB: "locked",
      Invoice: "pending",
    },
    weightKg: cargo.weight,
    volumeCbm: cargo.volume,
    commodity: cargo.commodity,
    hsCode: cargo.commodity?.match(/\(([^)]+)\)/)?.[1] ?? "8471",
  };
}

export function ShippingFlow({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(0);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);
  const [cargo, setCargo] = useState({
    pol: "Apapa (Lagos) (NGAPP)",
    pod: "Rotterdam (NLRTM)",
    date: "2026-07-15",
    container: "40HC",
    count: 2,
    commodity: "Electronics (8471)",
    weight: 18500,
    volume: 62,
    shipper: "Lumos Trading Ltd.",
    consignee: "Eurosupply BV",
    notify: "Same as Consignee",
    incoterms: "FOB",
    hazardous: false,
    loc: false,
  });

  const [carrier, setCarrier] = useState<QuotedCarrier | null>(null);
  // Platform rate id for the chosen carrier/lane. Required to create a real
  // booking — the platform prices from the rate, so the client sends no money.
  const [rateId, setRateId] = useState<string | null>(null);

  return (
    <div className="flex max-h-[90vh] flex-col">
      <div className="border-b border-border bg-card px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-teal/10 text-teal">
            <Ship className="h-5 w-5" />
          </div>
          <div>
            <div className="text-lg font-bold text-foreground">
              Shipping Booking
            </div>
            <div className="text-xs text-muted-foreground">
              Step {step + 1} of {STEPS.length} · {STEPS[step]}
            </div>
          </div>
        </div>
        <div className="mt-5">
          <ProgressSteps steps={STEPS} current={step} />
        </div>
      </div>

      <div
        key={step}
        className="animate-step-in overflow-y-auto bg-surface px-6 py-6"
      >
        {step === 0 && <Step1Cargo cargo={cargo} setCargo={setCargo} />}
        {step === 1 && (
          <Step2Carrier
            carrier={carrier}
            setCarrier={setCarrier}
            cargo={cargo}
            onClose={onClose}
            setRateId={setRateId}
          />
        )}
        {step === 2 && (
          <Step3Verify
            cargo={cargo}
            carrier={carrier!}
            rateId={rateId}
            onProceed={() => setStep(3)}
            onBooked={ref => setConfirmedRef(ref)}
            onClose={onClose}
          />
        )}
        {step === 3 && (
          <Step4Documents
            cargo={cargo}
            carrier={carrier!}
            bookingRef={confirmedRef}
          />
        )}
        {step === 4 && <Step5Journey cargo={cargo} carrier={carrier!} />}
      </div>

      <div className="flex items-center justify-between border-t border-border bg-card px-6 py-4">
        <button
          onClick={() => (step === 0 ? onClose() : setStep(s => s - 1))}
          className="inline-flex items-center gap-1 rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted"
        >
          <ArrowLeft className="h-4 w-4" />
          {step === 0 ? "Cancel" : "Back"}
        </button>
        {step < 2 && (
          <button
            disabled={step === 1 && !carrier}
            onClick={() => setStep(s => s + 1)}
            className="inline-flex items-center gap-1 rounded-xl bg-purple-gradient px-5 py-2 text-sm font-semibold text-primary-foreground shadow-elevated transition disabled:opacity-50"
          >
            Continue
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
        {step === 4 && (
          <button
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-xl bg-success px-5 py-2 text-sm font-semibold text-success-foreground hover:opacity-90"
          >
            Done ✓
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- Step 1 ---------- */
function Step1Cargo({
  cargo,
  setCargo,
}: {
  cargo: CargoDetails;
  setCargo: (c: CargoDetails) => void;
}) {
  const { reference } = useStore();
  const set = <K extends keyof CargoDetails>(k: K, v: CargoDetails[K]) =>
    setCargo({ ...cargo, [k]: v });
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="Port of Loading">
          <PortSelect
            value={cargo.pol}
            onChange={v => set("pol", v)}
            ports={reference.ports}
          />
        </Field>
        <Field label="Port of Discharge">
          <PortSelect
            value={cargo.pod}
            onChange={v => set("pod", v)}
            ports={reference.ports}
          />
        </Field>
        <Field label="Departure Date">
          <input
            type="date"
            value={cargo.date}
            onChange={e => set("date", e.target.value)}
            className={inputCls}
          />
        </Field>
        <Field label="Container Type">
          <Select
            value={cargo.container}
            onChange={v => set("container", v)}
            options={reference.containerTypes.map(c => c.code)}
          />
        </Field>
        <Field label="# Containers">
          <input
            type="number"
            min={1}
            value={cargo.count}
            onChange={e => set("count", Number(e.target.value))}
            className={inputCls}
          />
        </Field>
        <Field label="Commodity">
          <Select
            value={cargo.commodity}
            onChange={v => set("commodity", v)}
            options={reference.commodities.map(c => c.name)}
          />
        </Field>
        <Field label="Weight (kg)">
          <input
            type="number"
            value={cargo.weight}
            onChange={e => set("weight", Number(e.target.value))}
            className={inputCls}
          />
        </Field>
        <Field label="Volume (CBM)">
          <input
            type="number"
            value={cargo.volume}
            onChange={e => set("volume", Number(e.target.value))}
            className={inputCls}
          />
        </Field>
        <Field label="Shipper">
          <input
            value={cargo.shipper}
            onChange={e => set("shipper", e.target.value)}
            className={inputCls}
          />
        </Field>
        <Field label="Consignee">
          <input
            value={cargo.consignee}
            onChange={e => set("consignee", e.target.value)}
            className={inputCls}
          />
        </Field>
        <Field label="Notify Party">
          <input
            value={cargo.notify}
            onChange={e => set("notify", e.target.value)}
            className={inputCls}
          />
        </Field>
        <Field label="Incoterms">
          <div className="flex flex-wrap gap-1.5">
            {reference.incoterms.map(t => (
              <button
                key={t}
                onClick={() => set("incoterms", t)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-semibold transition",
                  cargo.incoterms === t
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-primary/40"
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </Field>
      </div>
      <div className="flex flex-wrap gap-4 rounded-2xl border border-border bg-card p-4">
        <Checkbox
          checked={cargo.hazardous}
          onChange={v => set("hazardous", v)}
          label="Hazardous cargo (IMO/IMDG)"
        />
        <Checkbox
          checked={cargo.loc}
          onChange={v => set("loc", v)}
          label="Letter of Credit required"
        />
      </div>
    </div>
  );
}

/**
 * The wizard's carrier selection.
 *
 * Every field is copied from a published rate, so nothing here is invented:
 * `code`/`name` are the platform's carrier identity and `price`/`transit` are
 * the figures the platform issued for this lane. There is deliberately no
 * `score`, `status`, `region` or `api` field — those only ever came from the
 * local carrier file, and rendering them next to a real price would imply
 * platform data that does not exist.
 */
type QuotedCarrier = {
  code: string;
  name: string;
  price: number;
  transit: number;
  rateId: string;
};

/* ---------- Step 2 ---------- */
function Step2Carrier({
  carrier,
  setCarrier,
  cargo,
  onClose,
  setRateId,
}: {
  carrier: QuotedCarrier | null;
  setCarrier: (c: QuotedCarrier) => void;
  cargo: CargoDetails;
  onClose: () => void;
  setRateId: (id: string | null) => void;
}) {
  const { rates, sample } = useStore();
  const [q, setQ] = useState("");

  const polCode = cargo.pol.match(/\(([A-Z]{5})\)$/)?.[1] ?? "";
  const podCode = cargo.pod.match(/\(([A-Z]{5})\)$/)?.[1] ?? "";

  // The offline seed rates are invented figures, and the wizard's defaults are
  // exactly the seed lane (Apapa → Rotterdam, 40HC), so all four matched the
  // filter below and rendered as approved, selectable quotes with prices and
  // expiry dates. A notice alone is not enough here: selecting one fed a
  // fabricated total into step 3 and then a real booking. So while the rate list
  // is the fallback, this step offers nothing to select and Continue stays
  // disabled, because there is no platform-issued price to book against.
  const ratesAreSample = sample.rates;

  const laneRates = useMemo(
    () =>
      ratesAreSample
        ? []
        : rates.filter(
            r =>
              r.status === "approved" &&
              r.markupApplied &&
              r.polCode === polCode &&
              r.podCode === podCode &&
              r.mode === "Sea"
          ),
    [rates, polCode, podCode, ratesAreSample]
  );

  // The selectable list *is* the published rates for this lane. A carrier with
  // no published rate is not offered, because there is no platform-issued
  // figure to show or book against — previously such carriers were listed with
  // a locally invented price, which is the thing this step must never do.
  const quotes = useMemo<QuotedCarrier[]>(
    () =>
      laneRates
        .filter(r =>
          r.carrierName.toLowerCase().includes(q.trim().toLowerCase())
        )
        .map(r => ({
          code: r.carrierId,
          name: r.carrierName,
          price: r.baseRate,
          transit: r.transitDays,
          rateId: r.id,
        })),
    [laneRates, q]
  );

  const hasLaneRates = laneRates.length > 0;

  return (
    <div className="space-y-4 pb-20">
      <LiveDataBanner domain="rates" />
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Search carriers…"
            className="h-10 w-full rounded-xl border border-border bg-card pl-9 pr-3 text-sm outline-none focus:border-primary"
          />
        </div>
      </div>

      {ratesAreSample && (
        <div className="rounded-2xl border-2 border-dashed border-border bg-card p-6 text-center">
          <div className="mb-2 text-3xl">📡</div>
          <div className="font-bold text-foreground">
            Live rates unavailable
          </div>
          <p className="mb-4 mt-1 text-sm text-muted-foreground">
            The booking platform did not respond, so there are no real carrier
            rates for {polCode || "origin"} → {podCode || "destination"} to
            quote against. Sample figures exist for the rates browser, but they
            cannot be booked, so nothing is selectable here. Retry shortly, or
            send an enquiry and our team will respond within 4 hours.
          </p>
          <NoRateEnquiryForm
            pol={cargo.pol}
            pod={cargo.pod}
            onSubmit={onClose}
          />
        </div>
      )}

      {!ratesAreSample && !hasLaneRates && (
        <div className="rounded-2xl border-2 border-dashed border-border bg-card p-6 text-center">
          <div className="mb-2 text-3xl">🔍</div>
          <div className="font-bold text-foreground">
            No published rates for this lane
          </div>
          <p className="mb-4 mt-1 text-sm text-muted-foreground">
            {polCode || "Origin"} → {podCode || "Destination"} · Submit an
            enquiry and our team responds within 4 hours.
          </p>
          <NoRateEnquiryForm
            pol={cargo.pol}
            pod={cargo.pod}
            onSubmit={onClose}
          />
        </div>
      )}

      {hasLaneRates && quotes.length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-border bg-card p-6 text-center">
          <div className="font-bold text-foreground">No carrier matches</div>
          <p className="mt-1 text-sm text-muted-foreground">
            {laneRates.length} published rate
            {laneRates.length === 1 ? "" : "s"} on this lane, none matching
            &ldquo;{q}&rdquo;.
          </p>
        </div>
      )}

      {quotes.length > 0 && (
        <div className="grid gap-3 md:grid-cols-2">
          {quotes.map(c => {
            const rate = laneRates.find(r => r.id === c.rateId);
            const selected = carrier?.rateId === c.rateId;
            return (
              <button
                key={c.rateId}
                onClick={() => {
                  setCarrier(c);
                  setRateId(c.rateId);
                }}
                className={cn(
                  "group flex flex-col rounded-2xl border-2 bg-card p-4 text-left transition",
                  selected
                    ? "border-primary bg-primary/5 shadow-elevated"
                    : "border-border hover:border-primary/40"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-navy text-sm font-black text-white">
                    {c.code.slice(0, 3)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <div className="truncate text-base font-bold text-foreground">
                        {c.name}
                      </div>
                      <StatusBadge tone="green">Rate Available</StatusBadge>
                    </div>
                    {rate && (
                      <div className="mt-0.5 text-[11px] text-muted-foreground">
                        {rate.containerType} · {rate.mode}
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-black text-primary">
                      {usd(c.price)}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      / container
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Anchor className="h-3 w-3" />
                    {c.transit}d transit
                  </div>
                  {rate && (
                    <StatusBadge tone="teal">
                      Valid until {rate.validUntil}
                    </StatusBadge>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {carrier && (
        <div className="fixed bottom-20 left-1/2 z-10 flex w-[min(90%,520px)] -translate-x-1/2 items-center justify-between rounded-2xl bg-navy px-5 py-3 text-white shadow-elevated">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-success" />
            <div>
              <div className="text-xs text-white/60">Selected carrier</div>
              <div className="text-sm font-bold">
                {carrier.name} · {usd(carrier.price)}
              </div>
            </div>
          </div>
          <span className="text-xs text-white/60">Press Continue →</span>
        </div>
      )}
    </div>
  );
}

function NoRateEnquiryForm({
  pol,
  pod,
  onSubmit,
}: {
  pol: string;
  pod: string;
  onSubmit: () => void;
}) {
  const { addNotification } = useStore();
  const [email, setEmail] = useState("");
  const [containers, setContainers] = useState("1");
  const [notes, setNotes] = useState("");
  const [sending, setSending] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await submitEnquiry({
        origin_port: pol,
        destination_port: pod,
        message: `${containers} container(s) · From: ${email}${notes ? ` · ${notes}` : ""}`,
      });
      toast.success(
        "Enquiry sent to support@ubuntuport.com · We'll respond within 4 hours"
      );
    } catch (err) {
      const message =
        err instanceof LogisticsApiError
          ? err.message
          : "Enquiry could not be submitted";
      toast.error(message);
      setSending(false);
      return;
    }
    addNotification({
      kind: "markup_pending",
      audience: "ubuntu_admin",
      title: "New rate enquiry",
      body: `No rate found: ${pol} → ${pod} · ${containers} containers · From: ${email}${notes ? ` · ${notes}` : ""}`,
      href: "/admin/rates",
    });
    setSending(false);
    onSubmit();
  };
  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-sm space-y-3 text-left"
    >
      <input
        value={email}
        onChange={e => setEmail(e.target.value)}
        placeholder="Your email"
        type="email"
        required
        className={inputCls}
      />
      <input
        value={containers}
        onChange={e => setContainers(e.target.value)}
        placeholder="Number of containers"
        type="number"
        min="1"
        className={inputCls}
      />
      <textarea
        value={notes}
        onChange={e => setNotes(e.target.value)}
        placeholder="Commodity, weight, special requirements…"
        className={cn(inputCls, "h-16 py-2")}
      />
      <button
        type="submit"
        disabled={sending}
        className="w-full rounded-xl bg-purple-gradient py-2.5 text-sm font-bold text-white shadow-elevated disabled:opacity-60"
      >
        {sending ? "Sending…" : "Submit Enquiry → support@ubuntuport.com"}
      </button>
    </form>
  );
}

/* ---------- Step 3 ---------- */
function Step3Verify({
  cargo,
  carrier,
  rateId,
  onClose,
  onBooked,
}: {
  cargo: CargoDetails;
  carrier: QuotedCarrier;
  rateId: string | null;
  onProceed: () => void;
  onClose: () => void;
  onBooked?: (ref: string) => void;
}) {
  const { addBooking, addNotification, reference } = useStore();
  const { user } = useLogisticsUser();
  const router = useRouter();
  const basePath = useLogisticsBasePath();

  const [paymentDone, setPaymentDone] = useState(false);
  const [adminApproved, setAdminApproved] = useState(false);
  const [availabilityChecked, setAvailabilityChecked] = useState(false);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    if (paymentDone && !availabilityChecked) {
      const t = setTimeout(() => setAvailabilityChecked(true), 2000);
      return () => clearTimeout(t);
    }
  }, [paymentDone, availabilityChecked]);

  const base = carrier.price * cargo.count;
  const thcOrigin = 220;
  const thcDest = 240;
  const blFee = 65;
  const isps = 45;
  const baf = Math.round(base * 0.04);
  const caf = Math.round(base * 0.015);
  const surcharges = thcOrigin + thcDest + blFee + isps + baf + caf;
  const total = base + surcharges;

  const makeBooking = (
    status: Booking["status"],
    quotationType: "instant" | "quotation",
    paymentStatus: "unpaid" | "paid"
  ): Booking => {
    const ref = nextBookingRef();
    const polCode = cargo.pol.match(/\(([A-Z]{5})\)$/)?.[1] ?? "NGAPP";
    const podCode = cargo.pod.match(/\(([A-Z]{5})\)$/)?.[1] ?? "NLRTM";
    const polPort = portByCode(reference.ports, polCode);
    const podPort = portByCode(reference.ports, podCode);
    return {
      ref,
      mode: "Sea",
      type: `FCL ${cargo.container}`,
      carrierId: carrier.code,
      carrierName: carrier.name,
      shipperEmail: user?.email ?? "shipper@example.com",
      shipperName: cargo.shipper,
      pol: polPort?.name ?? cargo.pol,
      polCode,
      pod: podPort?.name ?? cargo.pod,
      podCode,
      containers: cargo.count,
      containerType: cargo.container,
      baseFreight: base,
      surcharges,
      markupPct: 0,
      total,
      status,
      stage: 0,
      stageHistory: [
        {
          stage: 0,
          note: "Booking submitted",
          at: new Date().toISOString(),
          by: user?.email ?? "system",
        },
      ],
      paymentStatus,
      trackingId: `TRK-${ref.split("-").pop()}`,
      eta: new Date(Date.now() + carrier.transit * 86400000)
        .toISOString()
        .slice(0, 10),
      etd: cargo.date,
      createdAt: new Date().toISOString(),
      documents: {
        VGM: "locked",
        SI: "locked",
        HBL: "locked",
        EIR: "locked",
        AWB: "locked",
        Invoice: "pending",
      },
      weightKg: cargo.weight,
      volumeCbm: cargo.volume,
      commodity: cargo.commodity,
      hsCode: cargo.commodity?.match(/\(([^)]+)\)/)?.[1] ?? "8471",
      carrierSubmissionStage: 0,
      quotationType,
    };
  };

  const handleGetQuotation = () => {
    const b = makeBooking("PENDING QUOTATION", "quotation", "unpaid");
    addBooking(b);
    try {
      generateInvoice(b);
    } catch {}
    addNotification({
      kind: "invoice_issued",
      audience: "ubuntu_admin",
      title: "New quotation request",
      body: `${b.shipperName} requested quotation ${b.ref} — ${carrier.name} · ${cargo.pol} → ${cargo.pod}`,
      href: "/admin/bookings",
    });
    toast.success("Quotation sent to your email · View in Payments & Invoices");
    onClose();
    router.push(`${basePath}/payments`);
  };

  const handleBookInstantly = async () => {
    setBooking(true);
    // Prefer the platform: it snapshots the price from the rate server-side, so
    // the client sends no money fields. Without a rate id (lane resolved from
    // mock carriers only) we fall back to a locally-created record.
    let live: Booking | null = null;
    if (rateId) {
      try {
        const dto = await createBooking({
          rate: rateId,
          containers: cargo.count,
          container_type: cargo.container,
          commodity: cargo.commodity,
          weight_kg: String(cargo.weight ?? ""),
          volume_cbm: String(cargo.volume ?? ""),
          etd: cargo.date || undefined,
        });
        live = bookingFromDto(dto);
        addBooking(live);
      } catch (err) {
        const message =
          err instanceof LogisticsApiError
            ? err.message
            : "Could not reach the booking platform";
        toast.error(message);
        setBooking(false);
        return;
      }
    }
    const b = live ?? makeBooking("AWAITING PAYMENT", "instant", "unpaid");
    if (!live) {
      addBooking(b);
      toast.warning(
        "Saved locally — no published rate on this lane to book against"
      );
    }
    onBooked?.(b.ref);
    addNotification({
      kind: "markup_pending",
      audience: "ubuntu_admin",
      title: "New instant booking",
      body: `${b.ref} — ${b.shipperName} awaiting payment · ${usd(total)}`,
      href: "/admin/bookings",
    });
    toast.success("Booking created — proceed to payment");
    setBooking(false);
    onClose();
    router.push(`${basePath}/payments/${b.ref}`);
  };

  const handleDownloadQuote = () => {
    const b = makeBooking("PENDING QUOTATION", "quotation", "unpaid");
    try {
      generateInvoice(b);
      toast.success("Quotation downloaded");
    } catch {
      toast.error("Unable to generate PDF");
    }
  };

  const checks = [
    {
      id: "rate",
      label: "Rate Verified",
      description: `${carrier.name} rate confirmed for this lane`,
      done: true,
    },
    {
      id: "payment",
      label: "Payment Status",
      description: paymentDone
        ? "Payment received and confirmed"
        : "Payment required to proceed",
      done: paymentDone,
      pending: !paymentDone,
    },
    {
      id: "availability",
      label: "Container Availability",
      description: !paymentDone
        ? "Checked after payment"
        : availabilityChecked
          ? "Containers confirmed with carrier"
          : "Checking availability with carrier…",
      done: paymentDone && availabilityChecked,
      loading: paymentDone && !availabilityChecked,
    },
    {
      id: "cutoff",
      label: "Cutoff Date",
      description: "Vessel cutoff is still open",
      done: paymentDone,
      pending: !paymentDone,
    },
    {
      id: "confirmed",
      label: "Booking Confirmed",
      description: adminApproved
        ? "Admin confirmed your booking"
        : "Awaiting admin approval",
      done: adminApproved,
      pending: !adminApproved,
    },
  ];

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* Verification checklist */}
      <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
        <div className="flex items-center gap-2">
          <FileCheck className="h-5 w-5 text-primary" />
          <div className="font-bold text-foreground">Booking Verification</div>
        </div>
        <div className="mt-4 space-y-2">
          {checks.map(c => (
            <div
              key={c.id}
              className={cn(
                "flex items-start justify-between gap-3 rounded-lg border px-3 py-2.5",
                c.done
                  ? "border-success/30 bg-success/5"
                  : c.loading
                    ? "border-primary/30 bg-primary/5"
                    : c.pending
                      ? "border-warning/30 bg-warning/5"
                      : "border-border bg-surface"
              )}
            >
              <div className="min-w-0">
                <div className="text-sm font-semibold text-foreground">
                  {c.label}
                </div>
                <div
                  className={cn(
                    "text-[11px]",
                    c.pending ? "text-warning" : "text-muted-foreground"
                  )}
                >
                  {c.description}
                </div>
              </div>
              <div className="shrink-0">
                {c.loading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                ) : c.done ? (
                  <Check className="h-4 w-4 text-success" />
                ) : c.pending ? (
                  <Clock className="h-4 w-4 text-warning" />
                ) : (
                  <span className="text-xs text-muted-foreground">—</span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Dev simulate controls */}
        {process.env.NODE_ENV !== "production" && (
          <div className="mt-4 flex flex-wrap gap-2 rounded-xl border border-dashed border-border bg-surface/50 p-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Dev
            </span>
            <button
              onClick={() => setPaymentDone(true)}
              className="rounded-md bg-muted px-2 py-0.5 text-[10px] font-semibold hover:bg-muted/70"
            >
              Mark as Paid
            </button>
            <button
              onClick={() => setAdminApproved(true)}
              className="rounded-md bg-muted px-2 py-0.5 text-[10px] font-semibold hover:bg-muted/70"
            >
              Admin Approved
            </button>
          </div>
        )}
      </div>

      {/* Summary + Actions */}
      <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
        <div className="font-bold text-foreground">Booking Summary</div>
        <div className="mt-3 space-y-1.5 text-sm">
          <Row k="Carrier" v={carrier.name} />
          <Row k="Route" v={`${cargo.pol} → ${cargo.pod}`} />
          <Row k="Containers" v={`${cargo.count} × ${cargo.container}`} />
          <Row k="Transit" v={`${carrier.transit} days`} />
        </div>
        <div className="mt-4 space-y-1 border-t border-border pt-3 text-sm">
          <Row k="Base Freight" v={usd(base)} />
          <Row k="THC Origin" v={usd(thcOrigin)} />
          <Row k="THC Destination" v={usd(thcDest)} />
          <Row k="B/L Fee" v={usd(blFee)} />
          <Row k="ISPS" v={usd(isps)} />
          <Row k="BAF" v={usd(baf)} />
          <Row k="CAF" v={usd(caf)} />
        </div>
        <div className="mt-3 flex items-end justify-between border-t border-border pt-3">
          <span className="text-xs uppercase tracking-wider text-muted-foreground">
            Total
          </span>
          <span className="text-3xl font-black text-primary">{usd(total)}</span>
        </div>
        <p className="mt-2 text-[10px] italic text-muted-foreground">
          * Final total may vary slightly based on admin review.
        </p>

        <button
          onClick={handleDownloadQuote}
          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-sm font-semibold text-foreground hover:bg-muted"
        >
          <FileDown className="h-4 w-4" /> Download Quotation (UNPAID)
        </button>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            onClick={handleGetQuotation}
            className="rounded-xl border-2 border-primary bg-card px-3 py-3 text-sm font-bold text-primary hover:bg-primary/5"
          >
            <div className="flex items-center justify-center gap-1.5">
              <Download className="h-4 w-4" /> Get Quotation
            </div>
            <div className="mt-0.5 text-[10px] font-normal text-muted-foreground">
              By email · Pay later
            </div>
          </button>
          <button
            onClick={handleBookInstantly}
            disabled={booking}
            className="rounded-xl bg-purple-gradient px-3 py-3 text-sm font-bold text-white shadow-elevated hover:opacity-95 disabled:opacity-60"
          >
            <div className="flex items-center justify-center gap-1.5">
              {booking ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Zap className="h-4 w-4" />
              )}
              {booking ? "Booking…" : "Book Instantly"}
            </div>
            <div className="mt-0.5 text-[10px] font-normal opacity-80">
              {rateId
                ? "Pay now · Immediate"
                : "No published rate on this lane"}
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Step 4 documents ---------- */
function Step4Documents({
  cargo,
  carrier,
  bookingRef,
}: {
  cargo: CargoDetails;
  carrier: QuotedCarrier;
  bookingRef?: string | null;
}) {
  const { bookings } = useStore();
  const basePath = useLogisticsBasePath();
  const booking = bookingRef ? bookings.find(b => b.ref === bookingRef) : null;
  const paymentDone = booking?.paymentStatus === "paid";

  const [vgmDone, setVgmDone] = useState(false);
  const [siDone, setSiDone] = useState(false);
  const [hblDone, setHblDone] = useState(false);
  const [eirDone, setEirDone] = useState(false);
  const [showJourney, setShowJourney] = useState(false);

  if (!paymentDone) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
        <div className="grid h-16 w-16 place-items-center rounded-2xl bg-warning/10 text-warning">
          <Lock className="h-8 w-8" />
        </div>
        <div className="text-lg font-bold text-foreground">
          Payment Required
        </div>
        <p className="max-w-sm text-sm text-muted-foreground">
          Complete payment to unlock your shipment documents.
          {bookingRef && (
            <>
              {" "}
              Your booking reference is{" "}
              <span className="font-mono font-bold text-primary">
                {bookingRef}
              </span>
              .
            </>
          )}
        </p>
        {bookingRef && (
          <a
            href={`${basePath}/payments/${bookingRef}`}
            className="inline-flex items-center gap-2 rounded-xl bg-purple-gradient px-6 py-3 text-sm font-bold text-white shadow-elevated hover:opacity-95"
          >
            Complete Payment <ArrowRight className="h-4 w-4" />
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-lg font-bold text-foreground">Documents Hub</div>
          <div className="text-xs text-muted-foreground">
            Complete each document in sequence to release the next stage.
          </div>
        </div>
        <button
          onClick={() => setShowJourney(true)}
          className="inline-flex items-center gap-1 rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold hover:bg-muted"
        >
          Journey Overview <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <VGMCard
        done={vgmDone}
        setDone={setVgmDone}
        cargo={cargo}
        carrier={carrier}
        bookingRef={bookingRef}
      />
      <SICard
        locked={!vgmDone}
        done={siDone}
        setDone={setSiDone}
        cargo={cargo}
        carrier={carrier}
        bookingRef={bookingRef}
      />
      <HBLCard
        locked={!siDone}
        done={hblDone}
        setDone={setHblDone}
        cargo={cargo}
        carrier={carrier}
        bookingRef={bookingRef}
      />
      <EIRCard
        locked={!hblDone}
        done={eirDone}
        setDone={setEirDone}
        cargo={cargo}
        carrier={carrier}
        bookingRef={bookingRef}
      />

      <p className="rounded-xl border border-dashed border-border bg-card/50 p-3 text-center text-xs italic text-muted-foreground">
        Documents are essential for smooth and secure shipment processing.
      </p>

      <Dialog open={showJourney} onOpenChange={setShowJourney}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Journey Overview</DialogTitle>
          </DialogHeader>
          <JourneyDetails cargo={cargo} carrier={carrier} />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DocCard({
  icon,
  title,
  subtitle,
  locked,
  done,
  children,
}: {
  icon: string;
  title: string;
  subtitle: string;
  locked?: boolean;
  done?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border bg-card shadow-card transition",
        locked ? "border-border opacity-60" : "border-border",
        done && "border-success/40"
      )}
    >
      <button
        disabled={locked}
        onClick={() => setOpen(o => !o)}
        className="flex w-full items-center justify-between px-5 py-4 text-left"
      >
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "grid h-11 w-11 place-items-center rounded-xl text-xl",
              done ? "bg-success/10" : "bg-primary/10"
            )}
          >
            {locked ? <Lock className="h-5 w-5 text-muted-foreground" /> : icon}
          </div>
          <div>
            <div className="font-bold text-foreground">{title}</div>
            <div className="text-xs text-muted-foreground">{subtitle}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {done && <StatusBadge tone="green">Completed</StatusBadge>}
          {!done && !locked && (
            <StatusBadge tone="purple">Action Needed</StatusBadge>
          )}
          {locked && <StatusBadge tone="slate">Locked</StatusBadge>}
        </div>
      </button>
      {open && !locked && (
        <div className="animate-step-in border-t border-border bg-surface p-5">
          {children}
        </div>
      )}
    </div>
  );
}

function VGMCard({
  done,
  setDone,
  cargo,
  carrier,
  bookingRef,
}: {
  done: boolean;
  setDone: (v: boolean) => void;
  cargo: CargoDetails;
  carrier: QuotedCarrier | null;
  bookingRef?: string | null;
}) {
  const { reference } = useStore();
  const [cw, setCw] = useState(cargo.weight);
  const [dw, setDw] = useState(80);
  const [tw, setTw] = useState(3800);
  const total = cw + dw + tw;
  const [ack, setAck] = useState(false);
  return (
    <DocCard
      icon="⚖️"
      title="VGM — Verified Gross Mass"
      subtitle="Submit certified container weight"
      done={done}
    >
      {done ? (
        <div className="space-y-3">
          <div className="rounded-xl bg-success/10 p-4 text-sm font-semibold text-success">
            ✓ VGM successfully submitted ({total.toLocaleString()} kg)
          </div>
          <button
            onClick={() => {
              generateVGM(
                toBooking(cargo, carrier, reference.ports, bookingRef)
              );
              toast.success("VGM certificate downloaded");
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-muted"
          >
            <Download className="h-4 w-4" /> Download VGM Certificate
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Cargo Weight (kg)">
              <input
                type="number"
                value={cw}
                onChange={e => setCw(+e.target.value)}
                className={inputCls}
              />
            </Field>
            <Field label="Dunnage Weight (kg)">
              <input
                type="number"
                value={dw}
                onChange={e => setDw(+e.target.value)}
                className={inputCls}
              />
            </Field>
            <Field label="Tare Weight (kg)">
              <input
                type="number"
                value={tw}
                onChange={e => setTw(+e.target.value)}
                className={inputCls}
              />
            </Field>
            <Field label="Container Type">
              <input value={cargo.container} readOnly className={inputCls} />
            </Field>
            <Field label="Incoterms">
              <div className="flex gap-1.5">
                {["FOB", "CIF"].map(t => (
                  <Checkbox
                    key={t}
                    checked={cargo.incoterms === t}
                    label={t}
                    onChange={() => {}}
                  />
                ))}
              </div>
            </Field>
            <Field label="Total VGM (auto)">
              <input
                value={`${total.toLocaleString()} kg`}
                readOnly
                className={cn(inputCls, "font-bold text-primary")}
              />
            </Field>
            <Field label="Shipper Name">
              <input defaultValue={cargo.shipper} className={inputCls} />
            </Field>
            <Field label="Authorized Person">
              <input defaultValue="A. Okonkwo" className={inputCls} />
            </Field>
            <Field label="Commodity">
              <input defaultValue={cargo.commodity} className={inputCls} />
            </Field>
            <Field label="HS Code">
              <input defaultValue="8517.62.00" className={inputCls} />
            </Field>
            <Field label="Hazardous (IMO)">
              <div className="flex gap-3 pt-2 text-sm">
                <label className="flex items-center gap-1">
                  <input type="radio" name="imo" /> Yes
                </label>
                <label className="flex items-center gap-1">
                  <input type="radio" name="imo" defaultChecked /> No
                </label>
              </div>
            </Field>
          </div>
          <Checkbox
            checked={ack}
            onChange={setAck}
            label="I declare that the above information is true and accurate per SOLAS VI/2 regulations."
          />
          <button
            disabled={!ack}
            onClick={() => {
              setDone(true);
              toast.success("VGM submitted successfully");
            }}
            className="rounded-xl bg-purple-gradient px-5 py-2 text-sm font-semibold text-primary-foreground shadow-elevated disabled:opacity-50"
          >
            Confirm & Submit VGM
          </button>
        </div>
      )}
    </DocCard>
  );
}

function SICard({
  locked,
  done,
  setDone,
  cargo,
  carrier,
  bookingRef,
}: {
  locked: boolean;
  done: boolean;
  setDone: (v: boolean) => void;
  cargo: CargoDetails;
  carrier: QuotedCarrier;
  bookingRef?: string | null;
}) {
  const { reference } = useStore();
  return (
    <DocCard
      icon="📋"
      title="SI — Shipping Instructions"
      subtitle="Finalize commercial & cargo details"
      locked={locked}
      done={done}
    >
      {done ? (
        <div className="space-y-3">
          <div className="rounded-xl bg-success/10 p-4 text-sm font-semibold text-success">
            ✓ Shipping Instructions finalized
          </div>
          <button
            onClick={() => {
              generateSI(
                toBooking(cargo, carrier, reference.ports, bookingRef)
              );
              toast.success("SI downloaded");
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-muted"
          >
            <Download className="h-4 w-4" /> Download SI
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <Section title="Parties">
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Shipper">
                <input defaultValue={cargo.shipper} className={inputCls} />
              </Field>
              <Field label="Consignee">
                <input defaultValue={cargo.consignee} className={inputCls} />
              </Field>
              <Field label="Notify Party">
                <input defaultValue={cargo.notify} className={inputCls} />
              </Field>
            </div>
          </Section>
          <Section title="Vessel & Route">
            <div className="grid gap-3 sm:grid-cols-4">
              <Field label="Vessel">
                <input defaultValue="MV Atlantic Pearl" className={inputCls} />
              </Field>
              <Field label="Voyage">
                <input defaultValue="V.245E" className={inputCls} />
              </Field>
              <Field label="POL">
                <input defaultValue={cargo.pol} className={inputCls} />
              </Field>
              <Field label="POD">
                <input defaultValue={cargo.pod} className={inputCls} />
              </Field>
            </div>
          </Section>
          <Section title="Commercial">
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Freight Charges">
                <input defaultValue="Prepaid" className={inputCls} />
              </Field>
              <Field label="Declared Value (USD)">
                <input defaultValue="125,000" className={inputCls} />
              </Field>
              <Field label="Insurance">
                <input defaultValue="Included" className={inputCls} />
              </Field>
            </div>
          </Section>
          <Section title="Cargo">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Marks & Numbers">
                <input defaultValue="LMT/2026/0419" className={inputCls} />
              </Field>
              <Field label="Gross Weight (kg)">
                <input defaultValue={cargo.weight} className={inputCls} />
              </Field>
              <Field label="Description of Goods">
                <textarea
                  defaultValue={`${cargo.count} × ${cargo.container} STC ${cargo.commodity}`}
                  className={cn(inputCls, "h-20")}
                />
              </Field>
              <Field label="CBM">
                <input defaultValue={cargo.volume} className={inputCls} />
              </Field>
            </div>
          </Section>
          <Section title="Authentication">
            <Checkbox
              checked
              label="I confirm the above instructions reflect the agreed contract terms."
              onChange={() => {}}
            />
          </Section>
          <button
            onClick={() => {
              setDone(true);
              toast.success("Shipping Instructions finalized");
            }}
            className="rounded-xl bg-purple-gradient px-5 py-2 text-sm font-semibold text-primary-foreground shadow-elevated"
          >
            Finalize Shipping Instructions
          </button>
        </div>
      )}
    </DocCard>
  );
}

function HBLCard({
  locked,
  done,
  setDone,
  cargo,
  carrier,
  bookingRef,
}: {
  locked: boolean;
  done: boolean;
  setDone: (v: boolean) => void;
  cargo: CargoDetails;
  carrier: QuotedCarrier;
  bookingRef?: string | null;
}) {
  const { reference } = useStore();
  return (
    <DocCard
      icon="📄"
      title="HBL — House Bill of Lading"
      subtitle="Generate and lock final shipment doc"
      locked={locked}
      done={done}
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-border bg-card p-4 text-sm">
          <div className="mb-3 flex items-center justify-between">
            <div className="font-black tracking-wider text-navy">
              HOUSE BILL OF LADING
            </div>
            <div className="text-xs text-muted-foreground">
              No. HBL-UPE-2026-0419
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <KV k="Shipper" v={cargo.shipper} />
            <KV k="Consignee" v={cargo.consignee} />
            <KV k="Notify" v={cargo.notify} />
            <KV k="Carrier" v={carrier.name} />
            <KV k="Vessel/Voyage" v="MV Atlantic Pearl / V.245E" />
            <KV k="POL → POD" v={`${cargo.pol} → ${cargo.pod}`} />
            <KV k="Containers" v={`${cargo.count} × ${cargo.container}`} />
            <KV k="Gross Weight" v={`${cargo.weight.toLocaleString()} kg`} />
            <KV k="Volume" v={`${cargo.volume} CBM`} />
            <KV k="Freight" v={usd(carrier.price * cargo.count)} />
          </div>
        </div>
        {done ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 rounded-xl border border-success/40 bg-success/10 p-4 text-sm font-semibold text-success">
              <Lock className="h-4 w-4" />
              HBL successfully generated. Shipment is now locked. No further
              edits allowed.
            </div>
            <button
              onClick={() => {
                generateHBL(
                  toBooking(cargo, carrier, reference.ports, bookingRef)
                );
                toast.success("HBL downloaded");
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-muted"
            >
              <Download className="h-4 w-4" /> Download HBL
            </button>
          </div>
        ) : (
          <button
            onClick={() => {
              setDone(true);
              toast.success("HBL generated — shipment locked");
            }}
            className="rounded-xl bg-purple-gradient px-5 py-2 text-sm font-semibold text-primary-foreground shadow-elevated"
          >
            Generate HBL
          </button>
        )}
      </div>
    </DocCard>
  );
}

function EIRCard({
  locked,
  done,
  setDone,
  cargo,
  carrier,
  bookingRef,
}: {
  locked: boolean;
  done: boolean;
  setDone: (v: boolean) => void;
  cargo: CargoDetails;
  carrier: QuotedCarrier | null;
  bookingRef?: string | null;
}) {
  const { reference } = useStore();
  const [success, setSuccess] = useState(false);
  return (
    <DocCard
      icon="📦"
      title="EIR — Equipment Interchange Receipt"
      subtitle="Final container handover proof"
      locked={locked}
      done={done}
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-border bg-card p-4 text-sm">
          <div className="mb-3 flex items-center justify-between">
            <div className="font-black tracking-wider text-navy">
              EQUIPMENT INTERCHANGE RECEIPT
            </div>
            <div className="text-xs text-muted-foreground">EIR-2026-0419</div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <KV k="Container No" v="MSCU-7245189" />
            <KV k="Interchange" v="Gate-In" />
            <KV k="Date / Time" v="2026-07-14 09:42 WAT" />
            <KV k="Customer" v={cargo.shipper} />
            <KV
              k="Size / Type / Condition"
              v={`${cargo.container} / Dry / Sound`}
            />
            <KV k="Consignee" v={cargo.consignee} />
            <KV k="Vehicle" v="LSR-441-XA" />
            <KV k="Vessel / Voyage" v="MV Atlantic Pearl / V.245E" />
          </div>
        </div>
        {done ? (
          <button
            onClick={() => {
              generateEIR(
                toBooking(cargo, carrier, reference.ports, bookingRef)
              );
              toast.success("EIR downloaded");
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-muted"
          >
            <Download className="h-4 w-4" /> Download EIR
          </button>
        ) : (
          <button
            onClick={() => {
              setDone(true);
              setSuccess(true);
            }}
            className="rounded-xl bg-success px-5 py-2 text-sm font-semibold text-success-foreground"
          >
            Submit EIR
          </button>
        )}
        <Dialog open={success} onOpenChange={setSuccess}>
          <DialogContent className="max-w-sm text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-success/15 text-success">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <div className="mt-3 text-lg font-bold">
              EIR Submitted Successfully
            </div>
            <p className="text-sm text-muted-foreground">
              You may now proceed with container stuffing.
            </p>
            <button
              onClick={() => setSuccess(false)}
              className="mt-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              Continue
            </button>
          </DialogContent>
        </Dialog>
      </div>
    </DocCard>
  );
}

/* ---------- Step 5 journey ---------- */
function Step5Journey({
  cargo,
  carrier,
}: {
  cargo: CargoDetails;
  carrier: QuotedCarrier;
}) {
  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-success/30 bg-success/10 p-4">
        <div className="flex items-center gap-2 text-sm font-bold text-success">
          <Lock className="h-4 w-4" /> HBL locked · shipment moving to execution
        </div>
      </div>
      <JourneyDetails cargo={cargo} carrier={carrier} />
    </div>
  );
}

function JourneyDetails({
  cargo,
  carrier,
}: {
  cargo: CargoDetails;
  carrier: QuotedCarrier;
}) {
  const trackId = "UPE-2026-0419-HL";
  const stages = [
    "Booked",
    "Gate-In",
    "Loaded",
    "Sailed",
    "Arrived",
    "Delivered",
  ];
  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="font-bold text-foreground">Automated Checks</div>
          <ul className="mt-3 space-y-2 text-sm">
            {[
              "MBL Uploaded",
              "Shipper / Consignee Aligned",
              "Container & Seal Match",
              "Weight Tolerance Verified",
            ].map(c => (
              <li key={c} className="flex items-center gap-2">
                <Check className="h-4 w-4 text-success" /> {c}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="font-bold text-foreground">Shipment Details</div>
          <div className="mt-3 space-y-1.5 text-sm">
            <Row k="UPE No" v="UPE-2026-0419" />
            <Row k="Container No" v="MSCU-7245189" />
            <Row k="Vessel / Voyage" v="MV Atlantic Pearl / V.245E" />
            <Row k="Carrier" v={carrier.name} />
            <Row k="Route" v={`${cargo.pol} → ${cargo.pod}`} />
          </div>
        </div>
      </div>
      <div className="rounded-2xl border border-success/30 bg-card p-5">
        <div className="font-bold text-foreground">Delivery Timeline</div>
        <div className="mt-5">
          <ProgressSteps steps={stages} current={stages.length - 1} />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">
            Tracking ID
          </div>
          <div className="font-mono text-lg font-bold text-primary">
            {trackId}
          </div>
        </div>
        <button
          onClick={() => {
            navigator.clipboard.writeText(trackId);
            toast.success("Tracking ID copied");
          }}
          className="inline-flex items-center gap-1 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold hover:bg-muted"
        >
          <Copy className="h-3.5 w-3.5" /> Copy
        </button>
      </div>
      <p className="text-center text-xs italic text-muted-foreground">
        Tracking info and telex release sent to shipper and consignee.
      </p>
    </div>
  );
}

/* ---------- shared bits ---------- */
const inputCls =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  );
}
function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className={inputCls}
    >
      {options.map(o => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );
}
function Checkbox({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-foreground">
      <input
        type="checkbox"
        checked={checked}
        onChange={e => onChange(e.target.checked)}
        className="h-4 w-4 accent-[color:var(--primary)]"
      />
      <span>{label}</span>
    </label>
  );
}
function Row({ k, v }: { k: string; v: string | number }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{k}</span>
      <span className="font-semibold text-foreground">{v}</span>
    </div>
  );
}
function KV({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {k}
      </div>
      <div className="text-sm font-semibold text-foreground">{v}</div>
    </div>
  );
}

function PortSelect({
  value,
  onChange,
  ports,
}: {
  value: string;
  onChange: (v: string) => void;
  ports: ReferencePort[];
}) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className={inputCls}
    >
      {PORT_REGIONS.map(region => (
        <optgroup key={region} label={region}>
          {(portsByRegion(ports).get(region) ?? []).map(p => {
            const label = portLabel(p);
            return (
              <option key={p.code} value={label}>
                {p.flag} {label}
              </option>
            );
          })}
        </optgroup>
      ))}
    </select>
  );
}
function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
        {title}
      </div>
      {children}
    </div>
  );
}
