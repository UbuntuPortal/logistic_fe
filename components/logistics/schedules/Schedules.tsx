"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowRight } from "lucide-react";
import {
  StatusBadge,
  type Tone,
} from "@/components/logistics/common/StatusBadge";
import { LiveDataBanner } from "@/components/logistics/common/LiveDataBanner";
import { useStore } from "@/lib/logistics/store";
import { useLogisticsBasePath } from "@/lib/logistics/useLogisticsBasePath";
import { dt } from "@/lib/logistics/format";
import { cn } from "@/lib/utils";

// The schedule board, from `GET /logistics/schedules/`. The platform returns
// only lane, vessel and dates — no price and no space availability — so there is
// no rate column and no seat/booking state here. Booking happens through a
// published rate, which is where the row's action sends you.
//
// Non-admins are served published sailings only, so this needs no status filter.

const STATUS_TONE: Record<string, Tone> = {
  draft: "slate",
  submitted: "amber",
  approved: "green",
  published: "teal",
  rejected: "red",
};

export default function Schedules() {
  const { schedules } = useStore();
  const [pol, setPol] = useState("All");
  const [pod, setPod] = useState("All");
  const [date, setDate] = useState("");
  const [carrier, setCarrier] = useState("All");
  const base = useLogisticsBasePath();
  const router = useRouter();

  const filtered = useMemo(
    () =>
      schedules.filter(
        s =>
          (pol === "All" || s.pol === pol) &&
          (pod === "All" || s.pod === pod) &&
          (carrier === "All" || s.carrierName === carrier) &&
          (!date || s.departureDate.slice(0, 10) >= date)
      ),
    [schedules, pol, pod, carrier, date]
  );

  // Options come from the rows themselves, so every choice is filterable to a
  // non-empty result. The board is also not a rate table: it only exists to pick
  // a sailing, so it is keyed on ports and carriers that actually sail.
  const polOptions = ["All", ...Array.from(new Set(schedules.map(s => s.pol)))];
  const podOptions = ["All", ...Array.from(new Set(schedules.map(s => s.pod)))];
  const carrierOptions = [
    "All",
    ...Array.from(new Set(schedules.map(s => s.carrierName))),
  ];

  const goRates = () => router.push(`${base}/rates`);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 lg:px-8">
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Rates &amp; Schedules / Schedules
        </div>
        <h1 className="mt-1 text-2xl font-black text-foreground">
          Schedule Explorer
        </h1>
        <p className="text-sm text-muted-foreground">
          Find the sailings published to your lanes
        </p>
      </div>

      <LiveDataBanner domain="schedules" />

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
            Departing from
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
          options={carrierOptions}
        />
        <div className="flex items-end">
          <button
            onClick={goRates}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-purple-gradient px-4 text-sm font-bold text-white shadow-elevated"
          >
            <Search className="h-4 w-4" /> View rates
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="font-bold text-foreground">
          {filtered.length} schedules found
        </div>
        <div className="text-xs text-muted-foreground">
          Published sailings from the platform
        </div>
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
                  "Status",
                  "",
                ].map(h => (
                  <th key={h} className="px-4 py-3 text-left">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((s, i) => (
                <tr
                  key={s.id}
                  className={cn(
                    "border-b border-border last:border-0 hover:bg-surface/60",
                    i % 2 ? "bg-surface/30" : ""
                  )}
                >
                  <td className="px-4 py-3 font-semibold text-foreground">
                    {s.vesselName}
                  </td>
                  <td className="px-4 py-3 text-foreground">{s.carrierName}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    <div>{s.pol}</div>
                    <div className="font-mono text-xs">{s.polCode}</div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    <div>{s.pod}</div>
                    <div className="font-mono text-xs">{s.podCode}</div>
                  </td>
                  <td className="px-4 py-3">{dt(s.departureDate)}</td>
                  <td className="px-4 py-3">{dt(s.arrivalDate)}</td>
                  <td className="px-4 py-3">{s.transitDays}d</td>
                  <td className="px-4 py-3">
                    <StatusBadge tone={STATUS_TONE[s.status] ?? "slate"}>
                      {s.status}
                    </StatusBadge>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={goRates}
                      className="rounded-lg bg-purple-gradient px-3 py-1.5 text-xs font-bold text-white shadow-elevated transition"
                    >
                      View rates
                    </button>
                  </td>
                </tr>
              ))}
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
          onClick={() => router.push(`${base}/book`)}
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
