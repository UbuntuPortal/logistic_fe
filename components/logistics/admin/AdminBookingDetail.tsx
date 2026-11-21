"use client";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import {
  ArrowLeft,
  Ban,
  CheckCircle2,
  Download,
  FileSignature,
  Lock,
  Send,
  XCircle,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { StatusBadge } from "@/components/logistics/common/StatusBadge";
import { dt, dtTime } from "@/lib/logistics/format";
import { describeAdminError } from "@/lib/logistics/admin/queries";
import {
  adminBookingActions,
  bookingDocuments,
  documentActions,
  documentPdfHref,
  submissionOutcome,
  useAdminAcceptBooking,
  useAdminBooking,
  useAdminCancelBooking,
  useAdminRejectBooking,
  useBookingDocuments,
  useIssueDocument,
  useRecordCarrierSubmission,
  useReleaseDocument,
  useSubmissionRoute,
  useSupplyMbl,
  type AdminBookingDetail as Detail,
  type BookingDocument,
  type SubmissionRoute,
} from "@/lib/logistics/admin/bookings";
import { BOOKING_TONE, bookingMoney } from "./AdminBookings";
import {
  ErrorState,
  LoadingState,
} from "@/components/logistics/carrier/CarrierStates";

// One booking, for the operator (ADM-10 … ADM-13). Everything shown is the
// server's: status, stage label, amounts, payment state, document status and
// the payment lock. The admin's levers are the platform's named actions:
// accept, reject, cancel, send to carrier, record the MBL, issue or release a
// document. Each one waits for the server, then refetches; a refusal is shown
// and the booking is left as it was. There is no stage control.

const ROUTE_LABEL: Record<SubmissionRoute["route"], string> = {
  api: "Carrier API",
  inttra: "INTTRA",
  manual: "Manual / email",
};

const input =
  "h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-primary";

export default function AdminBookingDetail({
  bookingRef,
}: {
  bookingRef: string;
}) {
  const booking = useAdminBooking(bookingRef);

  if (booking.isLoading) return <LoadingState label="Loading the booking…" />;
  if (booking.isError || !booking.data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <BackLink />
        <div className="mt-4 rounded-2xl border border-border bg-card shadow-card">
          <ErrorState
            error={booking.error}
            onRetry={() => booking.refetch()}
            retrying={booking.isFetching}
            describe={describeAdminError}
          />
        </div>
      </div>
    );
  }

  const b = booking.data;
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 lg:px-8">
      <div>
        <BackLink />
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="font-mono text-2xl font-black text-primary">
            {b.ref}
          </h1>
          <StatusBadge tone={BOOKING_TONE[b.status] ?? "slate"}>
            {b.status}
          </StatusBadge>
          <StatusBadge tone={b.payment_status === "paid" ? "green" : "amber"}>
            {b.payment_status}
          </StatusBadge>
        </div>
        <div className="mt-1 text-sm text-muted-foreground">
          {b.carrier_name || "No carrier"} · {b.pol ?? b.pol_code ?? "—"} →{" "}
          {b.pod ?? b.pod_code ?? "—"} · {b.mode}
          {b.stage_label ? ` · ${b.stage_label}` : ""}
        </div>
        {b.status === "CANCELLED" && b.cancellation_reason && (
          <p className="mt-2 text-sm text-muted-foreground">
            Cancelled: {b.cancellation_reason}
          </p>
        )}
      </div>

      <Actions booking={b} />

      <div className="grid gap-5 lg:grid-cols-3">
        <Card title="Shipment">
          <KV k="Mode" v={b.mode} />
          <KV
            k="Containers"
            v={`${b.containers} × ${b.container_type ?? "—"}`}
          />
          <KV k="Commodity" v={b.commodity ?? "—"} />
          <KV k="Shipper" v={b.shipper_name || "—"} />
          <KV k="ETD" v={b.etd ? dt(b.etd) : "—"} />
          <KV k="ETA" v={b.eta ? dt(b.eta) : "—"} />
          <KV k="Tracking" v={b.tracking_id || "—"} />
          <KV k="MBL" v={b.mbl_number || "—"} />
          {b.awb_number ? <KV k="AWB" v={b.awb_number} /> : null}
        </Card>

        <Card title="Charges">
          <KV k="Base freight" v={bookingMoney(b.base_freight, b.currency)} />
          <KV k="Surcharges" v={bookingMoney(b.surcharges, b.currency)} />
          <KV
            k={`Markup${b.markup_pct != null ? ` (${b.markup_pct}%)` : ""}`}
            v={bookingMoney(b.markup_amount, b.currency)}
          />
          <div className="mt-2 flex justify-between border-t border-border pt-2 text-base font-black text-foreground">
            <span>Total</span>
            <span>{bookingMoney(b.total, b.currency)}</span>
          </div>
          {(b.ubuntu_earns != null || b.carrier_receives != null) && (
            <div className="mt-2 space-y-1 border-t border-border pt-2">
              <KV
                k="Ubuntu earns"
                v={bookingMoney(b.ubuntu_earns, b.currency)}
              />
              <KV
                k="Carrier receives"
                v={bookingMoney(b.carrier_receives, b.currency)}
              />
            </div>
          )}
        </Card>

        <Card title="History">
          {b.stage_history && b.stage_history.length > 0 ? (
            <ol className="space-y-3">
              {[...b.stage_history].reverse().map((e, i) => (
                <li key={i} className="border-l-2 border-primary/40 pl-3">
                  <div className="text-xs font-bold text-foreground">
                    {e.stage_label ?? `Stage ${e.stage}`}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {dtTime(e.at)}
                    {e.by ? ` · ${e.by}` : ""}
                  </div>
                  {e.note && (
                    <div className="mt-0.5 text-xs text-foreground">
                      {e.note}
                    </div>
                  )}
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-muted-foreground">
              No history returned for this booking.
            </p>
          )}
        </Card>
      </div>

      <Documents bookingRef={b.ref} />
    </div>
  );
}

function BackLink() {
  return (
    <Link
      href="/admin/bookings"
      className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="h-3 w-3" /> Back to bookings
    </Link>
  );
}

// ---- Named actions (ADM-11, ADM-12) -----------------------------------------

type Dialogs = "accept" | "reject" | "cancel" | null;

function Actions({ booking: b }: { booking: Detail }) {
  const can = adminBookingActions(b);
  const accept = useAdminAcceptBooking();
  const reject = useAdminRejectBooking();
  const cancel = useAdminCancelBooking();
  const [open, setOpen] = useState<Dialogs>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const show = (d: Dialogs) => {
    setOpen(d);
    setText("");
    setError(null);
  };
  const pending = accept.isPending || reject.isPending || cancel.isPending;

  const confirm = () => {
    setError(null);
    const opts = {
      onSuccess: (updated: Detail) => {
        toast.success(
          `${updated.ref ?? b.ref} · ${updated.status ?? "updated"}${
            updated.tracking_id ? ` · tracking ${updated.tracking_id}` : ""
          }`
        );
        setOpen(null);
      },
      // The dialog and what was typed stay, with the server's reason.
      onError: (err: unknown) => setError(describeAdminError(err)),
    };
    if (open === "accept")
      accept.mutate({ ref: b.ref, trackingNumber: text }, opts);
    if (open === "reject") reject.mutate({ ref: b.ref, reason: text }, opts);
    if (open === "cancel") cancel.mutate({ ref: b.ref, reason: text }, opts);
  };

  const copy = {
    accept: {
      title: `Accept booking ${b.ref}`,
      body: "Accepting moves the booking to LOADED and assigns a tracking number. Leave it blank and the platform mints one.",
      placeholder: "Tracking / carrier booking number (optional)",
      button: "Accept booking",
      busy: "Accepting…",
      tone: "bg-success",
    },
    reject: {
      title: `Reject booking ${b.ref}`,
      body: "Rejecting cancels the booking on the carrier's behalf. The reason is recorded on the booking.",
      placeholder: "Reason (optional)",
      button: "Reject booking",
      busy: "Rejecting…",
      tone: "bg-destructive",
    },
    cancel: {
      title: `Cancel booking ${b.ref}`,
      body: "Cancelling ends the booking. This can't be undone from here.",
      placeholder: "Reason (optional)",
      button: "Cancel booking",
      busy: "Cancelling…",
      tone: "bg-destructive",
    },
  } as const;
  const c = open ? copy[open] : null;

  return (
    <div className="rounded-2xl border border-primary/30 bg-primary/5 p-5">
      <div className="text-xs font-bold uppercase tracking-wider text-primary">
        Admin actions
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <ActionButton
          onClick={() => show("accept")}
          disabled={!can.accept}
          className="bg-success text-white"
        >
          <CheckCircle2 className="h-3.5 w-3.5" /> Accept
        </ActionButton>
        <ActionButton
          onClick={() => show("reject")}
          disabled={!can.reject}
          className="border border-border bg-card text-foreground"
        >
          <XCircle className="h-3.5 w-3.5" /> Reject
        </ActionButton>
        <ActionButton
          onClick={() => show("cancel")}
          disabled={!can.cancel}
          className="bg-destructive text-white"
        >
          <Ban className="h-3.5 w-3.5" /> Cancel
        </ActionButton>
      </div>
      {!can.cancel && (
        <p className="mt-2 text-xs text-muted-foreground">
          This booking is {String(b.status).toLowerCase()}; no further actions
          apply.
        </p>
      )}
      {can.cancel && !can.accept && (
        <p className="mt-2 text-xs text-muted-foreground">
          The carrier has accepted this booking.
        </p>
      )}

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <CarrierSubmission booking={b} enabled={can.submit} />
        <MblForm booking={b} />
      </div>

      <Dialog open={!!open} onOpenChange={o => !o && !pending && setOpen(null)}>
        <DialogContent>
          {c && (
            <>
              <DialogHeader>
                <DialogTitle>{c.title}</DialogTitle>
              </DialogHeader>
              <p className="text-sm text-muted-foreground">{c.body}</p>
              <input
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder={c.placeholder}
                aria-label={c.placeholder}
                className={`mt-3 ${input}`}
              />
              {error && (
                <p
                  role="alert"
                  className="mt-3 rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive"
                >
                  {error}
                </p>
              )}
              <div className="mt-4 flex justify-end gap-2">
                <button
                  onClick={() => setOpen(null)}
                  disabled={pending}
                  className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-bold disabled:opacity-60"
                >
                  Close
                </button>
                <button
                  onClick={confirm}
                  disabled={pending}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold text-white disabled:opacity-60 ${c.tone}`}
                >
                  {pending ? c.busy : c.button}
                </button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CarrierSubmission({
  booking: b,
  enabled,
}: {
  booking: Detail;
  enabled: boolean;
}) {
  const route = useSubmissionRoute(b.ref, enabled);
  const submit = useRecordCarrierSubmission();
  const [note, setNote] = useState("");
  // The last answer stays on screen until the next attempt, failures included.
  const [result, setResult] = useState<
    | { ok: true; text: string; needsSetup: boolean }
    | { ok: false; text: string; needsSetup: boolean }
    | null
  >(null);

  const send = () => {
    setResult(null);
    submit.mutate(
      { ref: b.ref, route: route.data?.route, note },
      {
        onSuccess: r => {
          const o = submissionOutcome(r);
          const via = o.route ? ` via ${ROUTE_LABEL[o.route] ?? o.route}` : "";
          setResult(
            o.ok
              ? {
                  ok: true,
                  needsSetup: o.needsSetup,
                  text: `Sent${via}${o.reference ? ` · carrier ref ${o.reference}` : ""}.`,
                }
              : {
                  ok: false,
                  needsSetup: o.needsSetup,
                  text: `Not sent${via}${o.error ? `: ${o.error}` : "."}`,
                }
          );
          if (o.ok) setNote("");
        },
        onError: err =>
          setResult({
            ok: false,
            needsSetup: false,
            text: describeAdminError(err),
          }),
      }
    );
  };

  return (
    <div>
      <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
        Send to carrier
      </div>
      {!enabled ? (
        <p className="text-xs text-muted-foreground">
          {b.payment_status !== "paid"
            ? "Available once the booking is paid."
            : "Not available for this booking."}
        </p>
      ) : (
        <>
          <p className="text-xs text-muted-foreground">
            {route.isLoading
              ? "Checking the submission route…"
              : route.isError
                ? "Could not look up the route; the platform will choose."
                : route.data
                  ? `Goes out via ${ROUTE_LABEL[route.data.route] ?? route.data.route}${
                      route.data.reason ? ` (${route.data.reason})` : ""
                    }.`
                  : null}
          </p>
          <div className="mt-2 flex gap-1.5">
            <input
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Note (optional)"
              aria-label="Submission note"
              className={input}
            />
            <ActionButton
              onClick={send}
              disabled={submit.isPending}
              className="bg-primary text-primary-foreground"
            >
              <Send className="h-3.5 w-3.5" />
              {submit.isPending ? "Sending…" : "Send"}
            </ActionButton>
          </div>
        </>
      )}
      {result && (
        <div
          role={result.ok ? "status" : "alert"}
          className={`mt-2 rounded-lg px-3 py-2 text-xs ${
            result.ok
              ? "bg-success/10 text-success"
              : "bg-destructive/10 text-destructive"
          }`}
        >
          {result.text}
          {result.needsSetup && (
            <div className="mt-1 font-semibold">
              This carrier&apos;s integration needs setting up before bookings
              can be sent automatically.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function MblForm({ booking: b }: { booking: Detail }) {
  const save = useSupplyMbl();
  const [mbl, setMbl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const closed = b.status === "CANCELLED";

  return (
    <div>
      <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
        Master Bill of Lading
      </div>
      <p className="text-xs text-muted-foreground">
        {b.mbl_number
          ? `On file: ${b.mbl_number}`
          : "Needed before the HBL can be issued."}
      </p>
      <div className="mt-2 flex gap-1.5">
        <input
          value={mbl}
          onChange={e => setMbl(e.target.value)}
          placeholder="MBL number"
          aria-label="MBL number"
          disabled={closed}
          className={input}
        />
        <ActionButton
          onClick={() => {
            setError(null);
            save.mutate(
              { ref: b.ref, mbl },
              {
                onSuccess: () => {
                  toast.success("MBL recorded");
                  setMbl("");
                },
                onError: err => setError(describeAdminError(err)),
              }
            );
          }}
          disabled={closed || !mbl.trim() || save.isPending}
          className="bg-primary text-primary-foreground"
        >
          <FileSignature className="h-3.5 w-3.5" />
          {save.isPending ? "Saving…" : "Save"}
        </ActionButton>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

// ---- Documents (ADM-13) -----------------------------------------------------

const DOC_LABEL: Record<string, string> = {
  VGM: "Verified Gross Mass",
  SI: "Shipping Instructions",
  HBL: "House Bill of Lading",
  EIR: "Equipment Interchange Receipt",
  AWB: "Air Waybill",
  INVOICE: "Commercial Invoice",
};

const DOC_TONE = {
  complete: "green",
  pending: "amber",
  locked: "slate",
  missing: "red",
} as const;

function Documents({ bookingRef }: { bookingRef: string }) {
  const hub = useBookingDocuments(bookingRef);
  const issue = useIssueDocument();
  const release = useReleaseDocument();
  const [busy, setBusy] = useState<string | null>(null);

  const act = (kind: "issue" | "release", doc: BookingDocument) => {
    const m = kind === "issue" ? issue : release;
    setBusy(`${kind}:${doc.doc_type}`);
    m.mutate(
      { ref: bookingRef, type: doc.doc_type },
      {
        onSuccess: () =>
          toast.success(
            `${doc.doc_type} ${kind === "issue" ? "issued" : "released"}`
          ),
        // Order and payment refusals come back verbatim from the server.
        onError: err => toast.error(describeAdminError(err)),
        onSettled: () => setBusy(null),
      }
    );
  };

  return (
    <div>
      <h2 className="mb-3 text-lg font-black text-foreground">Documents</h2>
      {hub.isLoading ? (
        <LoadingState label="Loading documents…" />
      ) : hub.isError ? (
        <div className="rounded-2xl border border-border bg-card shadow-card">
          <ErrorState
            error={hub.error}
            onRetry={() => hub.refetch()}
            retrying={hub.isFetching}
            describe={describeAdminError}
          />
        </div>
      ) : (
        <>
          {hub.data && !hub.data.unlocked && (
            <p className="mb-3 flex items-center gap-1.5 rounded-xl border border-warning/30 bg-warning/10 px-4 py-2 text-xs text-foreground">
              <Lock className="h-3.5 w-3.5" /> Documents unlock for the customer
              once the booking is paid.
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {bookingDocuments(hub.data).map(doc => {
              const can = documentActions(doc);
              const type = doc.doc_type;
              return (
                <div
                  key={type}
                  className="rounded-2xl border border-border bg-card p-4 shadow-card"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-foreground">
                        {type}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {DOC_LABEL[type.toUpperCase()] ?? type}
                        {doc.doc_number ? ` · ${doc.doc_number}` : ""}
                        {doc.version ? ` · v${doc.version}` : ""}
                      </div>
                    </div>
                    <StatusBadge tone={DOC_TONE[doc.status] ?? "slate"}>
                      {doc.status}
                    </StatusBadge>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {can.download && (
                      <a
                        href={documentPdfHref(bookingRef, type)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground hover:opacity-90"
                      >
                        <Download className="h-3 w-3" /> Download
                      </a>
                    )}
                    {can.issue && (
                      <button
                        onClick={() => act("issue", doc)}
                        disabled={busy !== null}
                        className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold hover:bg-muted disabled:opacity-50"
                      >
                        {busy === `issue:${type}` ? "Issuing…" : "Issue"}
                      </button>
                    )}
                    {can.release && (
                      <button
                        onClick={() => act("release", doc)}
                        disabled={busy !== null}
                        className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold hover:bg-muted disabled:opacity-50"
                      >
                        <Lock className="h-3 w-3" />
                        {busy === `release:${type}` ? "Releasing…" : "Release"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          {bookingDocuments(hub.data).length === 0 && (
            <p className="text-sm text-muted-foreground">
              No documents returned for this booking.
            </p>
          )}
        </>
      )}
    </div>
  );
}

// ---- Small pieces -----------------------------------------------------------

function ActionButton({
  onClick,
  disabled,
  className,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  className: string;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex h-10 shrink-0 items-center gap-1 rounded-xl px-3 text-xs font-bold disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
      <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
        {title}
      </div>
      <div className="mt-3 space-y-2 text-sm">{children}</div>
    </div>
  );
}

function KV({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-muted-foreground">{k}</span>
      <span className="text-right font-semibold text-foreground">{v}</span>
    </div>
  );
}
