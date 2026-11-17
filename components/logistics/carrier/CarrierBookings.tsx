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
import { dt } from "@/lib/logistics/format";
import {
  canCarrierAct,
  describeError,
  useAcceptBooking,
  useCarrierBookings,
  useRejectBooking,
  type BookingDto,
} from "@/lib/logistics/carrier/queries";
import { EmptyState, ErrorState, LoadingState } from "./CarrierStates";

// Bookings Ubuntu Africa has routed to this carrier (FE-06/07/08).
//
// The list is `GET /logistics/bookings/`, scoped server-side to the carrier.
// Rows render the platform's own fields — status, stage label, tracking ID —
// with no locally derived lifecycle. Accept and reject are the only writes;
// each renders the booking the server returns and refetches the inbox. A
// failed call leaves the row untouched and keeps the dialog open.
//
// Money: only `base_freight` (the carrier's net rate × containers) is shown.
// `total` is what the customer pays and encodes Ubuntu's margin.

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

/** Minimum reason length: enough to rule out "x" or "no". */
const MIN_REASON = 10;

const money = (amount: string | null | undefined, currency?: string) => {
  const n = Number(amount);
  if (amount == null || Number.isNaN(n)) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency || "USD",
    maximumFractionDigits: 0,
  }).format(n);
};

export default function CarrierBookings() {
  const query = useCarrierBookings();
  const acceptMut = useAcceptBooking();
  const rejectMut = useRejectBooking();
  const [accept, setAccept] = useState<BookingDto | null>(null);
  const [tracking, setTracking] = useState("");
  const [acceptError, setAcceptError] = useState<string | null>(null);
  const [reject, setReject] = useState<BookingDto | null>(null);
  const [reason, setReason] = useState("");
  const [rejectError, setRejectError] = useState<string | null>(null);

  const bookings = query.data ?? [];
  const busyRef =
    (acceptMut.isPending && acceptMut.variables?.ref) ||
    (rejectMut.isPending && rejectMut.variables?.ref) ||
    null;

  const openAccept = (b: BookingDto) => {
    setAccept(b);
    setTracking("");
    setAcceptError(null);
  };
  const openReject = (b: BookingDto) => {
    setReject(b);
    setReason("");
    setRejectError(null);
  };

  const doAccept = () => {
    if (!accept) return;
    setAcceptError(null);
    acceptMut.mutate(
      { ref: accept.ref, trackingNumber: tracking.trim() || undefined },
      {
        onSuccess: updated => {
          toast.success(
            `${updated.ref} · ${updated.status}${
              updated.tracking_id ? ` · tracking ${updated.tracking_id}` : ""
            }`
          );
          setAccept(null);
        },
        onError: err => setAcceptError(describeError(err)),
      }
    );
  };

  const trimmedReason = reason.trim();
  const reasonOk = trimmedReason.length >= MIN_REASON;

  const doReject = () => {
    if (!reject || !reasonOk) return;
    setRejectError(null);
    rejectMut.mutate(
      { ref: reject.ref, reason: trimmedReason },
      {
        onSuccess: updated => {
          toast.success(`${updated.ref} · ${updated.status}`);
          setReject(null);
        },
        // Keep the dialog and the typed reason so it can be corrected.
        onError: err => setRejectError(describeError(err)),
      }
    );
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

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        {query.isLoading ? (
          <LoadingState label="Loading your bookings…" />
        ) : query.isError ? (
          <ErrorState
            error={query.error}
            onRetry={() => query.refetch()}
            retrying={query.isFetching}
          />
        ) : bookings.length === 0 ? (
          <EmptyState>No bookings have been routed to you yet.</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-surface text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 text-left">Ref</th>
                  <th className="px-5 py-3 text-left">Shipper</th>
                  <th className="px-5 py-3 text-left">Lane</th>
                  <th className="px-5 py-3 text-left">Cargo</th>
                  <th className="px-5 py-3 text-right">Freight (net)</th>
                  <th className="px-5 py-3 text-left">ETD</th>
                  <th className="px-5 py-3 text-left">Status</th>
                  <th className="px-5 py-3 text-left">Tracking</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map(b => {
                  const actionable = canCarrierAct(b);
                  const busy = busyRef === b.ref;
                  return (
                    <tr
                      key={b.ref}
                      className="border-t border-border hover:bg-surface"
                    >
                      <td className="px-5 py-3 font-mono text-xs font-bold text-primary">
                        {b.ref}
                      </td>
                      <td className="px-5 py-3 text-foreground">
                        {b.shipper_name || "—"}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {b.pol ?? b.pol_code ?? "—"} →{" "}
                        {b.pod ?? b.pod_code ?? "—"}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {b.containers} × {b.container_type ?? "—"}
                        {b.commodity ? (
                          <div className="text-[11px]">{b.commodity}</div>
                        ) : null}
                      </td>
                      <td className="px-5 py-3 text-right font-semibold text-foreground">
                        {money(b.base_freight, b.currency)}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {b.etd ? dt(b.etd) : "—"}
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge tone={STATUS_TONE[b.status] ?? "slate"}>
                          {b.status}
                        </StatusBadge>
                        {b.stage_label && (
                          <div className="mt-1 text-[11px] text-muted-foreground">
                            {b.stage_label}
                          </div>
                        )}
                        {b.status === "CANCELLED" && b.cancellation_reason && (
                          <div
                            className="mt-1 max-w-[16rem] truncate text-[11px] text-muted-foreground"
                            title={b.cancellation_reason}
                          >
                            Reason: {b.cancellation_reason}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-foreground">
                        {b.tracking_id || "—"}
                      </td>
                      <td className="px-5 py-3 text-right">
                        {actionable ? (
                          <div className="inline-flex gap-1.5">
                            <button
                              onClick={() => openAccept(b)}
                              disabled={busy}
                              className="rounded-lg bg-success px-2.5 py-1 text-xs font-bold text-white hover:opacity-90 disabled:opacity-50"
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => openReject(b)}
                              disabled={busy}
                              className="rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-bold hover:bg-muted disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            —
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Dialog
        open={!!accept}
        onOpenChange={o => !o && !acceptMut.isPending && setAccept(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Accept booking {accept?.ref}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            This opens the shipment and notifies the customer. Enter your
            carrier booking or tracking number if you have one; otherwise the
            platform assigns one.
          </p>
          <input
            value={tracking}
            onChange={e => setTracking(e.target.value)}
            placeholder="Tracking / carrier booking number (optional)"
            className="mt-3 h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-primary"
          />
          {acceptError && (
            <p
              role="alert"
              className="mt-3 rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              {acceptError}
            </p>
          )}
          <div className="mt-4 flex justify-end gap-2">
            <button
              onClick={() => setAccept(null)}
              disabled={acceptMut.isPending}
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-bold disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              onClick={doAccept}
              disabled={acceptMut.isPending}
              className="rounded-lg bg-success px-3 py-1.5 text-xs font-bold text-white disabled:opacity-60"
            >
              {acceptMut.isPending ? "Accepting…" : "Accept booking"}
            </button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!reject}
        onOpenChange={o => !o && !rejectMut.isPending && setReject(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject booking {reject?.ref}</DialogTitle>
          </DialogHeader>
          <textarea
            value={reason}
            onChange={e => setReason(e.target.value)}
            placeholder="Reason for rejection, e.g. no space on this sailing (sent to the shipper)"
            rows={4}
            className="mt-2 w-full rounded-xl border border-border bg-surface p-3 text-sm outline-none focus:border-primary"
          />
          <p className="mt-1 text-[11px] text-muted-foreground">
            {reasonOk
              ? "The reason is recorded on the booking."
              : `Please give a reason (at least ${MIN_REASON} characters).`}
          </p>
          {rejectError && (
            <p
              role="alert"
              className="mt-3 rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              {rejectError}
            </p>
          )}
          <div className="mt-3 flex justify-end gap-2">
            <button
              onClick={() => setReject(null)}
              disabled={rejectMut.isPending}
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-bold disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              onClick={doReject}
              disabled={rejectMut.isPending || !reasonOk}
              className="rounded-lg bg-destructive px-3 py-1.5 text-xs font-bold text-white disabled:opacity-60"
            >
              {rejectMut.isPending ? "Rejecting…" : "Reject"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
