"use client";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Download,
  FileText,
  FileCheck,
  FileCog,
  FilePlus,
  FileBadge2,
  Loader2,
  Upload,
  type LucideIcon,
} from "lucide-react";
import { StatusBadge } from "@/components/logistics/common/StatusBadge";
import { useLogisticsUser } from "@/lib/logistics/useLogisticsUser";
import { useStore, type Booking, type DocType } from "@/lib/logistics/store";
import {
  fetchDocumentPdf,
  uploadTradeDocument,
  LogisticsApiError,
} from "@/lib/logistics/services";
import { cn } from "@/lib/utils";
import { generateVGM } from "@/lib/logistics/pdf/vgm";
import { generateSI } from "@/lib/logistics/pdf/si";
import { generateHBL } from "@/lib/logistics/pdf/hbl";
import { generateEIR } from "@/lib/logistics/pdf/eir";
import { generateAWB } from "@/lib/logistics/pdf/awb";
import { generateInvoice } from "@/lib/logistics/pdf/invoice";

const TABS: { id: "All" | DocType; label: string; icon: LucideIcon }[] = [
  { id: "All", label: "All", icon: FileText },
  { id: "VGM", label: "VGM", icon: FileCheck },
  { id: "SI", label: "Shipping Instructions", icon: FilePlus },
  { id: "HBL", label: "House B/L", icon: FileBadge2 },
  { id: "EIR", label: "EIR", icon: FileCog },
  { id: "AWB", label: "Air Waybill", icon: FileText },
  { id: "Invoice", label: "Invoices", icon: FileText },
];

const STATUS_TONE = {
  complete: "green",
  pending: "amber",
  missing: "red",
  locked: "slate",
} as const;

export default function DocumentsPage() {
  const { user } = useLogisticsUser();
  const { bookings, updateDocStatus } = useStore();
  const [tab, setTab] = useState<"All" | DocType>("All");
  const [uploading, setUploading] = useState<string | null>(null);

  const rows = useMemo(() => {
    // The platform scopes bookings to the caller, so hydrated rows carry no
    // shipper email. Only locally-created bookings are filtered by owner.
    const mine = user?.email
      ? bookings.filter(b => !b.shipperEmail || b.shipperEmail === user.email)
      : bookings;
    return mine.flatMap(b =>
      (Object.keys(b.documents) as DocType[])
        .filter(d => (tab === "All" ? true : d === tab))
        .filter(d => {
          if (b.mode === "Sea" && d === "AWB") return false;
          if (
            b.mode === "Air" &&
            (d === "VGM" || d === "EIR" || d === "SI" || d === "HBL")
          )
            return false;
          return true;
        })
        .map(d => ({ booking: b, doc: d, status: b.documents[d] }))
    );
  }, [bookings, user?.email, tab]);

  const stats = useMemo(() => {
    const flat = rows;
    return {
      total: flat.length,
      complete: flat.filter(r => r.status === "complete").length,
      pending: flat.filter(r => r.status === "pending").length,
      missing: flat.filter(r => r.status === "missing").length,
    };
  }, [rows]);

  const handleAction = async (
    booking: Booking,
    doc: DocType,
    status: string
  ) => {
    // A live booking's documents are issued by the platform; the local
    // generators only apply to records with no platform counterpart.
    if (booking.live) {
      try {
        const pdf = await fetchDocumentPdf(booking.ref, doc);
        if (!pdf) {
          toast.error(`${doc} has not been issued for ${booking.ref} yet`);
          return;
        }
        window.open(pdf, "_blank", "noopener");
        toast.success(`${doc} downloaded for ${booking.ref}`);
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
      if (status !== "complete") {
        updateDocStatus(booking.ref, doc, "complete");
      }
      toast.success(
        `${doc} ${status === "complete" ? "downloaded" : "generated"} for ${booking.ref}`
      );
    } catch (err) {
      toast.error(`Failed: ${err instanceof Error ? err.message : "unknown"}`);
    }
  };

  const handleUpload = async (booking: Booking, file: File) => {
    if (!user?.email) {
      toast.error("Sign in to upload documents");
      return;
    }
    setUploading(booking.ref);
    try {
      await uploadTradeDocument(user.email, "trade_doc", file);
      toast.success(`${file.name} uploaded`);
    } catch (err) {
      toast.error(
        err instanceof LogisticsApiError ? err.message : "Upload failed"
      );
    } finally {
      setUploading(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 lg:px-8">
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Shipments / Documents
        </div>
        <h1 className="mt-1 text-2xl font-black text-foreground">
          My Documents
        </h1>
        <p className="text-sm text-muted-foreground">
          Download VGM, SI, HBL, EIR, AWB and Invoices for all bookings.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <Stat label="Total docs" value={stats.total} tone="purple" />
        <Stat label="Complete" value={stats.complete} tone="green" />
        <Stat label="Pending" value={stats.pending} tone="amber" />
        <Stat label="Missing" value={stats.missing} tone="red" />
      </div>

      {/* The booking-document endpoints are issue-only, so user-supplied files
          go to the platform's TradeDocument resource. */}
      <label
        className={cn(
          "flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-card p-5 text-sm font-semibold text-muted-foreground transition hover:border-primary hover:text-foreground",
          uploading && "pointer-events-none opacity-60"
        )}
      >
        {uploading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Upload className="h-4 w-4" />
        )}
        {uploading
          ? "Uploading…"
          : "Upload a supporting document (SI, VGM, customs form)"}
        <input
          type="file"
          className="sr-only"
          disabled={Boolean(uploading)}
          onChange={e => {
            const file = e.target.files?.[0];
            const target =
              rows.find(r => r.booking.ref)?.booking ?? bookings[0];
            if (file && target) void handleUpload(target, file);
            e.target.value = "";
          }}
        />
      </label>

      <div className="flex flex-wrap gap-1.5">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition",
              tab === t.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:border-primary/40"
            )}
          >
            <t.icon className="h-3.5 w-3.5" />
            {t.label}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3 text-left">Booking</th>
                <th className="px-5 py-3 text-left">Type</th>
                <th className="px-5 py-3 text-left">Route</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-t border-border hover:bg-surface">
                  <td className="px-5 py-3 font-mono text-xs font-bold text-primary">
                    {r.booking.ref}
                  </td>
                  <td className="px-5 py-3 font-semibold text-foreground">
                    {r.doc}
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">
                    {r.booking.pol} → {r.booking.pod}
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge tone={STATUS_TONE[r.status]}>
                      {r.status}
                    </StatusBadge>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => handleAction(r.booking, r.doc, r.status)}
                      className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground hover:opacity-90"
                    >
                      {r.status === "complete" ? (
                        <>
                          <Download className="h-3 w-3" /> Download
                        </>
                      ) : (
                        "Generate"
                      )}
                    </button>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-12 text-center text-sm text-muted-foreground"
                  >
                    No documents in this view.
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

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "purple" | "green" | "amber" | "red";
}) {
  const bg =
    tone === "purple"
      ? "bg-primary/10 text-primary"
      : tone === "green"
        ? "bg-success/15 text-success"
        : tone === "amber"
          ? "bg-warning/15 text-warning-foreground"
          : "bg-destructive/10 text-destructive";
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
      <div
        className={`inline-block rounded-lg px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${bg}`}
      >
        {label}
      </div>
      <div className="mt-3 text-3xl font-black text-foreground">{value}</div>
    </div>
  );
}
