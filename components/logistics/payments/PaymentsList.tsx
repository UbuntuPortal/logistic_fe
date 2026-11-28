"use client";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Download, Wallet, CreditCard, Loader2 } from "lucide-react";
import { StatusBadge } from "@/components/logistics/common/StatusBadge";
import { LiveDataBanner } from "@/components/logistics/common/LiveDataBanner";
import { useLogisticsUser } from "@/lib/logistics/useLogisticsUser";
import { useLogisticsBasePath } from "@/lib/logistics/useLogisticsBasePath";
import { useStore } from "@/lib/logistics/store";
import { usd2, dt } from "@/lib/logistics/format";
import { generateInvoice } from "@/lib/logistics/pdf/invoice";
import { payBooking, LogisticsApiError } from "@/lib/logistics/services";
import type { Booking } from "@/lib/logistics/store";

type Row = {
  invoiceRef: string;
  booking: Booking;
  date: string;
  amount: number;
  status: "paid" | "pending" | "overdue";
  /** True when this row came from the platform's invoice feed. */
  live: boolean;
};

export default function PaymentsList() {
  const { user } = useLogisticsUser();
  const { bookings, payments, sample, applyMarkup, markPaid } = useStore();
  const base = useLogisticsBasePath();
  const router = useRouter();

  const items = useMemo<Row[]>(() => {
    // Platform invoices are authoritative when present; bookings that never
    // generated one are still listed from the store so nothing disappears.
    const fromInvoices: Row[] = payments.map(p => {
      const booking = bookings.find(b => b.ref === p.bookingRef);
      return {
        invoiceRef: p.ref,
        booking: booking ?? minimalBooking(p.bookingRef),
        date: p.issuedAt,
        amount: p.amount,
        status: p.status,
        live: true,
      };
    });

    const invoicedRefs = new Set(fromInvoices.map(r => r.booking.ref));
    const fromBookings: Row[] = bookings
      .filter(b => !invoicedRefs.has(b.ref))
      // Hydrated bookings carry no shipper email (the platform scopes the list
      // to the caller); only locally-created rows are filtered by owner.
      .filter(
        b => !b.shipperEmail || !user?.email || b.shipperEmail === user.email
      )
      .map(b => {
        const isPaid = b.paymentStatus === "paid";
        return {
          invoiceRef: `INV-2026-${b.ref.split("-").pop()}`,
          booking: b,
          date: b.createdAt,
          amount: b.total,
          status: isPaid ? "paid" : "pending",
          live: false,
        };
      });

    return [...fromInvoices, ...fromBookings].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, [bookings, payments, user?.email]);

  const totalPaid = items
    .filter(i => i.status === "paid")
    .reduce((s, i) => s + i.amount, 0);
  const totalPending = items
    .filter(i => i.status !== "paid")
    .reduce((s, i) => s + i.amount, 0);

  const pay = async (row: Row) => {
    if (!row.live) {
      // Locally-created booking with no platform record behind it — settle the
      // store copy so the flow still completes.
      markPaid(row.booking.ref);
      applyMarkup(row.booking.ref, row.booking.markupPct || 5);
      toast.success(`Payment of ${usd2(row.amount)} recorded`);
      return;
    }
    try {
      const res = await payBooking(row.booking.ref, "wallet");
      markPaid(row.booking.ref);
      toast.success(
        res.idempotent_replay
          ? "Already paid — no new charge made"
          : `Payment of ${usd2(row.amount)} recorded · booking ${res.booking_status}`
      );
    } catch (err) {
      toast.error(
        err instanceof LogisticsApiError
          ? err.message
          : "Could not record the payment"
      );
    }
  };

  const download = async (row: Row) => {
    if (row.live) {
      const { invoicePdfUrl } = await import("@/lib/logistics/services");
      window.open(invoicePdfUrl(row.invoiceRef), "_blank", "noopener");
      return;
    }
    try {
      generateInvoice(row.booking);
      toast.success("Invoice downloaded");
    } catch {
      toast.error("Unable to generate the PDF");
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 lg:px-8">
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Payments
        </div>
        <h1 className="mt-1 text-2xl font-black text-foreground">
          Payments &amp; Invoices
        </h1>
        <p className="text-sm text-muted-foreground">
          Pay through UbuntuWallet or bank transfer. Invoices auto-issued.
        </p>
      </div>

      <LiveDataBanner domain="payments" />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Total paid
          </div>
          <div className="mt-2 text-3xl font-black text-success">
            {usd2(totalPaid)}
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Outstanding
          </div>
          <div className="mt-2 text-3xl font-black text-warning-foreground">
            {usd2(totalPending)}
          </div>
        </div>
        <div className="rounded-2xl bg-purple-gradient p-5 text-white shadow-elevated">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/70">
            <Wallet className="h-4 w-4" /> UbuntuWallet
          </div>
          <div className="mt-2 text-lg font-bold">
            Pay seamlessly — settle in seconds
          </div>
          <button
            onClick={() => router.push(`${base}/wallet`)}
            className="mt-3 inline-flex items-center gap-1 rounded-lg bg-white/20 px-3 py-1.5 text-xs font-bold text-white backdrop-blur hover:bg-white/30"
          >
            Top up wallet →
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3 text-left">Invoice #</th>
                <th className="px-5 py-3 text-left">Booking</th>
                <th className="px-5 py-3 text-left">Date</th>
                <th className="px-5 py-3 text-right">Amount</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map(i => {
                const tone =
                  i.status === "paid"
                    ? "green"
                    : i.status === "pending"
                      ? "amber"
                      : "red";
                return (
                  <tr
                    key={i.invoiceRef}
                    className="border-t border-border hover:bg-surface"
                  >
                    <td className="px-5 py-3 font-mono text-xs font-bold text-primary">
                      {i.invoiceRef}
                    </td>
                    <td className="px-5 py-3 text-foreground">
                      <button
                        onClick={() =>
                          router.push(`${base}/bookings/${i.booking.ref}`)
                        }
                        className="text-left hover:underline"
                      >
                        {i.booking.ref}
                        {i.booking.carrierName
                          ? ` — ${i.booking.carrierName}`
                          : ""}
                      </button>
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {i.date ? dt(i.date) : "—"}
                    </td>
                    <td className="px-5 py-3 text-right font-bold">
                      {usd2(i.amount)}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge tone={tone}>
                        {i.status === "paid"
                          ? "Paid"
                          : i.status === "pending"
                            ? "Pending"
                            : "Overdue"}
                      </StatusBadge>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        {i.status !== "paid" && (
                          <button
                            onClick={() => pay(i)}
                            disabled={sample.payments && i.live}
                            className="inline-flex items-center gap-1 rounded-lg bg-purple-gradient px-3 py-1.5 text-xs font-bold text-white shadow-elevated disabled:opacity-50"
                          >
                            <CreditCard className="h-3 w-3" /> Pay now
                          </button>
                        )}
                        <button
                          onClick={() => download(i)}
                          disabled={!i.live && !i.booking.carrierName}
                          className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-bold hover:bg-muted disabled:opacity-50"
                        >
                          <Download className="h-3 w-3" /> PDF
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {items.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-sm text-muted-foreground"
                  >
                    No invoices yet. Book a shipment to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {sample.payments && payments.length > 0 && (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Loader2 className="h-3 w-3" /> Platform invoice feed unavailable —
          retrying on next load.
        </p>
      )}
    </div>
  );
}

/** Placeholder row for an invoice whose booking is not in the local store. */
function minimalBooking(ref: string): Booking {
  return {
    ref,
    mode: "Sea",
    type: "",
    carrierId: "",
    carrierName: "",
    shipperEmail: "",
    shipperName: "",
    pol: "",
    polCode: "",
    pod: "",
    podCode: "",
    containers: 0,
    baseFreight: 0,
    surcharges: 0,
    markupPct: 0,
    total: 0,
    status: "AWAITING PAYMENT",
    stage: 0,
    stageHistory: [],
    paymentStatus: "unpaid",
    eta: "",
    etd: "",
    createdAt: "",
    documents: {
      VGM: "locked",
      SI: "locked",
      HBL: "locked",
      EIR: "locked",
      AWB: "locked",
      Invoice: "locked",
    },
  };
}
