"use client";
import { useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  StatusBadge,
  type Tone,
} from "@/components/logistics/common/StatusBadge";
import { LiveDataBanner } from "@/components/logistics/common/LiveDataBanner";
import { useStore, type Booking } from "@/lib/logistics/store";
import { bookingsFromDtos } from "@/lib/logistics/adapters";
import {
  acceptBooking,
  rejectBooking,
  LogisticsApiError,
} from "@/lib/logistics/services";
import { dt } from "@/lib/logistics/format";

// Bookings Ubuntu Africa has routed to this carrier.
//
// The list is the same `GET /logistics/bookings/` the customer uses; the server
// scopes it to the carrier. There is no browser-side stage control anywhere on
// this page — accepting and rejecting are the only two writes, both server-run.
// Accept moves the booking to LOADED and mints the tracking number; reject
// cancels it with the recorded reason (and is idempotent).
//
// No money is rendered. `booking.total` is the price the customer pays and
// therefore encodes Ubuntu's margin.

const STATUS_TONE: Record<string, Tone> = {
  "IN TRANSIT": "teal",
  DELIVERED: "green",
  "AT PORT": "amber",
  "PENDING DOCS": "amber",
  "PENDING MARKUP": "amber",
  CONFIRMED: "purple",
  LOADED: "teal",
  CANCELLED: "red",
};

const CLOSED = ["LOADED", "IN TRANSIT", "DELIVERED", "CANCELLED"];

export default function CarrierBookings() {
  const { bookings, setBookings } = useStore();
  const [busy, setBusy] = useState<string | null>(null);
  const [accept, setAccept] = useState<Booking | null>(null);
  const [tracking, setTracking] = useState("");
  const [reject, setReject] = useState<Booking | null>(null);
  const [reason, setReason] = useState("");

  const merge = (dto: Parameters<typeof bookingsFromDtos>[0][number]) => {
    const updated = { ...bookingsFromDtos([dto])[0], live: true };
    setBookings(prev => prev.map(b => (b.ref === updated.ref ? updated : b)));
  };

  const doAccept = async () => {
    if (!accept) return;
    setBusy(accept.ref);
    try {
      const updated = await acceptBooking(accept.ref, tracking || undefined);
      merge(updated);
      toast.success(`${accept.ref} accepted — customer notified`);
      setAccept(null);
      setTracking("");
    } catch (err) {
      toast.error(
        err instanceof LogisticsApiError
          ? err.message
          : "Could not accept the booking"
      );
    } finally {
      setBusy(null);
    }
  };

  const doReject = async () => {
    if (!reject) return;
    setBusy(reject.ref);
    try {
      const updated = await rejectBooking(reject.ref, reason || undefined);
      merge(updated);
      toast.success(`${reject.ref} rejected`);
      setReject(null);
      setReason("");
    } catch (err) {
      toast.error(
        err instanceof LogisticsApiError
          ? err.message
          : "Could not reject the booking"
      );
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 lg:px-8">
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Carrier / Bookings
        </div>
        <h1 className="mt-1 text-2xl font-black text-foreground">
          Bookings Received
        </h1>
        <p className="text-sm text-muted-foreground">
          Requests routed to you through Ubuntu Africa. Accept to open the
          shipment, or reject with a reason.
        </p>
      </div>

      <LiveDataBanner domain="bookings" />

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3 text-left">Ref</th>
                <th className="px-5 py-3 text-left">Shipper</th>
                <th className="px-5 py-3 text-left">Route</th>
                <th className="px-5 py-3 text-left">Cargo</th>
                <th className="px-5 py-3 text-left">ETD</th>
                <th className="px-5 py-3 text-left">VGM</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(b => {
                const actionable = !CLOSED.includes(b.status);
                return (
                  <tr
                    key={b.ref}
                    className="border-t border-border hover:bg-surface"
                  >
                    <td className="px-5 py-3 font-mono text-xs font-bold text-primary">
                      {b.ref}
                    </td>
                    <td className="px-5 py-3 text-foreground">
                      {b.shipperName}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {b.pol} → {b.pod}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {b.containers} × {b.containerType ?? "—"}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {b.etd ? dt(b.etd) : "—"}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge
                        tone={
                          b.documents.VGM === "complete" ? "green" : "amber"
                        }
                      >
                        {b.documents.VGM}
                      </StatusBadge>
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge tone={STATUS_TONE[b.status] ?? "slate"}>
                        {b.status}
                      </StatusBadge>
                    </td>
                    <td className="px-5 py-3 text-right">
                      {actionable ? (
                        <div className="inline-flex gap-1.5">
                          <button
                            onClick={() => setAccept(b)}
                            disabled={busy === b.ref}
                            className="rounded-lg bg-success px-2.5 py-1 text-xs font-bold text-white hover:opacity-90 disabled:opacity-50"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => setReject(b)}
                            disabled={busy === b.ref}
                            className="rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-bold hover:bg-muted disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {bookings.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-12 text-center text-sm text-muted-foreground"
                  >
                    No bookings have been routed to you yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={!!accept} onOpenChange={o => !o && setAccept(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Accept booking {accept?.ref}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            This opens the shipment and notifies the customer. Optionally record
            the carrier booking or tracking number.
          </p>
          <input
            value={tracking}
            onChange={e => setTracking(e.target.value)}
            placeholder="Tracking / carrier booking number (optional)"
            className="mt-3 h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-primary"
          />
          <div className="mt-4 flex justify-end gap-2">
            <button
              onClick={() => setAccept(null)}
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-bold"
            >
              Cancel
            </button>
            <button
              onClick={doAccept}
              disabled={busy === accept?.ref}
              className="rounded-lg bg-success px-3 py-1.5 text-xs font-bold text-white disabled:opacity-60"
            >
              {busy === accept?.ref ? "Accepting…" : "Accept booking"}
            </button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!reject} onOpenChange={o => !o && setReject(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject booking {reject?.ref}</DialogTitle>
          </DialogHeader>
          <textarea
            value={reason}
            onChange={e => setReason(e.target.value)}
            placeholder="Reason for rejection (sent to the shipper)"
            rows={4}
            className="mt-2 w-full rounded-xl border border-border bg-surface p-3 text-sm outline-none focus:border-primary"
          />
          <div className="mt-3 flex justify-end gap-2">
            <button
              onClick={() => setReject(null)}
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-bold"
            >
              Cancel
            </button>
            <button
              onClick={doReject}
              disabled={busy === reject?.ref}
              className="rounded-lg bg-destructive px-3 py-1.5 text-xs font-bold text-white disabled:opacity-60"
            >
              {busy === reject?.ref ? "Rejecting…" : "Reject"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
