"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { StatusBadge } from "@/components/logistics/common/StatusBadge";
import { useLogisticsUser } from "@/lib/logistics/useLogisticsUser";
import { useLogisticsBasePath } from "@/lib/logistics/useLogisticsBasePath";
import { useStore } from "@/lib/logistics/store";
import { usd, dt } from "@/lib/logistics/format";
import { cn } from "@/lib/utils";

const FILTERS = [
  "All",
  "Sea",
  "Air",
  "Pending",
  "Confirmed",
  "In Transit",
  "Delivered",
] as const;
type Filter = (typeof FILTERS)[number];

const STATUS_TONE: Record<
  string,
  "teal" | "green" | "amber" | "purple" | "red"
> = {
  "IN TRANSIT": "teal",
  DELIVERED: "green",
  "AT PORT": "amber",
  "PENDING DOCS": "amber",
  "PENDING MARKUP": "amber",
  CONFIRMED: "purple",
  LOADED: "teal",
  CANCELLED: "red",
};

export default function BookingsList() {
  const { user } = useLogisticsUser();
  const { bookings } = useStore();
  const base = useLogisticsBasePath();
  const [filter, setFilter] = useState<Filter>("All");

  const list = useMemo(() => {
    // The platform scopes `GET /logistics/bookings/` to the caller, so hydrated
    // rows carry no shipper email here. Only locally-created bookings (which do
    // carry the owner's email) are filtered, so a shared browser cannot leak a
    // previous user's saved rows.
    const mine = user?.email
      ? bookings.filter(b => !b.shipperEmail || b.shipperEmail === user.email)
      : bookings;
    if (filter === "All") return mine;
    if (filter === "Sea") return mine.filter(b => b.mode === "Sea");
    if (filter === "Air") return mine.filter(b => b.mode === "Air");
    if (filter === "Pending")
      return mine.filter(b => b.status.startsWith("PENDING"));
    if (filter === "Confirmed")
      return mine.filter(b => b.status === "CONFIRMED");
    if (filter === "In Transit")
      return mine.filter(
        b => b.status === "IN TRANSIT" || b.status === "LOADED"
      );
    if (filter === "Delivered")
      return mine.filter(b => b.status === "DELIVERED");
    return mine;
  }, [bookings, user?.email, filter]);

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 lg:px-8">
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Shipments / My Bookings
        </div>
        <h1 className="mt-1 text-2xl font-black text-foreground">
          My Bookings
        </h1>
        <p className="text-sm text-muted-foreground">
          All your shipments — ocean and air, end to end.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
              filter === f
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:border-primary/40"
            )}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3 text-left">Ref</th>
                <th className="px-5 py-3 text-left">Date</th>
                <th className="px-5 py-3 text-left">Mode</th>
                <th className="px-5 py-3 text-left">Carrier</th>
                <th className="px-5 py-3 text-left">Route</th>
                <th className="px-5 py-3 text-left">Cargo</th>
                <th className="px-5 py-3 text-right">Total</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {list.map(b => (
                <tr
                  key={b.ref}
                  className="border-t border-border hover:bg-surface"
                >
                  <td className="px-5 py-3 font-mono text-xs font-bold text-primary">
                    {b.ref}
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">
                    {dt(b.createdAt)}
                  </td>
                  <td className="px-5 py-3 text-foreground">{b.type}</td>
                  <td className="px-5 py-3 text-foreground">{b.carrierName}</td>
                  <td className="px-5 py-3 text-muted-foreground">
                    {b.pol} → {b.pod}
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">
                    {b.containers} × {b.containerType ?? "—"}
                  </td>
                  <td className="px-5 py-3 text-right font-bold text-foreground">
                    {usd(b.total)}
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge tone={STATUS_TONE[b.status] ?? "slate"}>
                      {b.status}
                    </StatusBadge>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link
                      href={`${base}/bookings/${b.ref}`}
                      className="text-xs font-bold text-primary hover:underline"
                    >
                      Open →
                    </Link>
                  </td>
                </tr>
              ))}
              {list.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-5 py-12 text-center text-sm text-muted-foreground"
                  >
                    No bookings in this view.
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
