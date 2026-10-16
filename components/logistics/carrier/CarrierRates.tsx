"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Clock, CheckCircle2, XCircle, Plus } from "lucide-react";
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
import {
  useStore,
  rateExpiryTone,
  daysUntil,
  type Rate,
} from "@/lib/logistics/store";
import { usd } from "@/lib/logistics/format";
import { portByCode } from "@/lib/logistics/reference";
import { carrierRateFromDto } from "@/lib/logistics/adapters";
import {
  submitCarrierRate,
  type CarrierRateCreate,
  LogisticsApiError,
} from "@/lib/logistics/services";

// A carrier's own rate list. Two rules hold this page together:
//
//  1. The server scopes `GET /logistics/rates/` to the caller, so every row in
//     the store is already the carrier's own — no client-side filtering by
//     email, which the migration plan forbids.
//  2. Ubuntu's margin is never rendered. The store reached this component
//     through `carrierRateFromDto`, which strips `sellRate` / `markupPct`, so
//     there is no field here to leak. The table shows the carrier's own base
//     rate only.

const STATUS_TONE: Record<string, Tone> = {
  draft: "slate",
  pending: "amber",
  approved: "green",
  rejected: "red",
  expired: "slate",
};

const CONTAINERS = ["20GP", "40GP", "40HC", "45HC", "20RF", "40RF", "LCL"];

/**
 * `addRate` mints the id and timestamp itself, so the identity fields a create
 * response carries must be dropped. Deleting beats destructuring here: an
 * underscored-and-unused binding still trips the project's lint gate.
 */
function withoutIdentity(rate: Rate): Omit<Rate, "id" | "createdAt"> {
  const copy: Partial<Rate> = { ...rate };
  delete copy.id;
  delete copy.createdAt;
  return copy as Omit<Rate, "id" | "createdAt">;
}

export default function CarrierRates() {
  const { rates, addRate } = useStore();
  const [open, setOpen] = useState(false);

  const statusOf = (r: Rate) => r.effectiveStatus ?? r.status;

  const pending = rates.filter(r => statusOf(r) === "pending").length;
  const live = rates.filter(
    r => r.effectiveStatus === "approved" || r.isBookable
  ).length;
  const closed = rates.filter(r => {
    const s = statusOf(r);
    return s === "rejected" || s === "expired";
  }).length;

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Carrier / Rates
          </div>
          <h1 className="mt-1 text-2xl font-black text-foreground">
            My Freight Rates
          </h1>
          <p className="text-sm text-muted-foreground">
            Rates you publish to Ubuntu Africa. An admin reviews each one before
            customers can book it.
          </p>
        </div>
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-purple-gradient px-4 py-2 text-sm font-bold text-white shadow-elevated"
        >
          <Plus className="h-4 w-4" /> Submit rate
        </button>
      </div>

      <LiveDataBanner domain="rates" />

      <div className="grid gap-3 sm:grid-cols-3">
        <MiniStat
          icon={Clock}
          label="Pending review"
          value={pending}
          tone="amber"
        />
        <MiniStat
          icon={CheckCircle2}
          label="Approved & live"
          value={live}
          tone="green"
        />
        <MiniStat
          icon={XCircle}
          label="Rejected / expired"
          value={closed}
          tone="red"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">Lane</th>
                <th className="px-4 py-3 text-left">Equipment</th>
                <th className="px-4 py-3 text-right">Your rate</th>
                <th className="px-4 py-3 text-left">Transit</th>
                <th className="px-4 py-3 text-left">Validity</th>
                <th className="px-4 py-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {rates.map(r => {
                const status = statusOf(r);
                const days = daysUntil(r.validUntil);
                return (
                  <tr
                    key={r.id}
                    className="border-t border-border hover:bg-surface"
                  >
                    <td className="px-4 py-3">
                      <div className="font-semibold text-foreground">
                        {r.pol} → {r.pod}
                      </div>
                      <div className="font-mono text-[10px] text-muted-foreground">
                        {r.polCode} → {r.podCode}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {r.containerType || "—"}
                    </td>
                    {/* The carrier's own number. No markup, no sell price. */}
                    <td className="px-4 py-3 text-right font-bold text-foreground">
                      {usd(r.baseRate)}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {r.transitDays}d
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge tone={rateExpiryTone(r.validUntil)}>
                        {days}d
                      </StatusBadge>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge tone={STATUS_TONE[status] ?? "slate"}>
                        {status}
                      </StatusBadge>
                    </td>
                  </tr>
                );
              })}
              {rates.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-sm text-muted-foreground"
                  >
                    You haven&apos;t submitted any rates yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <SubmitRateDialog
        open={open}
        onClose={() => setOpen(false)}
        onCreate={async payload => {
          // The request carries no `carrier`: the platform derives it from the
          // token and refuses a disagreeing value.
          const created = await submitCarrierRate(payload);
          // Route the response back through the stripping adapter so a platform
          // that echoes `sell_rate` / `markup_pct` cannot smuggle them into the
          // store through this write path. `addRate` mints its own id/timestamp.
          addRate({
            ...withoutIdentity(carrierRateFromDto(created)),
            live: true,
          });
          toast.success("Rate submitted for review");
          setOpen(false);
        }}
      />
    </div>
  );
}

function MiniStat({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Clock;
  label: string;
  value: number;
  tone: "amber" | "green" | "red";
}) {
  const c = {
    amber: "bg-warning/15 text-warning-foreground",
    green: "bg-success/15 text-success",
    red: "bg-destructive/10 text-destructive",
  }[tone];
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-card">
      <div
        className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${c}`}
      >
        <Icon className="h-3 w-3" /> {label}
      </div>
      <div className="mt-2 text-3xl font-black text-foreground">{value}</div>
    </div>
  );
}

function SubmitRateDialog({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (payload: CarrierRateCreate) => Promise<void>;
}) {
  const { reference } = useStore();
  const [pol, setPol] = useState("NGAPP");
  const [pod, setPod] = useState("NLRTM");
  const [container, setContainer] = useState("40HC");
  const [base, setBase] = useState("");
  const [transit, setTransit] = useState("28");
  const [from, setFrom] = useState(() => new Date().toISOString().slice(0, 10));
  const [until, setUntil] = useState(() =>
    new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10)
  );
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    setSaving(true);
    try {
      await onCreate({
        mode: "Sea",
        pol: portByCode(reference.ports, pol)?.name ?? pol,
        pol_code: pol,
        pod: portByCode(reference.ports, pod)?.name ?? pod,
        pod_code: pod,
        container_type: container,
        base_rate: base,
        valid_from: from,
        valid_until: until,
        transit_days: Number(transit) || 0,
      });
    } catch (err) {
      toast.error(
        err instanceof LogisticsApiError
          ? err.message
          : "Could not submit the rate"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={o => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Submit a rate for review</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 text-sm">
          <p className="rounded-lg bg-surface px-3 py-2 text-xs text-muted-foreground">
            Your net rate. Ubuntu Africa adds its own margin on top — you never
            see or set that here.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Port of loading">
              <select
                value={pol}
                onChange={e => setPol(e.target.value)}
                className={input}
              >
                {reference.ports.map(p => (
                  <option key={p.code} value={p.code}>
                    {p.code} — {p.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Port of discharge">
              <select
                value={pod}
                onChange={e => setPod(e.target.value)}
                className={input}
              >
                {reference.ports.map(p => (
                  <option key={p.code} value={p.code}>
                    {p.code} — {p.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Equipment">
              <select
                value={container}
                onChange={e => setContainer(e.target.value)}
                className={input}
              >
                {(reference.containerTypes.length
                  ? reference.containerTypes.map(c => c.code)
                  : CONTAINERS
                ).map(c => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Your net rate (USD)">
              <input
                value={base}
                onChange={e => setBase(e.target.value)}
                inputMode="decimal"
                placeholder="e.g. 2400"
                className={input}
              />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Transit (days)">
              <input
                value={transit}
                onChange={e => setTransit(e.target.value)}
                inputMode="numeric"
                className={input}
              />
            </Field>
            <Field label="Valid from">
              <input
                type="date"
                value={from}
                onChange={e => setFrom(e.target.value)}
                className={input}
              />
            </Field>
          </div>
          <Field label="Valid until">
            <input
              type="date"
              value={until}
              onChange={e => setUntil(e.target.value)}
              className={input}
            />
          </Field>
          <button
            onClick={submit}
            disabled={saving || !base}
            className="w-full rounded-xl bg-purple-gradient py-3 text-sm font-bold text-white shadow-elevated disabled:opacity-60"
          >
            {saving ? "Submitting…" : "Submit for review"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

const input =
  "h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-primary";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  );
}
