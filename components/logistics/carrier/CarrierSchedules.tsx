"use client";
import {
  StatusBadge,
  type Tone,
} from "@/components/logistics/common/StatusBadge";
import { LiveDataBanner } from "@/components/logistics/common/LiveDataBanner";
import { useStore } from "@/lib/logistics/store";
import { dt } from "@/lib/logistics/format";

// Sailing schedules from `GET /logistics/schedules/`. Read-only: the platform
// exposes no carrier-facing schedule submission, so there is no "submit" button
// here (the legacy one wrote to a local store that never existed server-side).

const STATUS_TONE: Record<string, Tone> = {
  draft: "slate",
  submitted: "amber",
  approved: "green",
  published: "teal",
  rejected: "red",
};

export default function CarrierSchedules() {
  const { schedules } = useStore();

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 lg:px-8">
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Carrier / Schedules
        </div>
        <h1 className="mt-1 text-2xl font-black text-foreground">
          My Schedules
        </h1>
        <p className="text-sm text-muted-foreground">
          Published sailings for your vessels.
        </p>
      </div>

      <LiveDataBanner domain="schedules" />

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3 text-left">Vessel</th>
                <th className="px-5 py-3 text-left">Route</th>
                <th className="px-5 py-3 text-left">Departure</th>
                <th className="px-5 py-3 text-left">Arrival</th>
                <th className="px-5 py-3 text-right">Transit</th>
                <th className="px-5 py-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {schedules.map(s => (
                <tr
                  key={s.id}
                  className="border-t border-border hover:bg-surface"
                >
                  <td className="px-5 py-3 font-bold text-foreground">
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
              {schedules.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-sm text-muted-foreground"
                  >
                    No schedules have been published yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
