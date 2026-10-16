"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Search, Copy, Download, MapPin, Loader2 } from "lucide-react";
import { StatusBadge } from "@/components/logistics/common/StatusBadge";
import { SampleDataBanner } from "@/components/logistics/common/SampleDataBanner";
import { cn } from "@/lib/utils";
import { dtTime } from "@/lib/logistics/format";
import {
  useTracking,
  type TrackingView,
} from "@/lib/logistics/useLogisticsHydrate";

const STAGES = [
  "Booked",
  "Gate-In",
  "Loaded",
  "Sailed",
  "Arrived",
  "Delivered",
];

type Shipment = {
  id: string;
  carrier: string;
  route: string;
  status: string;
  tone: "teal" | "green" | "amber" | "purple";
  current: number;
  details: {
    container: string;
    vessel: string;
    etd: string;
    eta: string;
    weight: string;
    volume: string;
  };
  events: { date: string; text: string }[];
};

const SHIPMENTS: Record<string, Shipment> = {
  "UPE-2026-0418-HL": {
    id: "UPE-2026-0418-HL",
    carrier: "MSC",
    route: "Apapa Lagos → Rotterdam",
    status: "In Transit",
    tone: "teal",
    current: 2,
    details: {
      container: "MSCU-7245189",
      vessel: "MV Atlantic Pearl V.245E",
      etd: "Jul 05, 2026",
      eta: "Aug 09, 2026",
      weight: "18,500 kg",
      volume: "62 CBM",
    },
    events: [
      {
        date: "Jul 15, 2026 · 06:30",
        text: "Container loaded onto MV Atlantic Pearl at Apapa Port",
      },
      {
        date: "Jul 14, 2026 · 09:42",
        text: "Gate-In complete at Apapa Port Terminal 2",
      },
      {
        date: "Jul 12, 2026 · 14:00",
        text: "VGM verified and approved by carrier",
      },
      {
        date: "Jul 05, 2026 · 00:00",
        text: "Booking confirmed, HBL issued (TRK-2026-0418)",
      },
    ],
  },
};

const RECENT = [
  {
    id: "UPE-2026-0417",
    carrier: "Ethiopian Air",
    route: "Lagos → Nairobi",
    status: "Delivered",
    tone: "green" as const,
  },
  {
    id: "UPE-2026-0416",
    carrier: "CMA CGM",
    route: "Mombasa → Rotterdam",
    status: "At Port",
    tone: "amber" as const,
  },
  {
    id: "UPE-2026-0415",
    carrier: "MSC",
    route: "Shanghai → Lagos",
    status: "In Transit",
    tone: "teal" as const,
  },
];

export default function Tracking() {
  const [q, setQ] = useState("UPE-2026-0418-HL");
  const [activeId, setActiveId] = useState("UPE-2026-0418-HL");
  const live = useTracking(activeId);
  const fixture = SHIPMENTS[activeId] ?? SHIPMENTS["UPE-2026-0418-HL"];

  // The platform is the source of truth; the fixture only fills the gap when
  // the tracking number is unknown to it.
  const shipment = live.data ? shipmentFromTracking(live.data) : fixture;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 lg:px-8">
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Shipments / Tracking
        </div>
        <h1 className="mt-1 text-2xl font-black text-foreground">
          Track Shipment
        </h1>
        <p className="text-sm text-muted-foreground">
          Live status by Tracking ID or Booking Reference
        </p>
      </div>

      {live.loading && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Looking up {activeId}
          …
        </div>
      )}
      {live.error && !live.data && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
          {live.error}
        </div>
      )}
      {!live.loading && !live.data && <SampleDataBanner />}

      <form
        onSubmit={e => {
          e.preventDefault();
          setActiveId(q);
        }}
        className="flex gap-2 rounded-2xl border border-border bg-card p-3 shadow-card"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Enter Tracking ID or Booking Ref e.g. UPE-2026-0418-HL"
            className="h-12 w-full rounded-xl border border-border bg-surface pl-10 pr-3 text-sm outline-none focus:border-primary"
          />
        </div>
        <button className="rounded-xl bg-purple-gradient px-6 py-2 text-sm font-bold text-white shadow-elevated">
          Search
        </button>
      </form>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="font-mono text-lg font-black text-primary">
              {shipment.id}
            </div>
            <StatusBadge tone={shipment.tone}>{shipment.status}</StatusBadge>
          </div>
          <div className="text-sm text-muted-foreground">
            <span className="font-bold text-foreground">
              {shipment.carrier}
            </span>{" "}
            · {shipment.route}
          </div>
        </div>

        <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <KV k="Container No" v={shipment.details.container} />
          <KV k="Vessel" v={shipment.details.vessel} />
          <KV k="ETD" v={shipment.details.etd} />
          <KV k="ETA" v={shipment.details.eta} />
          <KV k="Weight" v={shipment.details.weight} />
          <KV k="Volume" v={shipment.details.volume} />
        </div>

        {/* Timeline */}
        <div className="mt-8">
          <div className="relative grid grid-cols-6 gap-2">
            {STAGES.map((s, i) => {
              const done = i < shipment.current;
              const active = i === shipment.current;
              return (
                <div key={s} className="flex flex-col items-center text-center">
                  <div className="relative w-full">
                    {i > 0 && (
                      <div
                        className={cn(
                          "absolute right-1/2 top-3.5 h-0.5 w-full",
                          i <= shipment.current ? "bg-success" : "bg-border"
                        )}
                      />
                    )}
                    <div
                      className={cn(
                        "relative mx-auto grid h-7 w-7 place-items-center rounded-full border-2 text-[10px] font-bold",
                        done && "border-success bg-success text-white",
                        active &&
                          "animate-pulse border-warning bg-warning text-warning-foreground",
                        !done &&
                          !active &&
                          "border-border bg-card text-muted-foreground"
                      )}
                    >
                      {done ? "✓" : i + 1}
                    </div>
                  </div>
                  <div
                    className={cn(
                      "mt-2 text-[11px] font-semibold",
                      done || active
                        ? "text-foreground"
                        : "text-muted-foreground"
                    )}
                  >
                    {s}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Events */}
        <div className="mt-8">
          <div className="text-sm font-bold text-foreground">Event log</div>
          <ul className="mt-3 space-y-2">
            {shipment.events.map((e, i) => (
              <li
                key={i}
                className="flex items-start gap-3 rounded-xl border border-border bg-surface p-3"
              >
                <MapPin className="mt-0.5 h-4 w-4 text-primary" />
                <div className="text-sm">
                  <div className="text-xs font-semibold text-muted-foreground">
                    {e.date}
                  </div>
                  <div className="text-foreground">{e.text}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <button
            onClick={() => {
              navigator.clipboard?.writeText(shipment.id);
              toast.success("Tracking ID copied");
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-purple-gradient px-4 py-2 text-sm font-bold text-white shadow-elevated"
          >
            <Copy className="h-4 w-4" /> Copy Tracking ID
          </button>
          <button
            onClick={() => toast.success("POD download started")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-muted"
          >
            <Download className="h-4 w-4" /> Download POD
          </button>
        </div>
      </div>

      <div>
        <div className="mb-3 font-bold text-foreground">
          Recent Tracked Shipments
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {RECENT.map(r => (
            <button
              key={r.id}
              onClick={() => {
                setQ(r.id);
                setActiveId(r.id);
              }}
              className="rounded-2xl border border-border bg-card p-4 text-left shadow-card transition hover:border-primary hover:shadow-elevated"
            >
              <div className="font-mono text-sm font-bold text-primary">
                {r.id}
              </div>
              <div className="mt-1 text-xs text-muted-foreground">
                {r.carrier} · {r.route}
              </div>
              <div className="mt-3">
                <StatusBadge tone={r.tone}>{r.status}</StatusBadge>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function KV({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-3">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {k}
      </div>
      <div className="text-sm font-semibold text-foreground">{v}</div>
    </div>
  );
}

/** The platform's timeline drives both the milestone bar and the event log. */
function shipmentFromTracking(view: TrackingView): Shipment {
  const reached = view.milestones.filter(m => m.reached).length;
  return {
    id: view.trackingId,
    carrier: view.vesselName || "Carrier",
    route: view.milestones.find(m => m.reached)?.name ?? "",
    status: view.status,
    tone:
      view.status === "Delivered"
        ? "green"
        : view.status === "Cancelled"
          ? "amber"
          : "teal",
    current: Math.min(reached, STAGES.length - 1),
    details: {
      container: "—",
      vessel: view.vesselName || "—",
      etd: "—",
      eta: view.estimatedDelivery ? dtTime(view.estimatedDelivery) : "—",
      weight: "—",
      volume: "—",
    },
    events: view.events.map(e => ({
      date: e.date ? dtTime(e.date) : "—",
      text: e.location ? `${e.text} · ${e.location}` : e.text,
    })),
  };
}
