"use client";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import {
  Download,
  Lock,
  Copy,
  ArrowLeft,
  FileText,
  Truck,
  Package,
  ClipboardList,
  type LucideIcon,
} from "lucide-react";
import {
  useStore,
  STAGE_LABELS,
  type Stage,
  type DocType,
} from "@/lib/logistics/store";
import { useLogisticsUser } from "@/lib/logistics/useLogisticsUser";
import { useLogisticsBasePath } from "@/lib/logistics/useLogisticsBasePath";
import { StageBar } from "@/components/logistics/common/StageBar";
import { StatusBadge } from "@/components/logistics/common/StatusBadge";
import { usd, dt, dtTime } from "@/lib/logistics/format";
import { generateVGM } from "@/lib/logistics/pdf/vgm";
import { generateSI } from "@/lib/logistics/pdf/si";
import { generateHBL } from "@/lib/logistics/pdf/hbl";
import { generateEIR } from "@/lib/logistics/pdf/eir";
import { generateAWB } from "@/lib/logistics/pdf/awb";
import { generateInvoice } from "@/lib/logistics/pdf/invoice";
import { fetchDocumentPdf, LogisticsApiError } from "@/lib/logistics/services";
import { cn } from "@/lib/utils";

const DOC_META: Record<
  DocType,
  { label: string; icon: LucideIcon; description: string }
> = {
  VGM: {
    label: "Verified Gross Mass",
    icon: ClipboardList,
    description: "SOLAS VGM certificate",
  },
  SI: {
    label: "Shipping Instructions",
    icon: FileText,
    description: "Cargo & routing details",
  },
  HBL: {
    label: "House Bill of Lading",
    icon: FileText,
    description: "Title of goods",
  },
  EIR: {
    label: "Equipment Interchange Receipt",
    icon: Truck,
    description: "Container gate-in / out",
  },
  AWB: {
    label: "Air Waybill",
    icon: Package,
    description: "Air cargo contract",
  },
  Invoice: {
    label: "Commercial Invoice",
    icon: FileText,
    description: "Itemized billing",
  },
};

export default function BookingDetail({ id }: { id: string }) {
  const {
    bookings,
    advanceStage,
    updateDocStatus,
    addNotification,
    updateCarrierSubmission,
  } = useStore();
  const { user } = useLogisticsUser();
  const base = useLogisticsBasePath();
  const booking = bookings.find(b => b.ref === id);

  const isAdmin = user?.role === "ubuntu_admin";
  const [newStage, setNewStage] = useState<Stage>(
    (booking?.stage ?? 0) as Stage
  );
  const [note, setNote] = useState("");

  if (!booking) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold">Shipment not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Reference {id} doesn’t exist.
        </p>
        <Link
          href={`${base}/bookings`}
          className="mt-4 inline-flex rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
        >
          Back to bookings
        </Link>
      </div>
    );
  }

  const relevantDocs: DocType[] =
    booking.mode === "Sea"
      ? ["VGM", "SI", "HBL", "EIR", "Invoice"]
      : ["AWB", "Invoice"];

  const advance = () => {
    if (newStage === booking.stage) {
      toast.info("Stage unchanged");
      return;
    }
    advanceStage(
      booking.ref,
      newStage,
      note || `Advanced to "${STAGE_LABELS[newStage]}"`
    );
    addNotification({
      kind: "stage_advanced",
      audience: "cargo_owner",
      audienceTarget: booking.shipperEmail,
      title: `Shipment update: ${STAGE_LABELS[newStage]}`,
      body: `${booking.ref} — ${note || STAGE_LABELS[newStage]}`,
      href: `${base}/bookings/${booking.ref}`,
    });
    toast.success(`Stage advanced to ${STAGE_LABELS[newStage]}`);
    setNote("");
  };

  const downloadDoc = async (doc: DocType) => {
    // Live bookings have their documents issued by the platform; the local
    // generators only apply to records with no platform counterpart.
    if (booking.live) {
      try {
        const url = await fetchDocumentPdf(booking.ref, doc.toLowerCase());
        if (!url) {
          toast.error(`${doc} has not been issued for ${booking.ref} yet`);
          return;
        }
        window.open(url, "_blank", "noopener");
      } catch (err) {
        toast.error(
          err instanceof LogisticsApiError
            ? err.message
            : "Could not load the document"
        );
      }
      return;
    }
    try {
      if (doc === "VGM") generateVGM(booking);
      if (doc === "SI") generateSI(booking);
      if (doc === "HBL") generateHBL(booking);
      if (doc === "EIR") generateEIR(booking);
      if (doc === "AWB") generateAWB(booking);
      if (doc === "Invoice") generateInvoice(booking);
      toast.success(`${doc} downloaded`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to generate");
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href={`${base}/bookings`}
            className="mb-2 inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3 w-3" /> Back to bookings
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="font-mono text-2xl font-black text-primary">
              {booking.ref}
            </h1>
            <StatusBadge
              tone={booking.paymentStatus === "paid" ? "green" : "amber"}
            >
              {booking.paymentStatus.toUpperCase()}
            </StatusBadge>
          </div>
          <div className="mt-1 text-sm text-muted-foreground">
            {booking.carrierName} · {booking.pol} → {booking.pod} ·{" "}
            {booking.mode}
          </div>
        </div>
        <button
          onClick={() => {
            navigator.clipboard?.writeText(booking.trackingId ?? booking.ref);
            toast.success("Tracking ID copied");
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-navy px-4 py-2 text-sm font-bold text-white hover:opacity-90"
        >
          <Copy className="h-3.5 w-3.5" /> {booking.trackingId ?? booking.ref}
        </button>
      </div>

      {/* Stage tracker */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Shipment status
            </div>
            <div className="mt-0.5 text-lg font-black text-foreground">
              Stage {booking.stage + 1} of 7 · {STAGE_LABELS[booking.stage]}
            </div>
          </div>
          {!isAdmin && (
            <div className="text-xs text-muted-foreground">
              Updated by Ubuntu Africa operations only
            </div>
          )}
        </div>
        <StageBar stage={booking.stage} />

        {isAdmin && (
          <div className="mt-6 rounded-xl border border-primary/30 bg-primary/5 p-4">
            <div className="text-xs font-bold uppercase tracking-wider text-primary">
              Admin controls
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-[1fr_2fr_auto]">
              <select
                value={newStage}
                onChange={e => setNewStage(Number(e.target.value) as Stage)}
                className="h-10 rounded-xl border border-border bg-card px-3 text-sm"
              >
                {STAGE_LABELS.map((l, i) => (
                  <option key={l} value={i}>
                    {i + 1}. {l}
                  </option>
                ))}
              </select>
              <input
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="Optional note (e.g. carrier booking #, vessel name)"
                className="h-10 rounded-xl border border-border bg-card px-3 text-sm"
              />
              <button
                onClick={advance}
                className="h-10 rounded-xl bg-purple-gradient px-5 text-sm font-bold text-white shadow-elevated"
              >
                Update status
              </button>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Carrier submission:
              </span>
              <select
                value={booking.carrierSubmissionStage ?? 0}
                onChange={e => {
                  updateCarrierSubmission(
                    booking.ref,
                    Number(e.target.value) as 0 | 1 | 2
                  );
                  toast.success("Carrier submission updated");
                }}
                className="h-8 rounded-lg border border-border bg-card px-2 text-xs"
              >
                <option value={0}>0 · Pending</option>
                <option value={1}>1 · Submitted to Carrier</option>
                <option value={2}>2 · Accepted</option>
              </select>
            </div>
          </div>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Details */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Shipment details
          </div>
          <div className="mt-3 space-y-2 text-sm">
            <KV k="Mode" v={booking.mode} />
            <KV
              k="Container"
              v={`${booking.containers} × ${booking.containerType ?? booking.type}`}
            />
            <KV k="Commodity" v={booking.commodity ?? "—"} />
            <KV
              k="Weight"
              v={`${booking.weightKg?.toLocaleString() ?? "—"} kg`}
            />
            <KV k="Volume" v={`${booking.volumeCbm ?? "—"} CBM`} />
            <KV k="ETD" v={dt(booking.etd)} />
            <KV k="ETA" v={dt(booking.eta)} />
            <KV k="Shipper" v={booking.shipperName} />
          </div>
        </div>

        {/* Financials */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Charges
          </div>
          <div className="mt-3 space-y-2 text-sm">
            <KV k="Base freight" v={usd(booking.baseFreight)} />
            <KV k="Surcharges" v={usd(booking.surcharges)} />
            {isAdmin && (
              <KV
                k={`Markup (${booking.markupPct}%)`}
                v={usd(
                  Math.round((booking.baseFreight * booking.markupPct) / 100)
                )}
              />
            )}
            <div className="mt-3 border-t border-border pt-3">
              <div className="flex justify-between text-base font-black text-foreground">
                <span>Total</span>
                <span>{usd(booking.total)}</span>
              </div>
            </div>
            {booking.paymentStatus === "unpaid" && (
              <Link
                href={`${base}/payments/${booking.ref}`}
                className="mt-3 inline-flex w-full items-center justify-center rounded-xl bg-purple-gradient px-4 py-2.5 text-sm font-bold text-white shadow-elevated"
              >
                Pay {usd(booking.total)}
              </Link>
            )}
          </div>
        </div>

        {/* Timeline */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Audit trail
          </div>
          <ol className="mt-3 space-y-3">
            {[...booking.stageHistory].reverse().map((e, i) => (
              <li key={i} className="border-l-2 border-primary/40 pl-3">
                <div className="text-xs font-bold text-foreground">
                  {STAGE_LABELS[e.stage]}
                </div>
                <div className="text-[11px] text-muted-foreground">
                  {dtTime(e.at)} · {e.by}
                </div>
                <div className="mt-0.5 text-xs text-foreground">{e.note}</div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Carrier Submission */}
      <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
        <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Carrier Submission
        </div>
        <div className="mt-3 space-y-2">
          {["Pending", "Submitted to Carrier", "Accepted"].map((label, i) => {
            const cs = booking.carrierSubmissionStage ?? 0;
            const done = cs > i;
            const active = cs === i;
            return (
              <div key={label} className="flex items-center gap-3">
                <div
                  className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold",
                    done
                      ? "bg-success text-white"
                      : active
                        ? "animate-pulse bg-warning text-white"
                        : "bg-muted text-muted-foreground"
                  )}
                >
                  {done ? "✓" : i + 1}
                </div>
                <span
                  className={cn(
                    "text-sm",
                    done
                      ? "font-semibold text-foreground"
                      : active
                        ? "font-semibold text-foreground"
                        : "text-muted-foreground"
                  )}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>
        {(booking.carrierSubmissionStage ?? 0) === 2 && (
          <div className="mt-3 rounded-xl border border-success/20 bg-success/10 px-4 py-2 text-sm font-semibold text-success">
            ✓ Carrier accepted your booking.
          </div>
        )}
      </div>

      {/* Documents */}
      <div>
        <h2 className="mb-3 text-lg font-black text-foreground">Documents</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {relevantDocs.map(doc => {
            const status = booking.documents[doc];
            const locked = status === "locked" || status === "missing";
            const Icon = DOC_META[doc].icon;
            return (
              <div
                key={doc}
                className={cn(
                  "rounded-2xl border p-4 shadow-card",
                  locked ? "border-border bg-surface" : "border-border bg-card"
                )}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className={cn(
                        "grid h-9 w-9 place-items-center rounded-xl",
                        locked
                          ? "bg-muted text-muted-foreground"
                          : "bg-primary/10 text-primary"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-foreground">
                        {doc}
                      </div>
                      <div className="text-[10px] text-muted-foreground">
                        {DOC_META[doc].label}
                      </div>
                    </div>
                  </div>
                  <StatusBadge
                    tone={
                      status === "complete"
                        ? "green"
                        : status === "pending"
                          ? "amber"
                          : status === "locked"
                            ? "slate"
                            : "red"
                    }
                  >
                    {status}
                  </StatusBadge>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  {DOC_META[doc].description}
                </p>
                <div className="mt-3 flex gap-1.5">
                  <button
                    onClick={() => downloadDoc(doc)}
                    disabled={locked && !isAdmin}
                    className={cn(
                      "inline-flex flex-1 items-center justify-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold",
                      locked && !isAdmin
                        ? "bg-muted text-muted-foreground"
                        : "bg-primary text-primary-foreground hover:opacity-90"
                    )}
                  >
                    {locked && !isAdmin ? (
                      <>
                        <Lock className="h-3 w-3" /> Locked
                      </>
                    ) : (
                      <>
                        <Download className="h-3 w-3" /> Download
                      </>
                    )}
                  </button>
                  {isAdmin && locked && (
                    <button
                      onClick={() => {
                        updateDocStatus(booking.ref, doc, "complete");
                        toast.success(`${doc} released`);
                      }}
                      className="rounded-lg border border-border bg-card px-2 py-1.5 text-xs font-semibold hover:bg-muted"
                    >
                      Release
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function KV({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-muted-foreground">{k}</span>
      <span className="text-right font-semibold text-foreground">{v}</span>
    </div>
  );
}
