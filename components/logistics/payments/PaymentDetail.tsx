"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Wallet,
  ShieldCheck,
  CheckCircle2,
  Download,
  ArrowRight,
  Loader2,
  Building,
} from "lucide-react";
import { useStore } from "@/lib/logistics/store";
import { useLogisticsUser } from "@/lib/logistics/useLogisticsUser";
import { useLogisticsBasePath } from "@/lib/logistics/useLogisticsBasePath";
import { usd2 } from "@/lib/logistics/format";
import { generateInvoice } from "@/lib/logistics/pdf/invoice";
import { SUPPORT } from "@/lib/logistics/constants";
import {
  payBooking,
  invoicePdfUrl,
  LogisticsApiError,
} from "@/lib/logistics/services";
import { useCheckout } from "@/lib/logistics/useLogisticsHydrate";

export default function PaymentPage({ bookingId }: { bookingId: string }) {
  const { bookings, addNotification, markPaid, advanceStage } = useStore();
  const { user } = useLogisticsUser();
  const base = useLogisticsBasePath();
  const router = useRouter();
  const booking = bookings.find(b => b.ref === bookingId);
  const [stage, setStage] = useState<"summary" | "processing" | "success">(
    "summary"
  );
  const [invoiceRef, setInvoiceRef] = useState("");
  // The platform issues the invoice for a live booking; its amount due, invoice
  // number and bank details supersede the local surcharge table.
  const { data: checkout } = useCheckout(bookingId);

  if (!booking) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-foreground">Booking not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Reference {bookingId} doesn’t exist in your account.
        </p>
      </div>
    );
  }

  // A local fixture, shown only for records with no platform counterpart. A
  // live booking's money comes from checkout, or the hydrated booking, and is
  // never mixed with these invented surcharge lines.
  const localSurcharges = {
    thcOrigin: 150,
    thcDest: 125,
    bl: 75,
    isps: 25,
    baf: 85,
    caf: 45,
  };
  const localSub = Object.values(localSurcharges).reduce((s, v) => s + v, 0);
  const localTotal =
    booking.baseFreight +
    localSub +
    Math.round((booking.baseFreight * booking.markupPct) / 100);

  // The amount actually due: the platform's invoice when it answered, else the
  // hydrated booking's own total (a live booking), else the local fixture.
  const total =
    checkout?.amountDue ?? (booking.live ? booking.total : localTotal);
  // Split the authoritative total into freight and surcharges so the two lines
  // always add up to it. Only used for live bookings.
  const liveFees = checkout ? checkout.surcharges : booking.surcharges;
  const liveFreight = Math.max(0, total - liveFees);
  const bank = checkout?.bank ?? {
    bank: "Ubuntu Trust Bank",
    account: "2026-4471-882",
    swift: "UBNTNGLA",
    reference: booking.ref,
  };

  const pay = async () => {
    setStage("processing");
    const ref =
      checkout?.invoiceRef ??
      `INV-${booking.ref.replace(/\D/g, "").padStart(8, "0")}`;

    if (booking.live) {
      // The platform records the payment and confirms the booking server-side.
      // It is idempotent, so a double-click cannot charge twice.
      try {
        const res = await payBooking(booking.ref, "wallet");
        markPaid(booking.ref);
        setInvoiceRef(ref);
        setStage("success");
        toast.success(
          res.idempotent_replay
            ? "Already paid — no new charge made"
            : "Payment successful"
        );
        return;
      } catch (err) {
        toast.error(
          err instanceof LogisticsApiError
            ? err.message
            : "Could not record the payment"
        );
        setStage("summary");
        return;
      }
    }

    await new Promise(r => setTimeout(r, 1500));
    setInvoiceRef(ref);
    markPaid(booking.ref);
    advanceStage(
      booking.ref,
      2,
      `Payment ${ref} settled via UbuntuWallet`,
      "cargo_owner"
    );
    setStage("success");
    addNotification({
      kind: "payment_received",
      audience: "cargo_owner",
      audienceTarget: user?.email ?? booking.shipperEmail,
      title: "Payment received",
      body: `${ref} issued for booking ${booking.ref}.`,
      href: `${base}/bookings/${booking.ref}`,
    });
    toast.success("Payment successful");
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 lg:px-8">
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Checkout
        </div>
        <h1 className="mt-1 text-2xl font-black text-foreground">
          Pay for {booking.ref}
        </h1>
      </div>

      {stage !== "success" && (
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-3">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Booking summary
              </div>
              <div className="mt-2 font-mono text-sm font-bold text-primary">
                {booking.ref}
              </div>
              <div className="mt-1 text-sm text-foreground">
                {booking.carrierName} · {booking.type}
              </div>
              <div className="text-xs text-muted-foreground">
                {booking.pol} → {booking.pod}
              </div>

              <div className="mt-5 space-y-2 text-sm">
                {booking.live ? (
                  <>
                    <Row
                      k="All-inclusive ocean freight"
                      v={usd2(liveFreight)}
                    />
                    <Row
                      k="Surcharges (THC, B/L, ISPS, BAF, CAF)"
                      v={usd2(liveFees)}
                    />
                  </>
                ) : (
                  <>
                    <Row
                      k="All-inclusive ocean freight"
                      v={usd2(
                        booking.baseFreight +
                          Math.round(
                            (booking.baseFreight * booking.markupPct) / 100
                          )
                      )}
                    />
                    <Row
                      k="Terminal handling (origin & destination)"
                      v={usd2(
                        localSurcharges.thcOrigin + localSurcharges.thcDest
                      )}
                    />
                    <Row k="Documentation (B/L)" v={usd2(localSurcharges.bl)} />
                    <Row
                      k="ISPS security surcharge"
                      v={usd2(localSurcharges.isps)}
                    />
                    <Row
                      k="Bunker adjustment (BAF)"
                      v={usd2(localSurcharges.baf)}
                    />
                    <Row
                      k="Currency adjustment (CAF)"
                      v={usd2(localSurcharges.caf)}
                    />
                  </>
                )}
                <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-base font-black text-foreground">
                  <span>Total due</span>
                  <span>{usd2(total)}</span>
                </div>
                <div className="pt-1 text-xs text-muted-foreground">
                  All charges included. No hidden fees.
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-2">
            <button
              onClick={pay}
              disabled={stage === "processing"}
              className="flex w-full items-center justify-center gap-3 rounded-2xl bg-purple-gradient px-6 py-5 text-base font-black text-white shadow-elevated transition hover:opacity-95 disabled:opacity-60"
            >
              {stage === "processing" ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" /> Processing…
                </>
              ) : (
                <>
                  <Wallet className="h-5 w-5" /> Pay with UbuntuWallet{" "}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <div className="rounded-2xl border border-border bg-card p-5 text-sm shadow-card">
              <div className="flex items-center gap-2 font-bold text-foreground">
                <Building className="h-4 w-4 text-primary" /> Bank transfer
              </div>
              <div className="mt-3 space-y-1.5 text-xs">
                <BankRow k="Bank" v={bank.bank} />
                <BankRow k="Account" v={bank.account} />
                <BankRow k="SWIFT" v={bank.swift} />
                <BankRow k="Reference" v={bank.reference} />
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-xl bg-teal/5 p-3 text-xs text-muted-foreground">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
              Payments processed securely through UbuntuWallet. Funds settle to
              carrier on bill of lading release.
            </div>
          </div>
        </div>
      )}

      {stage === "success" && (
        <div className="rounded-3xl border border-success/30 bg-card p-10 text-center shadow-elevated">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-success/10 text-success">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h2 className="mt-4 text-2xl font-black text-foreground">
            Payment Successful
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Invoice{" "}
            <span className="font-mono font-bold text-primary">
              {invoiceRef}
            </span>{" "}
            generated.
          </p>
          <p className="text-sm text-muted-foreground">
            Confirmation sent to {user?.email ?? booking.shipperEmail}.
          </p>
          <div className="mt-2 text-2xl font-black text-foreground">
            {usd2(total)}
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              onClick={() => {
                // Live invoices are rendered by the platform's finance team; a
                // locally-drawn PDF would carry the wrong number and layout.
                if (booking.live) {
                  window.open(invoicePdfUrl(invoiceRef), "_blank", "noopener");
                } else {
                  generateInvoice(booking);
                }
                toast.success("Invoice downloaded");
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-bold hover:border-primary"
            >
              <Download className="h-4 w-4" /> Download Commercial Invoice
            </button>
            <button
              onClick={() => router.push(`${base}/wallet`)}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-bold hover:border-primary"
            >
              <Wallet className="h-4 w-4" /> Open UbuntuWallet
            </button>
            <button
              onClick={() => router.push(`${base}/bookings/${booking.ref}`)}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground hover:opacity-90"
            >
              Open Shipment <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div className="text-center text-xs text-muted-foreground">
        Questions about this invoice? Email{" "}
        <a
          className="font-semibold text-primary"
          href={`mailto:${SUPPORT.email}`}
        >
          {SUPPORT.email}
        </a>
      </div>
    </div>
  );
}

function Row({ k, v, muted }: { k: string; v: string; muted?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className={muted ? "text-muted-foreground" : "text-foreground"}>
        {k}
      </span>
      <span className="font-mono font-semibold text-foreground">{v}</span>
    </div>
  );
}
function BankRow({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{k}</span>
      <span className="font-mono font-semibold text-foreground">{v}</span>
    </div>
  );
}
