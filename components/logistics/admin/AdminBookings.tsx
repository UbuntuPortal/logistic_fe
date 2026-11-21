"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  StatusBadge,
  type Tone,
} from "@/components/logistics/common/StatusBadge";
import { dt } from "@/lib/logistics/format";
import { describeAdminError } from "@/lib/logistics/admin/queries";
import {
  BOOKING_STATUSES,
  useAdminBookings,
  type BookingMode,
} from "@/lib/logistics/admin/bookings";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/logistics/carrier/CarrierStates";

// Every booking on the platform (ADM-10). Search, status and mode are sent to
// `GET /logistics/bookings/` as `q`, `status` and `mode`; the rows come back
// already filtered and nothing is filtered or totalled here. Amounts, status
// and stage label are rendered exactly as the server sends them.

export const BOOKING_TONE: Record<string, Tone> = {
  "PENDING RATE": "slate",
  "PENDING MARKUP": "amber",
  "PENDING QUOTATION": "amber",
  "AWAITING PAYMENT": "amber",
  CONFIRMED: "purple",
  LOADED: "teal",
  "IN TRANSIT": "teal",
  "AT PORT": "amber",
  "PENDING DOCS": "amber",
  DELIVERED: "green",
  CANCELLED: "red",
};

/** A server amount in the booking's own currency; "—" when absent. */
export function bookingMoney(
  v: string | number | null | undefined,
  currency?: string | null
) {
  const n = typeof v === "number" ? v : Number(v);
  if (v === null || v === undefined || v === "" || !Number.isFinite(n))
    return "—";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
      maximumFractionDigits: 2,
    }).format(n);
  } catch {
    return `${n.toFixed(2)} ${currency ?? ""}`.trim();
  }
}

/** Wait for typing to pause before asking the server again. */
const SEARCH_DEBOUNCE_MS = 300;

export default function AdminBookings() {
  const [typed, setTyped] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [mode, setMode] = useState<BookingMode | "">("");

  useEffect(() => {
    const t = setTimeout(() => setQ(typed.trim()), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [typed]);

  const list = useAdminBookings({ q, status, mode });
  const rows = list.data ?? [];
  const filtered = !!(q || status || mode);

  const select =
    "h-10 rounded-xl border border-border bg-card px-3 text-sm text-foreground";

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
        <div className="flex flex-wrap gap-2">
          <input
            value={typed}
            onChange={e => setTyped(e.target.value)}
            placeholder="Search ref, carrier, port, shipper…"
            aria-label="Search bookings"
            className="h-10 w-72 max-w-full rounded-xl border border-border bg-card px-3 text-sm"
          />
          <select
            value={status}
            onChange={e => setStatus(e.target.value)}
            aria-label="Status"
            className={select}
          >
            <option value="">All statuses</option>
            {BOOKING_STATUSES.map(s => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={mode}
            onChange={e => setMode(e.target.value as BookingMode | "")}
            aria-label="Mode"
            className={select}
          >
            <option value="">Sea &amp; Air</option>
            <option value="Sea">Sea</option>
            <option value="Air">Air</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        {list.isLoading ? (
          <LoadingState label="Loading bookings…" />
        ) : list.isError ? (
          <ErrorState
            error={list.error}
            onRetry={() => list.refetch()}
            retrying={list.isFetching}
            describe={describeAdminError}
          />
        ) : rows.length === 0 ? (
          <EmptyState>
            {filtered
              ? "No bookings match these filters."
              : "No bookings on the platform yet."}
          </EmptyState>
        ) : (
          <div
            className={`overflow-x-auto transition-opacity ${
              list.isPlaceholderData ? "opacity-60" : ""
            }`}
            aria-busy={list.isFetching}
          >
            <table className="w-full text-sm">
              <thead className="bg-surface text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 text-left">Ref</th>
                  <th className="px-5 py-3 text-left">Shipper</th>
                  <th className="px-5 py-3 text-left">Carrier</th>
                  <th className="px-5 py-3 text-left">Route</th>
                  <th className="px-5 py-3 text-left">ETD</th>
                  <th className="px-5 py-3 text-right">Total</th>
                  <th className="px-5 py-3 text-left">Payment</th>
                  <th className="px-5 py-3 text-left">Status</th>
                  <th className="px-5 py-3 text-right" />
                </tr>
              </thead>
              <tbody>
                {rows.map(b => (
                  <tr
                    key={b.ref}
                    className="border-t border-border hover:bg-surface"
                  >
                    <td className="px-5 py-3 font-mono text-xs font-bold text-primary">
                      {b.ref}
                      <div className="font-sans text-[11px] font-normal text-muted-foreground">
                        {b.mode}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-foreground">
                      {b.shipper_name || "—"}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {b.carrier_name || "—"}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {b.pol ?? b.pol_code ?? "—"} →{" "}
                      {b.pod ?? b.pod_code ?? "—"}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {b.etd ? dt(b.etd) : "—"}
                    </td>
                    <td className="px-5 py-3 text-right font-bold">
                      {bookingMoney(b.total, b.currency)}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge
                        tone={b.payment_status === "paid" ? "green" : "amber"}
                      >
                        {b.payment_status}
                      </StatusBadge>
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge tone={BOOKING_TONE[b.status] ?? "slate"}>
                        {b.status}
                      </StatusBadge>
                      {b.stage_label && (
                        <div className="mt-1 text-[11px] text-muted-foreground">
                          {b.stage_label}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        href={`/admin/bookings/${encodeURIComponent(b.ref)}`}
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
        )}
      </div>
    </div>
  );
}
