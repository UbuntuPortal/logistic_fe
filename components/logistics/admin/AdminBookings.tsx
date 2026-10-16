"use client";
import Link from "next/link";
import { useState } from "react";
import { StatusBadge } from "@/components/logistics/common/StatusBadge";
import { LiveDataBanner } from "@/components/logistics/common/LiveDataBanner";
import { useStore } from "@/lib/logistics/store";
import { usd, dt } from "@/lib/logistics/format";

const STATUS_TONE: Record<
  string,
  "teal" | "green" | "amber" | "purple" | "red" | "slate"
> = {
  "IN TRANSIT": "teal",
  DELIVERED: "green",
  "AT PORT": "amber",
  "PENDING DOCS": "amber",
  "PENDING MARKUP": "amber",
  CONFIRMED: "purple",
  LOADED: "teal",
  CANCELLED: "red",
  "AWAITING PAYMENT": "amber",
};

const FILTERS = [
  "All",
  "PENDING MARKUP",
  "AWAITING PAYMENT",
  "CONFIRMED",
  "IN TRANSIT",
  "DELIVERED",
  "CANCELLED",
] as const;

type Filter = (typeof FILTERS)[number];

export default function AdminBookings() {
  const { bookings } = useStore();
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<Filter>("All");

  const filtered = bookings
    .filter(b => (tab === "All" ? true : b.status === tab))
    .filter(b =>
      !q
        ? true
        : [b.ref, b.carrierName, b.pol, b.pod, b.shipperName]
            .join(" ")
            .toLowerCase()
            .includes(q.toLowerCase())
    );

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Admin / Bookings
          </div>
          <h1 className="mt-1 text-2xl font-black text-foreground">
            All Bookings
          </h1>
        </div>
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search ref, carrier, route, shipper…"
          className="h-10 w-72 rounded-xl border border-border bg-card px-3 text-sm"
        />
      </div>

      <LiveDataBanner domain="bookings" />

      <div className="flex flex-wrap gap-2">
        {FILTERS.map(f => {
          const count =
            f === "All"
              ? bookings.length
              : bookings.filter(b => b.status === f).length;
          return (
            <button
              key={f}
              onClick={() => setTab(f)}
              className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                tab === f
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary"
              }`}
            >
              {f} <span className="opacity-70">({count})</span>
            </button>
          );
        })}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
        <table className="w-full text-sm">
          <thead className="bg-surface text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-5 py-3 text-left">Ref</th>
              <th className="px-5 py-3 text-left">Shipper</th>
              <th className="px-5 py-3 text-left">Carrier</th>
              <th className="px-5 py-3 text-left">Route</th>
              <th className="px-5 py-3 text-left">ETD</th>
              <th className="px-5 py-3 text-right">Base</th>
              <th className="px-5 py-3 text-right">Markup</th>
              <th className="px-5 py-3 text-right">Total</th>
              <th className="px-5 py-3 text-left">Status</th>
              <th className="px-5 py-3 text-right" />
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={10}
                  className="px-5 py-12 text-center text-sm text-muted-foreground"
                >
                  No bookings match this view.
                </td>
              </tr>
            )}
            {filtered.map(b => (
              <tr
                key={b.ref}
                className="border-t border-border hover:bg-surface"
              >
                <td className="px-5 py-3 font-mono text-xs font-bold text-primary">
                  {b.ref}
                </td>
                <td className="px-5 py-3 text-foreground">{b.shipperName}</td>
                <td className="px-5 py-3 text-muted-foreground">
                  {b.carrierName}
                </td>
                <td className="px-5 py-3 text-muted-foreground">
                  {b.pol} → {b.pod}
                </td>
                <td className="px-5 py-3">{dt(b.etd)}</td>
                <td className="px-5 py-3 text-right">{usd(b.baseFreight)}</td>
                <td className="px-5 py-3 text-right">{b.markupPct}%</td>
                <td className="px-5 py-3 text-right font-bold">
                  {usd(b.total)}
                </td>
                <td className="px-5 py-3">
                  <StatusBadge tone={STATUS_TONE[b.status] ?? "slate"}>
                    {b.status}
                  </StatusBadge>
                </td>
                <td className="px-5 py-3 text-right">
                  <Link
                    href={`/admin/bookings/${b.ref}`}
                    className="text-xs font-bold text-primary hover:underline"
                  >
                    Open →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
