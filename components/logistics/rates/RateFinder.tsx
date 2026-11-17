"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Ship,
  Plane,
  Filter,
  Download,
  Anchor,
  ArrowRight,
  Send,
  Loader2,
} from "lucide-react";
import {
  useStore,
  nextBookingRef,
  rateExpiryTone,
  daysUntil,
  type Booking,
  type Stage,
} from "@/lib/logistics/store";
import { useLogisticsUser } from "@/lib/logistics/useLogisticsUser";
import { useLogisticsBasePath } from "@/lib/logistics/useLogisticsBasePath";
import {
  PORT_REGIONS,
  portByCode,
  portsByRegion,
  type ReferencePort,
} from "@/lib/logistics/reference";
import { usd } from "@/lib/logistics/format";
import { StatusBadge } from "@/components/logistics/common/StatusBadge";
import { LiveDataBanner } from "@/components/logistics/common/LiveDataBanner";
import { bookingFromDto, rateFromDto } from "@/lib/logistics/adapters";
import {
  createBooking,
  searchRates,
  LogisticsApiError,
} from "@/lib/logistics/services";
import { cn } from "@/lib/utils";

/** The platform's search endpoint sorts by price or transit only — never rating. */
type SortBy = "transit" | "price";

export default function RateFinder() {
  const { rates, setRates, setSample, addBooking, addNotification, reference } =
    useStore();
  const { user } = useLogisticsUser();
  const base = useLogisticsBasePath();
  const router = useRouter();

  const [mode, setMode] = useState<"Sea" | "Air">("Sea");
  const [pol, setPol] = useState("NGAPP");
  const [pod, setPod] = useState("NLRTM");
  const [loading, setLoading] = useState(false);
  const [carrierFilter, setCarrierFilter] = useState("All");
  const [containerType, setContainerType] = useState("All");
  const [maxPrice, setMaxPrice] = useState(15000);
  const [maxTransit, setMaxTransit] = useState(60);
  const [services, setServices] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortBy>("price");
  const [containers, setContainers] = useState(1);
  const [submitting, setSubmitting] = useState<string | null>(null);

  // Lane search against the platform. Seed rates are kept as the fallback so
  // the page still shows something when the endpoint is unreachable.
  useEffect(() => {
    let alive = true;
    setLoading(true);
    searchRates([], { pol_code: pol, pod_code: pod, mode })
      .then(({ data, sample }) => {
        if (!alive) return;
        if (sample || data.length === 0) {
          // Nothing published for this lane — fall back to the seeded lane.
          setSample("rates", true);
          return;
        }
        setRates(data.map(dto => ({ ...rateFromDto(dto), live: true })));
        setSample("rates", false);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [pol, pod, mode, setRates, setSample]);

  const matches = useMemo(() => {
    const filtered = rates.filter(
      r =>
        r.status === "approved" &&
        daysUntil(r.validUntil) >= 0 &&
        r.mode === mode &&
        r.polCode === pol &&
        r.podCode === pod &&
        (carrierFilter === "All" || r.carrierId === carrierFilter) &&
        (containerType === "All" || r.containerType === containerType) &&
        r.baseRate <= maxPrice &&
        r.transitDays <= maxTransit &&
        (services.length === 0 ||
          services.every(s => r.includedServices.includes(s)))
    );
    return filtered
      .map(r => ({ ...r, booked: false }))
      .sort((a, b) =>
        sortBy === "price"
          ? a.baseRate - b.baseRate
          : a.transitDays - b.transitDays
      );
  }, [
    rates,
    mode,
    pol,
    pod,
    carrierFilter,
    containerType,
    maxPrice,
    maxTransit,
    services,
    sortBy,
  ]);

  const request = async (rateId: string) => {
    const r = rates.find(x => x.id === rateId)!;

    // A live rate books against the platform, which snapshots the price
    // server-side. A seeded rate has no platform id, so it falls back to a
    // local record so the rest of the flow stays demoable.
    if (r.live) {
      setSubmitting(rateId);
      try {
        const dto = await createBooking({
          rate: r.id,
          containers,
          container_type: r.containerType,
        });
        const booking = bookingFromDto(dto);
        addBooking(booking);
        toast.success(`Booking ${booking.ref} created — proceed to payment`);
        router.push(`${base}/payments/${booking.ref}`);
        return;
      } catch (err) {
        toast.error(
          err instanceof LogisticsApiError
            ? err.message
            : "Could not reach the booking platform"
        );
        return;
      } finally {
        setSubmitting(null);
      }
    }

    const ref = nextBookingRef();
    const baseFreight = r.baseRate * containers;
    const now = new Date().toISOString();
    const booking: Booking = {
      ref,
      mode: r.mode,
      type: `${r.mode === "Sea" ? "FCL " : ""}${r.containerType}`,
      carrierId: r.carrierId,
      carrierName: r.carrierName,
      shipperEmail: user?.email ?? "user@ubuntuport.com",
      shipperName: user?.company || user?.name || "Ubuntu Africa",
      pol: r.pol,
      polCode: r.polCode,
      pod: r.pod,
      podCode: r.podCode,
      containers,
      containerType: r.containerType,
      baseFreight,
      surcharges: 505,
      markupPct: 5,
      total: baseFreight + 505 + Math.round(baseFreight * 0.05),
      status: "AWAITING PAYMENT",
      stage: 0 as Stage,
      stageHistory: [
        {
          stage: 0 as Stage,
          note: `Requested via published rate ${r.id}`,
          at: now,
          by: user?.email ?? "user",
        },
      ],
      paymentStatus: "unpaid",
      eta: new Date(Date.now() + r.transitDays * 86400000)
        .toISOString()
        .slice(0, 10),
      etd: new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10),
      createdAt: now,
      documents: {
        VGM: "locked",
        SI: "locked",
        HBL: "locked",
        EIR: "locked",
        AWB: "locked",
        Invoice: "locked",
      },
      trackingId: `TRK-${ref.split("-").pop()}`,
      commodity: "Electronics",
      hsCode: "8471",
    };
    addBooking(booking);
    addNotification({
      kind: "markup_pending",
      audience: "ubuntu_admin",
      title: "Booking submitted",
      body: `${ref} — ${r.pol} → ${r.pod} · ${r.carrierName} awaits markup`,
      href: "/admin/bookings",
    });
    toast.success(`Booking ${ref} submitted for review`);
    router.push(`${base}/bookings/${ref}`);
  };

  const exportCsv = () => {
    const header =
      "Carrier,POL,POD,Container,Rate USD,Transit days,Valid until";
    const lines = matches.map(
      r =>
        `${r.carrierName},${r.polCode},${r.podCode},${r.containerType},${r.baseRate},${r.transitDays},${r.validUntil}`
    );
    const blob = new Blob([[header, ...lines].join("\n")], {
      type: "text/csv",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rates-${pol}-${pod}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Exported to CSV");
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 lg:px-8">
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Shipments / Rates
        </div>
        <h1 className="mt-1 text-2xl font-black text-foreground">
          Find & Book a Rate
        </h1>
        <p className="text-sm text-muted-foreground">
          Live carrier rates on your exact lane — request in one click.
        </p>
      </div>

      <LiveDataBanner domain="rates" />

      <div className="flex gap-2">
        {(["Sea", "Air"] as const).map(m => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-bold transition",
              mode === m
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground"
            )}
          >
            {m === "Sea" ? (
              <Ship className="h-4 w-4" />
            ) : (
              <Plane className="h-4 w-4" />
            )}{" "}
            {m} Freight
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
        {/* Filters */}
        <aside className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-card">
          <div className="flex items-center gap-2 text-sm font-black text-foreground">
            <Filter className="h-4 w-4" /> Filters
          </div>

          <Group label="Port of Loading">
            <PortSel value={pol} onChange={setPol} ports={reference.ports} />
          </Group>
          <Group label="Port of Discharge">
            <PortSel value={pod} onChange={setPod} ports={reference.ports} />
          </Group>
          <Group label="Container">
            <select
              value={containerType}
              onChange={e => setContainerType(e.target.value)}
              className={inp}
            >
              <option value="All">All types</option>
              {["20GP", "40GP", "40HC", "45HC", "20RF", "40RF", "LCL"].map(
                c => (
                  <option key={c}>{c}</option>
                )
              )}
            </select>
          </Group>
          <Group label="# containers">
            <input
              type="number"
              min={1}
              value={containers}
              onChange={e => setContainers(Math.max(1, Number(e.target.value)))}
              className={inp}
            />
          </Group>
          <Group label={`Max rate: ${usd(maxPrice)}`}>
            <input
              type="range"
              min={500}
              max={15000}
              step={100}
              value={maxPrice}
              onChange={e => setMaxPrice(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </Group>
          <Group label={`Max transit: ${maxTransit} days`}>
            <input
              type="range"
              min={5}
              max={60}
              value={maxTransit}
              onChange={e => setMaxTransit(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </Group>
          <Group label="Carrier">
            <select
              value={carrierFilter}
              onChange={e => setCarrierFilter(e.target.value)}
              className={inp}
            >
              <option value="All">All carriers</option>
              {reference.carriers.map(c => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </Group>
          <Group label="Included services">
            <div className="flex flex-wrap gap-1">
              {[
                "POL THC",
                "Port of Origin",
                "Ocean Freight",
                "BAF",
                "ISPS",
              ].map(s => (
                <button
                  key={s}
                  onClick={() =>
                    setServices(cur =>
                      cur.includes(s) ? cur.filter(x => x !== s) : [...cur, s]
                    )
                  }
                  className={cn(
                    "rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                    services.includes(s)
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </Group>
          <button
            onClick={exportCsv}
            className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-sm font-semibold hover:bg-muted"
          >
            <Download className="h-4 w-4" /> Export to Excel
          </button>
        </aside>

        {/* Results */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {loading
                ? "Searching published rates…"
                : `${matches.length} rate${matches.length === 1 ? "" : "s"} on this lane`}
            </div>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as SortBy)}
              className="h-9 rounded-xl border border-border bg-card px-3 text-xs font-semibold"
            >
              <option value="price">Sort: Price ↑</option>
              <option value="transit">Sort: Transit ↑</option>
            </select>
          </div>

          {matches.length === 0 ? (
            <NoRateFallback
              pol={pol}
              pod={pod}
              mode={mode}
              onSubmit={msg => {
                const ref = nextBookingRef();
                const now = new Date().toISOString();
                const polPort = portByCode(reference.ports, pol);
                const podPort = portByCode(reference.ports, pod);
                addBooking({
                  ref,
                  mode,
                  type: mode === "Sea" ? "FCL 40HC (RFQ)" : "Air (RFQ)",
                  carrierId: "tbd",
                  carrierName: "TBD — awaiting quote",
                  shipperEmail: user?.email ?? "user@ubuntuport.com",
                  shipperName: user?.company || user?.name || "Ubuntu Africa",
                  pol: polPort?.name ?? pol,
                  polCode: pol,
                  pod: podPort?.name ?? pod,
                  podCode: pod,
                  containers: 1,
                  baseFreight: 0,
                  surcharges: 0,
                  markupPct: 0,
                  total: 0,
                  status: "PENDING RATE",
                  stage: 0 as Stage,
                  stageHistory: [
                    {
                      stage: 0 as Stage,
                      note: `RFQ: ${msg}`,
                      at: now,
                      by: user?.email ?? "user",
                    },
                  ],
                  paymentStatus: "unpaid",
                  eta: "",
                  etd: "",
                  createdAt: now,
                  documents: {
                    VGM: "locked",
                    SI: "locked",
                    HBL: "locked",
                    EIR: "locked",
                    AWB: "locked",
                    Invoice: "locked",
                  },
                  trackingId: `TRK-${ref.split("-").pop()}`,
                });
                addNotification({
                  kind: "markup_pending",
                  audience: "ubuntu_admin",
                  title: "New RFQ awaiting quote",
                  body: `${ref} — ${polPort?.name ?? pol} → ${
                    podPort?.name ?? pod
                  }`,
                  href: `${base}/bookings/${ref}`,
                });
                toast.success(
                  "Enquiry submitted — team responds within 4 business hours"
                );
              }}
            />
          ) : (
            matches.map(r => (
              <article
                key={r.id}
                className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-card transition hover:border-primary/40"
              >
                <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-navy text-sm font-black text-white">
                  {r.carrierName.slice(0, 3).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="font-bold text-foreground">
                      {r.carrierName}
                    </div>
                    <StatusBadge tone={rateExpiryTone(r.validUntil)}>
                      {daysUntil(r.validUntil)}d valid
                    </StatusBadge>
                    <StatusBadge tone="green">Active</StatusBadge>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-3 text-xs text-muted-foreground">
                    <span>
                      {r.polCode} → {r.podCode}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Anchor className="h-3 w-3" /> {r.transitDays} days
                    </span>
                    <span>{r.containerType}</span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {r.includedServices.map(s => (
                      <span
                        key={s}
                        className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-black text-primary">
                    {usd(r.baseRate * containers)}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {containers > 1
                      ? `${containers} × ${usd(r.baseRate)}`
                      : "per container"}
                  </div>
                </div>
                <button
                  onClick={() => request(r.id)}
                  disabled={submitting === r.id}
                  className="inline-flex items-center gap-1 rounded-xl bg-purple-gradient px-5 py-2.5 text-sm font-bold text-white shadow-elevated disabled:opacity-60"
                >
                  {submitting === r.id
                    ? "Booking…"
                    : r.live
                      ? "Book"
                      : "Request"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </article>
            ))
          )}
        </section>
      </div>
    </div>
  );
}

function PortSel({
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
      className={inp}
    >
      {PORT_REGIONS.map(r => (
        <optgroup key={r} label={r}>
          {(portsByRegion(ports).get(r) ?? []).map(p => (
            <option key={p.code} value={p.code}>
              {p.flag} {p.name} ({p.code})
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}

function NoRateFallback({
  pol,
  pod,
  mode,
  onSubmit,
}: {
  pol: string;
  pod: string;
  mode: "Sea" | "Air";
  onSubmit: (msg: string) => void;
}) {
  const [notes, setNotes] = useState("");
  const [weight, setWeight] = useState(18500);
  const [containerType, setContainerType] = useState("40HC");
  return (
    <div className="rounded-2xl border-2 border-dashed border-warning/40 bg-warning/5 p-8 text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-warning/15 text-warning">
        <Send className="h-7 w-7" />
      </div>
      <h3 className="mt-4 text-lg font-black text-foreground">
        No published rate on this lane
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Submit an RFQ — our team responds with a manual quote within 4 business
        hours.
      </p>
      <div className="mx-auto mt-5 grid max-w-lg gap-3 text-left text-sm">
        {mode === "Sea" && (
          <label className="flex flex-col gap-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Container type
            </span>
            <select
              value={containerType}
              onChange={e => setContainerType(e.target.value)}
              className={inp}
            >
              {["20GP", "40GP", "40HC", "LCL"].map(c => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        )}
        <label className="flex flex-col gap-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Cargo weight (kg)
          </span>
          <input
            type="number"
            value={weight}
            onChange={e => setWeight(Number(e.target.value))}
            className={inp}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Notes for our team
          </span>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows={3}
            placeholder="Commodity, target date, incoterms…"
            className="w-full rounded-xl border border-border bg-surface p-3 text-sm"
          />
        </label>
        <button
          onClick={() =>
            onSubmit(
              `${mode} ${pol}→${pod} · ${containerType} · ${weight}kg · ${notes}`
            )
          }
          className="rounded-xl bg-purple-gradient px-4 py-3 text-sm font-bold text-white shadow-elevated"
        >
          Submit Enquiry
        </button>
      </div>
    </div>
  );
}

function Group({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      {children}
    </div>
  );
}
const inp =
  "h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-primary";
