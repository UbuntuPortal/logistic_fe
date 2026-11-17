"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Clock, CheckCircle2, XCircle, Plus, PlugZap } from "lucide-react";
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
import {
  useStore,
  rateExpiryTone,
  daysUntil,
  type Rate,
} from "@/lib/logistics/store";
import { usd } from "@/lib/logistics/format";
import { portByCode } from "@/lib/logistics/reference";
import { LogisticsApiError } from "@/lib/logistics/api/client";
import {
  describeError,
  useCarrierRates,
  useManualRateCapability,
  useSubmitRate,
  type CarrierRateInput,
} from "@/lib/logistics/carrier/queries";
import { EmptyState, ErrorState, LoadingState } from "./CarrierStates";

// A carrier's own rate list (FE-04) and manual rate submission (FE-05).
//
//  1. The server scopes `GET /logistics/rates/` to the caller, so every row is
//     already the carrier's own — no client-side filtering by email.
//  2. Ubuntu's margin is never rendered. Rows pass through
//     `carrierRateFromDto`, which strips `sellRate` / `markupPct`. The table
//     shows the carrier's own base rate only.
//  3. Status is the server's. "approved" is not "live": only `published` /
//     `is_bookable` from the response means customers can book it.
//  4. A submission is never added locally. The list refetches and shows the
//     rate the server stored, with its real status.

const STATUS_TONE: Record<string, Tone> = {
  draft: "slate",
  pending: "amber",
  approved: "green",
  rejected: "red",
  expired: "slate",
};

const CONTAINERS = ["20GP", "40GP", "40HC", "45HC", "20RF", "40RF", "LCL"];

export default function CarrierRates() {
  const [filter, setFilter] = useState<"all" | "pending">("all");
  const query = useCarrierRates(filter === "pending" ? "pending" : undefined);
  const capability = useManualRateCapability();
  const [open, setOpen] = useState(false);
  const rates = query.data ?? [];

  const statusOf = (r: Rate) => r.effectiveStatus ?? r.status;
  const isPublished = (r: Rate) =>
    r.isBookable === true || r.published === true;

  const pending = rates.filter(r => statusOf(r) === "pending").length;
  const published = rates.filter(isPublished).length;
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
            Rates you submit to Ubuntu Africa. An admin reviews each one before
            customers can book it.
          </p>
        </div>
        {capability.canSubmitManually && (
          <button
            onClick={() => setOpen(true)}
            disabled={capability.loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-purple-gradient px-4 py-2 text-sm font-bold text-white shadow-elevated disabled:opacity-60"
          >
            <Plus className="h-4 w-4" /> Submit rate
          </button>
        )}
      </div>

      {capability.apiConnected && (
        <div className="flex items-start gap-2 rounded-xl border border-border bg-surface px-4 py-3 text-xs text-muted-foreground">
          <PlugZap className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
          Your rates are supplied through your carrier API connection, so manual
          entry is turned off. The list below is read-only.
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <MiniStat
          icon={Clock}
          label="Pending review"
          value={pending}
          tone="amber"
        />
        <MiniStat
          icon={CheckCircle2}
          label="Published"
          value={published}
          tone="green"
        />
        <MiniStat
          icon={XCircle}
          label="Rejected / expired"
          value={closed}
          tone="red"
        />
      </div>

      <div className="flex gap-1.5">
        {(["all", "pending"] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
              filter === f
                ? "bg-primary text-white"
                : "border border-border bg-card hover:bg-muted"
            }`}
          >
            {f === "all" ? "All rates" : "Pending review"}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        {query.isLoading ? (
          <LoadingState label="Loading your rates…" />
        ) : query.isError ? (
          <ErrorState
            error={query.error}
            onRetry={() => query.refetch()}
            retrying={query.isFetching}
          />
        ) : rates.length === 0 ? (
          <EmptyState>
            {filter === "pending"
              ? "No rates are waiting for review."
              : "You haven't submitted any rates yet."}
          </EmptyState>
        ) : (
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
                        <div className="flex flex-wrap items-center gap-1">
                          <StatusBadge tone={STATUS_TONE[status] ?? "slate"}>
                            {status}
                          </StatusBadge>
                          {isPublished(r) && (
                            <StatusBadge tone="teal">published</StatusBadge>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {capability.canSubmitManually && (
        <SubmitRateDialog open={open} onClose={() => setOpen(false)} />
      )}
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

/** Server field name → the form field it belongs to. */
const FIELD_OF: Record<string, keyof FieldErrors> = {
  pol: "pol",
  pol_code: "pol",
  pod: "pod",
  pod_code: "pod",
  container_type: "container",
  base_rate: "base",
  transit_days: "transit",
  valid_from: "from",
  valid_until: "until",
};
type FieldErrors = Partial<
  Record<
    "pol" | "pod" | "container" | "base" | "transit" | "from" | "until",
    string
  >
>;

function SubmitRateDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { reference } = useStore();
  const submitRate = useSubmitRate();
  const [pol, setPol] = useState("NGAPP");
  const [pod, setPod] = useState("NLRTM");
  const [container, setContainer] = useState("40HC");
  const [base, setBase] = useState("");
  const [transit, setTransit] = useState("28");
  const [from, setFrom] = useState(() => new Date().toISOString().slice(0, 10));
  const [until, setUntil] = useState(() =>
    new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10)
  );
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const saving = submitRate.isPending;

  const submit = () => {
    setFieldErrors({});
    setFormError(null);
    const payload: CarrierRateInput = {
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
    };
    submitRate.mutate(payload, {
      onSuccess: created => {
        // Show the status the server stored — new carrier rates are pending.
        toast.success(
          `Rate submitted · status: ${created?.effective_status ?? created?.status ?? "pending"}`
        );
        setBase("");
        onClose();
      },
      onError: err => {
        // Server validation is authoritative: map it onto the form.
        const next: FieldErrors = {};
        const unplaced: string[] = [];
        if (err instanceof LogisticsApiError) {
          for (const [key, msgs] of Object.entries(err.fields)) {
            const field = FIELD_OF[key];
            if (field) next[field] = msgs.join(" ");
            else unplaced.push(msgs.join(" "));
          }
        }
        setFieldErrors(next);
        setFormError(
          unplaced.length
            ? unplaced.join(" ")
            : Object.keys(next).length
              ? null
              : describeError(err)
        );
      },
    });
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
            <Field label="Port of loading" error={fieldErrors.pol}>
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
            <Field label="Port of discharge" error={fieldErrors.pod}>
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
            <Field label="Equipment" error={fieldErrors.container}>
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
            <Field label="Your net rate (USD)" error={fieldErrors.base}>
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
            <Field label="Transit (days)" error={fieldErrors.transit}>
              <input
                value={transit}
                onChange={e => setTransit(e.target.value)}
                inputMode="numeric"
                className={input}
              />
            </Field>
            <Field label="Valid from" error={fieldErrors.from}>
              <input
                type="date"
                value={from}
                onChange={e => setFrom(e.target.value)}
                className={input}
              />
            </Field>
          </div>
          <Field label="Valid until" error={fieldErrors.until}>
            <input
              type="date"
              value={until}
              onChange={e => setUntil(e.target.value)}
              className={input}
            />
          </Field>
          {formError && (
            <p
              role="alert"
              className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              {formError}
            </p>
          )}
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
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      {children}
      {error && (
        <span role="alert" className="mt-1 block text-xs text-destructive">
          {error}
        </span>
      )}
    </label>
  );
}
