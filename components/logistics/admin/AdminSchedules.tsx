"use client";
import { useMemo, useState } from "react";
import {
  StatusBadge,
  type Tone,
} from "@/components/logistics/common/StatusBadge";
import { LiveDataBanner } from "@/components/logistics/common/LiveDataBanner";
import { useStore } from "@/lib/logistics/store";
import { dt } from "@/lib/logistics/format";

// Every sailing schedule on the platform, from `GET /logistics/schedules/`.
//
// Read-only on purpose. The platform exposes a schedule detail route but no
// admin publish / approve / submit action (`/schedules/{id}/publish/` and its
// siblings answer 404 — see the plan, §12), so there is nothing to write here
// without inventing an endpoint. Vessels are a de-duplicated view of these same
// rows; the platform has no separate vessel resource.

const STATUS_TONE: Record<string, Tone> = {
  draft: "slate",
  submitted: "amber",
  approved: "green",
  published: "teal",
  rejected: "red",
};

export default function AdminSchedules() {
  const { schedules } = useStore();
  const [q, setQ] = useState("");

  const filtered = useMemo(
    () =>
      schedules.filter(s =>
        !q
          ? true
          : [s.carrierName, s.vesselName, s.route, s.polCode, s.podCode]
              .join(" ")
              .toLowerCase()
              .includes(q.toLowerCase())
      ),
    [schedules, q]
  );

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Admin / Schedules
          </div>
          <h1 className="mt-1 text-2xl font-black text-foreground">
            Vessel Schedules
          </h1>
          <p className="text-sm text-muted-foreground">
            All sailings published to the platform.
          </p>
        </div>
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search carrier, vessel, lane…"
          className="h-10 w-64 rounded-xl border border-border bg-card px-3 text-sm"
        />
      </div>

      <LiveDataBanner domain="schedules" />

      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
        <table className="w-full text-sm">
          <thead className="bg-surface text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-5 py-3 text-left">Carrier</th>
              <th className="px-5 py-3 text-left">Vessel</th>
              <th className="px-5 py-3 text-left">Route</th>
              <th className="px-5 py-3 text-left">Departure</th>
              <th className="px-5 py-3 text-left">Arrival</th>
              <th className="px-5 py-3 text-right">Transit</th>
              <th className="px-5 py-3 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(s => (
              <tr
                key={s.id}
                className="border-t border-border hover:bg-surface"
              >
                <td className="px-5 py-3 font-bold text-foreground">
                  {s.carrierName}
                </td>
                <td className="px-5 py-3 text-muted-foreground">
                  {s.vesselName}
                </td>
                <td className="px-5 py-3 text-muted-foreground">
                  <div className="font-mono text-xs">{s.route}</div>
                  <div>
                    {s.polCode} → {s.podCode}
                  </div>
                </td>
                <td className="px-5 py-3 text-muted-foreground">
                  {dt(s.departureDate)}
                </td>
                <td className="px-5 py-3 text-muted-foreground">
                  {dt(s.arrivalDate)}
                </td>
                <td className="px-5 py-3 text-right">{s.transitDays}d</td>
                <td className="px-5 py-3">
                  <StatusBadge tone={STATUS_TONE[s.status] ?? "slate"}>
                    {s.status}
                  </StatusBadge>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-5 py-12 text-center text-sm text-muted-foreground"
                >
                  No schedules match this view.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
