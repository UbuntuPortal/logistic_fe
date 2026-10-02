"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowRight, Info } from "lucide-react";
import { usd } from "@/lib/logistics/format";
import { useStore } from "@/lib/logistics/store";
import { useLogisticsBasePath } from "@/lib/logistics/useLogisticsBasePath";
import { cn } from "@/lib/utils";

type Space = "Available" | "Limited" | "Full";
type Sailing = {
  vessel: string;
  carrier: string;
  pol: string;
  pod: string;
  etd: string;
  eta: string;
  transit: number;
  space: Space;
  rate: number;
};

const sailings: Sailing[] = [
  {
    vessel: "MSC Fiamma",
    carrier: "MSC",
    pol: "Apapa Lagos",
    pod: "Rotterdam",
    etd: "Jul 05, 2026",
    eta: "Aug 09, 2026",
    transit: 35,
    space: "Available",
    rate: 4410,
  },
  {
    vessel: "Al Bahia",
    carrier: "Hapag-Lloyd",
    pol: "Mombasa",
    pod: "Hamburg",
    etd: "Jul 08, 2026",
    eta: "Aug 09, 2026",
    transit: 32,
    space: "Limited",
    rate: 4095,
  },
  {
    vessel: "CMA CGM Manta",
    carrier: "CMA CGM",
    pol: "Mersin",
    pod: "Apapa Lagos",
    etd: "Jul 10, 2026",
    eta: "Aug 12, 2026",
    transit: 33,
    space: "Available",
    rate: 4305,
  },
  {
    vessel: "Ever Globe",
    carrier: "Evergreen",
    pol: "Shanghai",
    pod: "Mombasa",
    etd: "Jul 12, 2026",
    eta: "Aug 19, 2026",
    transit: 38,
    space: "Available",
    rate: 3990,
  },
  {
    vessel: "COSCO Camellia",
    carrier: "COSCO",
    pol: "Shanghai",
    pod: "Apapa Lagos",
    etd: "Jul 14, 2026",
    eta: "Aug 23, 2026",
    transit: 40,
    space: "Full",
    rate: 3938,
  },
  {
    vessel: "ZIM Kingston",
    carrier: "ZIM",
    pol: "Antwerp",
    pod: "Dar es Salaam",
    etd: "Jul 15, 2026",
    eta: "Aug 18, 2026",
    transit: 34,
    space: "Available",
    rate: 4253,
  },
  {
    vessel: "OOCL Hamburg",
    carrier: "OOCL",
    pol: "Singapore",
    pod: "Mombasa",
    etd: "Jul 18, 2026",
    eta: "Aug 23, 2026",
    transit: 36,
    space: "Limited",
    rate: 4043,
  },
  {
    vessel: "Pacific Carrier",
    carrier: "PIL",
    pol: "Singapore",
    pod: "Dar es Salaam",
    etd: "Jul 20, 2026",
    eta: "Sep 01, 2026",
    transit: 42,
    space: "Available",
    rate: 3675,
  },
];

const spaceTone: Record<Space, { dot: string; cls: string }> = {
  Available: {
    dot: "bg-success",
    cls: "bg-success/10 text-success border-success/30",
  },
  Limited: {
    dot: "bg-warning",
    cls: "bg-warning/15 text-warning-foreground border-warning/30",
  },
  Full: {
    dot: "bg-destructive",
    cls: "bg-destructive/10 text-destructive border-destructive/30",
  },
};

export default function Schedules() {
  const { reference } = useStore();
  const [pol, setPol] = useState("All");
  const [pod, setPod] = useState("All");
  const [date, setDate] = useState("");
  const [carrier, setCarrier] = useState("All");
  const base = useLogisticsBasePath();
  const router = useRouter();

  const filtered = useMemo(
    () =>
      sailings.filter(
        s =>
          (pol === "All" || s.pol === pol) &&
          (pod === "All" || s.pod === pod) &&
          (carrier === "All" || s.carrier === carrier)
      ),
    [pol, pod, carrier]
  );

  const polOptions = [
    "All",
    ...Array.from(new Set(sailings.map(s => s.pol))),
    ...reference.ports
      .map(p => p.name)
      .filter(p => !sailings.find(s => s.pol === p)),
  ];
  const podOptions = [
    "All",
    ...Array.from(new Set(sailings.map(s => s.pod))),
    ...reference.ports
      .map(p => p.name)
      .filter(p => !sailings.find(s => s.pod === p)),
  ];
  const carrierNames = [
    "All",
    ...Array.from(new Set(reference.carriers.map(c => c.name))),
  ];

  const goBook = () => router.push(`${base}/book`);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 lg:px-8">
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Rates & Schedules / Schedules
        </div>
        <h1 className="mt-1 text-2xl font-black text-foreground">
          Schedule Explorer
        </h1>
        <p className="text-sm text-muted-foreground">
          Find vessel &amp; flight schedules
        </p>
      </div>

      {/* The booking platform has no sailings endpoint, so this list is fixture
          data and the notice is permanent rather than conditional. */}
      <div className="mb-4 flex items-start gap-2 rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-xs text-primary">
        <Info className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
        <p className="leading-relaxed">
          Sample sailings and fixture rates — the booking platform does not
          expose a schedules endpoint yet, so this explorer runs entirely on
          local fixture data. The figures are not platform quotes and cannot be
          booked; the booking wizard only offers rates the platform published.
        </p>
      </div>

      <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 shadow-card sm:grid-cols-2 lg:grid-cols-5">
        <Sel
          label="Origin Port"
          value={pol}
          onChange={setPol}
          options={polOptions}
        />
        <Sel
          label="Destination Port"
          value={pod}
          onChange={setPod}
          options={podOptions}
        />
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Departure
          </span>
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm"
          />
        </label>
        <Sel
          label="Carrier"
          value={carrier}
          onChange={setCarrier}
          options={carrierNames}
        />
        <div className="flex items-end">
          <button className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-purple-gradient px-4 text-sm font-bold text-white shadow-elevated">
            <Search className="h-4 w-4" /> Search
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="font-bold text-foreground">
          {filtered.length} schedules found
        </div>
        <select className="h-9 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-muted-foreground">
          <option>Sort: Earliest ETD</option>
          <option>Sort: Lowest Rate</option>
          <option>Sort: Shortest Transit</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
          <div className="text-4xl">🛟</div>
          <div className="mt-2 font-bold text-foreground">
            No sailings match your filters
          </div>
          <div className="text-sm text-muted-foreground">
            Try widening the route or date window.
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
          <table className="w-full text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wider text-muted-foreground">
              <tr className="border-b border-border">
                {[
                  "Vessel",
                  "Carrier",
                  "POL",
                  "POD",
                  "ETD",
                  "ETA",
                  "Transit",
                  "Space",
                  "Fixture rate",
                  "",
                ].map(h => (
                  <th key={h} className="px-4 py-3 text-left">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((s, i) => {
                const st = spaceTone[s.space];
                const full = s.space === "Full";
                return (
                  <tr
                    key={i}
                    className={cn(
                      "border-b border-border last:border-0 hover:bg-surface/60",
                      i % 2 ? "bg-surface/30" : ""
                    )}
                  >
                    <td className="px-4 py-3 font-semibold text-foreground">
                      {s.vessel}
                    </td>
                    <td className="px-4 py-3 text-foreground">{s.carrier}</td>
                    <td className="px-4 py-3 text-muted-foreground">{s.pol}</td>
                    <td className="px-4 py-3 text-muted-foreground">{s.pod}</td>
                    <td className="px-4 py-3">{s.etd}</td>
                    <td className="px-4 py-3">{s.eta}</td>
                    <td className="px-4 py-3">{s.transit}d</td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold uppercase",
                          st.cls
                        )}
                      >
                        <span
                          className={cn("h-1.5 w-1.5 rounded-full", st.dot)}
                        />
                        {s.space}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-bold text-primary">
                      {usd(s.rate)}
                      <span className="ml-1 text-[10px] font-medium text-muted-foreground">
                        fixture
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={goBook}
                        className={cn(
                          "rounded-lg px-3 py-1.5 text-xs font-bold shadow-card transition",
                          full
                            ? "border border-primary text-primary hover:bg-primary/5"
                            : "bg-purple-gradient text-white shadow-elevated"
                        )}
                      >
                        {full ? "Waitlist" : "Book"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-5">
        <div>
          <div className="font-bold text-foreground">
            Don&apos;t see your route?
          </div>
          <div className="text-sm text-muted-foreground">
            Submit a cargo enquiry and our team will source dedicated capacity.
          </div>
        </div>
        <button
          onClick={goBook}
          className="inline-flex items-center gap-1.5 rounded-xl bg-purple-gradient px-5 py-2.5 text-sm font-bold text-white shadow-elevated"
        >
          Submit Enquiry <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function Sel({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm"
      >
        {options.map(o => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}
