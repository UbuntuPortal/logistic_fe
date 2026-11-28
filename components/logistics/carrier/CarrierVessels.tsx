"use client";
import { Ship } from "lucide-react";
import { LiveDataBanner } from "@/components/logistics/common/LiveDataBanner";
import { useStore } from "@/lib/logistics/store";
import { vesselsFromSchedules } from "@/lib/logistics/adapters";

// There is no vessels endpoint (probe: `/logistics/vessels/` is a 404). A vessel
// exists only as a field on a schedule row, so this page is a de-duplicated view
// of the schedules and says so. It never invents a vessel or a capacity figure.

export default function CarrierVessels() {
  const { schedules } = useStore();
  const vessels = vesselsFromSchedules(schedules);

  return (
    <div className="mx-auto max-w-5xl space-y-5 px-4 py-6 lg:px-8">
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Carrier / Vessels
        </div>
        <h1 className="mt-1 text-2xl font-black text-foreground">My Vessels</h1>
        <p className="text-sm text-muted-foreground">
          Derived from your published schedules — vessels are not a separate
          record on the platform.
        </p>
      </div>

      <LiveDataBanner domain="schedules" />

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        <table className="w-full text-sm">
          <thead className="bg-surface text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-5 py-3 text-left">Vessel</th>
              <th className="px-5 py-3 text-left">Typical route</th>
              <th className="px-5 py-3 text-right">Departures</th>
            </tr>
          </thead>
          <tbody>
            {vessels.map(v => (
              <tr
                key={v.id}
                className="border-t border-border hover:bg-surface"
              >
                <td className="px-5 py-3 font-bold text-foreground">
                  <Ship className="mr-1 inline h-3.5 w-3.5 text-teal" />{" "}
                  {v.name}
                </td>
                <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                  {v.route}
                </td>
                <td className="px-5 py-3 text-right">{v.departures}</td>
              </tr>
            ))}
            {vessels.length === 0 && (
              <tr>
                <td
                  colSpan={3}
                  className="px-5 py-12 text-center text-sm text-muted-foreground"
                >
                  No vessels appear in your schedules yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
