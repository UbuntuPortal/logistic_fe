"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Plus, RefreshCw } from "lucide-react";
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
import { useStore } from "@/lib/logistics/store";
import { portByCode } from "@/lib/logistics/reference";
import { LogisticsApiError } from "@/lib/logistics/api/client";
import {
  describeAdminError,
  rateActions,
  rateStatus,
  useAdminCarriers,
  useAdminRates,
  useApproveRate,
  useCreateRate,
  useHubSync,
  usePublishRate,
  useRateCounts,
  useRejectRate,
  useUnpublishRate,
  type HubSyncResult,
  type RateDto,
} from "@/lib/logistics/admin/queries";
import { money } from "./AdminOverview";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/logistics/carrier/CarrierStates";

// Admin rate records (ADM-03) with approve / reject (ADM-04), publish /
// unpublish (ADM-05) and Carrier Hub sync (ADM-06).
//
// - Filtering and search are the server's (`?status=` / `?q=`); tab numbers
//   come from `GET /logistics/rates/counts/`.
// - Every button waits for the server. A row changes only when the refetched
//   list says so; a refusal (invalid or expired dates, publish before markup…)
//   is shown, never papered over.
// - Net, markup and sell are the server's fields. A missing sell price shows
//   "—"; it is never computed here.

const STATUS_TONE: Record<string, Tone> = {
  draft: "slate",
  pending: "amber",
  approved: "purple",
  rejected: "red",
  expired: "slate",
};

const TABS = [
  "all",
  "pending",
  "approved",
  "published",
  "rejected",
  "expired",
] as const;
type Tab = (typeof TABS)[number];

/** Debounce the search box so typing does not fire a request per key. */
function useDebounced<T>(value: T, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export default function AdminRates() {
  const [tab, setTab] = useState<Tab>("all");
  const [q, setQ] = useState("");
  const query = useDebounced(q.trim());
  // "published" is a flag on approved rates, not a status: fetch approved and
  // keep the rows the server marks published.
  const list = useAdminRates({
    status: tab === "all" ? undefined : tab === "published" ? "approved" : tab,
    q: query || undefined,
  });
  const counts = useRateCounts();
  const [busy, setBusy] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<RateDto | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [showSync, setShowSync] = useState(false);

  const approve = useApproveRate();
  const publish = usePublishRate();
  const unpublish = useUnpublishRate();

  const rows = (list.data ?? []).filter(r =>
    tab === "published" ? r.published === true : true
  );

  const run = (
    r: RateDto,
    label: string,
    m: { mutate: (id: string, o: object) => void }
  ) => {
    setBusy(r.id);
    m.mutate(r.id, {
      onSuccess: () => toast.success(`${label} · ${r.id}`),
      onError: (err: unknown) => toast.error(describeAdminError(err)),
      onSettled: () => setBusy(null),
    });
  };

  const tabCount = (t: Tab) => {
    if (counts.isLoading) return "…";
    if (counts.isError || !counts.data) return "—";
    const n = counts.data[t as keyof typeof counts.data];
    return n === undefined ? "—" : String(n);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Admin / Rates
          </div>
          <h1 className="mt-1 text-2xl font-black text-foreground">
            Published Rates
          </h1>
          <p className="text-sm text-muted-foreground">
            Review order: approve → apply markup → publish. A rate is live for
            customers only after publishing succeeds.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Search id, carrier, lane…"
            aria-label="Search rates"
            className="h-10 w-64 rounded-xl border border-border bg-card px-3 text-sm"
          />
          <button
            onClick={() => setShowSync(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border bg-card px-4 text-sm font-bold text-foreground transition hover:border-primary"
          >
            <RefreshCw className="h-4 w-4" />
            Sync from Hub
          </button>
          <button
            onClick={() => setShowNew(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-purple-gradient px-4 text-sm font-bold text-white shadow-elevated"
          >
            <Plus className="h-4 w-4" /> Submit rate
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist">
        {TABS.map(t => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`rounded-full border px-3 py-1.5 text-xs font-bold uppercase tracking-wide transition ${
              tab === t
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:border-primary"
            }`}
          >
            {t} <span className="opacity-70">({tabCount(t)})</span>
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
        {list.isLoading ? (
          <LoadingState label="Loading rates…" />
        ) : list.isError ? (
          <ErrorState
            describe={describeAdminError}
            error={list.error}
            onRetry={() => list.refetch()}
            retrying={list.isFetching}
          />
        ) : rows.length === 0 ? (
          <EmptyState>No rates match this view.</EmptyState>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3 text-left">Rate</th>
                <th className="px-5 py-3 text-left">Carrier</th>
                <th className="px-5 py-3 text-left">Lane</th>
                <th className="px-5 py-3 text-left">Equipment</th>
                <th className="px-5 py-3 text-left">Valid</th>
                <th className="px-5 py-3 text-right">Net</th>
                <th className="px-5 py-3 text-right">Markup</th>
                <th className="px-5 py-3 text-right">Sell</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => {
                const s = rateStatus(r);
                const can = rateActions(r);
                const isBusy = busy === r.id;
                return (
                  <tr
                    key={r.id}
                    className="border-t border-border hover:bg-surface"
                  >
                    <td className="px-5 py-3 font-mono text-xs font-bold text-primary">
                      {r.id}
                    </td>
                    <td className="px-5 py-3 text-foreground">
                      {r.carrier_name || r.carrier}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {r.pol_code} → {r.pod_code}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {r.container_type || "—"}
                    </td>
                    <td className="px-5 py-3 text-xs text-muted-foreground">
                      {r.valid_from} → {r.valid_until}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {money(r.base_rate)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {r.markup_applied && r.markup_pct
                        ? `${Number(r.markup_pct)}%`
                        : "—"}
                    </td>
                    <td className="px-5 py-3 text-right font-bold">
                      {r.markup_applied ? money(r.sell_rate) : "—"}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex flex-wrap items-center gap-1">
                        <StatusBadge tone={STATUS_TONE[s] ?? "slate"}>
                          {s}
                        </StatusBadge>
                        {r.published && (
                          <StatusBadge tone="teal">live</StatusBadge>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex justify-end gap-1.5">
                        {can.approve && (
                          <Action
                            disabled={isBusy}
                            onClick={() => run(r, "Approved", approve)}
                          >
                            Approve
                          </Action>
                        )}
                        {can.markup && !r.markup_applied && (
                          <Link
                            href="/admin/markup"
                            className="rounded-lg bg-primary/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary hover:bg-primary/20"
                          >
                            Markup
                          </Link>
                        )}
                        {can.publish && (
                          <Action
                            disabled={isBusy}
                            onClick={() => run(r, "Published", publish)}
                          >
                            Publish
                          </Action>
                        )}
                        {can.unpublish && (
                          <Action
                            disabled={isBusy}
                            tone="danger"
                            onClick={() => run(r, "Unpublished", unpublish)}
                          >
                            Unpublish
                          </Action>
                        )}
                        {can.reject && (
                          <Action
                            disabled={isBusy}
                            tone="danger"
                            onClick={() => setRejecting(r)}
                          >
                            Reject
                          </Action>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {rejecting && (
        <RejectDialog rate={rejecting} onClose={() => setRejecting(null)} />
      )}
      {showNew && <NewRateDialog onClose={() => setShowNew(false)} />}
      {showSync && <HubSyncDialog onClose={() => setShowSync(false)} />}
    </div>
  );
}

function Action({
  children,
  onClick,
  disabled,
  tone = "primary",
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  tone?: "primary" | "danger";
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider transition disabled:opacity-50 ${
        tone === "danger"
          ? "text-red bg-red-50 hover:bg-red-100"
          : "bg-primary/10 text-primary hover:bg-primary/20"
      }`}
    >
      {children}
    </button>
  );
}

function RejectDialog({
  rate,
  onClose,
}: {
  rate: RateDto;
  onClose: () => void;
}) {
  const reject = useRejectRate();
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <Dialog open onOpenChange={o => !o && !reject.isPending && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Reject rate {rate.id}?</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 text-sm">
          <p className="text-muted-foreground">
            {rate.carrier_name} · {rate.pol_code} → {rate.pod_code} · net{" "}
            {money(rate.base_rate)}
          </p>
          <label className="block">
            <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Reason (optional, shared with the carrier)
            </span>
            <textarea
              value={reason}
              onChange={e => setReason(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-border bg-surface p-3 text-sm outline-none focus:border-primary"
            />
          </label>
          {error && (
            <p
              role="alert"
              className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button
              onClick={onClose}
              disabled={reject.isPending}
              className="rounded-xl border border-border px-4 py-2 text-sm font-bold hover:bg-muted"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                setError(null);
                reject.mutate(
                  { id: rate.id, reason },
                  {
                    onSuccess: () => {
                      toast.success(`Rejected · ${rate.id}`);
                      onClose();
                    },
                    onError: err => setError(describeAdminError(err)),
                  }
                );
              }}
              disabled={reject.isPending}
              className="rounded-xl bg-destructive px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
            >
              {reject.isPending ? "Rejecting…" : "Reject rate"}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

const RATE_FIELD_OF: Record<string, string> = {
  carrier: "carrier",
  pol: "pol",
  pol_code: "pol",
  pod: "pod",
  pod_code: "pod",
  container_type: "container",
  base_rate: "base",
  valid_from: "from",
  valid_until: "until",
  transit_days: "transit",
};

function splitErrors(err: unknown, fieldOf: Record<string, string>) {
  const fields: Record<string, string> = {};
  const loose: string[] = [];
  if (err instanceof LogisticsApiError) {
    for (const [k, msgs] of Object.entries(err.fields)) {
      if (fieldOf[k]) fields[fieldOf[k]] = msgs.join(" ");
      else loose.push(msgs.join(" "));
    }
  }
  const form = loose.length
    ? loose.join(" ")
    : Object.keys(fields).length
      ? null
      : describeAdminError(err);
  return { fields, form };
}

function NewRateDialog({ onClose }: { onClose: () => void }) {
  const { reference } = useStore();
  const carriers = useAdminCarriers();
  const create = useCreateRate();
  const [carrier, setCarrier] = useState("");
  const [pol, setPol] = useState("");
  const [pod, setPod] = useState("");
  const [container, setContainer] = useState("40HC");
  const [base, setBase] = useState("");
  const [transit, setTransit] = useState("");
  const [from, setFrom] = useState(() => new Date().toISOString().slice(0, 10));
  const [until, setUntil] = useState(() =>
    new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10)
  );
  const [fields, setFields] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const ready = carrier && pol && pod && base;

  const submit = () => {
    setFields({});
    setFormError(null);
    create.mutate(
      {
        // The carrier's id from the registry — never a typed company name.
        carrier,
        mode: "Sea",
        pol: portByCode(reference.ports, pol)?.name ?? pol,
        pol_code: pol,
        pod: portByCode(reference.ports, pod)?.name ?? pod,
        pod_code: pod,
        container_type: container,
        base_rate: base.trim(),
        valid_from: from,
        valid_until: until,
        ...(transit.trim() ? { transit_days: Number(transit) } : {}),
      },
      {
        onSuccess: created => {
          toast.success(
            `Rate ${created?.id ?? ""} added · status: ${created?.status ?? "pending"}`
          );
          onClose();
        },
        onError: err => {
          const { fields, form } = splitErrors(err, RATE_FIELD_OF);
          setFields(fields);
          setFormError(form);
        },
      }
    );
  };

  const portSelect = (
    value: string,
    set: (v: string) => void,
    label: string
  ) => (
    <select
      aria-label={label}
      value={value}
      onChange={e => set(e.target.value)}
      className={inp}
    >
      <option value="">Select…</option>
      {reference.ports.map(p => (
        <option key={p.code} value={p.code}>
          {p.code} — {p.name}
        </option>
      ))}
    </select>
  );

  return (
    <Dialog open onOpenChange={o => !o && !create.isPending && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Submit a rate for review</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 text-sm">
          <Field label="Carrier" error={fields.carrier}>
            <select
              aria-label="Carrier"
              value={carrier}
              onChange={e => setCarrier(e.target.value)}
              disabled={carriers.isLoading}
              className={inp}
            >
              <option value="">
                {carriers.isLoading ? "Loading carriers…" : "Select…"}
              </option>
              {(carriers.data ?? []).map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {carriers.isError && (
              <span
                role="alert"
                className="mt-1 block text-xs text-destructive"
              >
                {describeAdminError(carriers.error)}
              </span>
            )}
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Port of loading" error={fields.pol}>
              {portSelect(pol, setPol, "Port of loading")}
            </Field>
            <Field label="Port of discharge" error={fields.pod}>
              {portSelect(pod, setPod, "Port of discharge")}
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Equipment" error={fields.container}>
              <select
                aria-label="Equipment"
                value={container}
                onChange={e => setContainer(e.target.value)}
                className={inp}
              >
                {(reference.containerTypes.length
                  ? reference.containerTypes.map(c => c.code)
                  : ["20GP", "40GP", "40HC", "45HC", "20RF", "40RF"]
                ).map(c => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Carrier net rate (USD)" error={fields.base}>
              <input
                aria-label="Carrier net rate (USD)"
                value={base}
                onChange={e => setBase(e.target.value)}
                inputMode="decimal"
                placeholder="e.g. 2400"
                className={inp}
              />
            </Field>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Valid from" error={fields.from}>
              <input
                aria-label="Valid from"
                type="date"
                value={from}
                onChange={e => setFrom(e.target.value)}
                className={inp}
              />
            </Field>
            <Field label="Valid until" error={fields.until}>
              <input
                aria-label="Valid until"
                type="date"
                value={until}
                onChange={e => setUntil(e.target.value)}
                className={inp}
              />
            </Field>
            <Field label="Transit (days)" error={fields.transit}>
              <input
                aria-label="Transit (days)"
                value={transit}
                onChange={e => setTransit(e.target.value)}
                inputMode="numeric"
                className={inp}
              />
            </Field>
          </div>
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
            disabled={!ready || create.isPending}
            className="w-full rounded-xl bg-purple-gradient py-3 text-sm font-bold text-white shadow-elevated disabled:opacity-60"
          >
            {create.isPending ? "Submitting…" : "Submit for review"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function HubSyncDialog({ onClose }: { onClose: () => void }) {
  const sync = useHubSync();
  const [pol, setPol] = useState("");
  const [pod, setPod] = useState("");
  const [carrier, setCarrier] = useState("");
  const [result, setResult] = useState<HubSyncResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const start = () => {
    setError(null);
    setResult(null);
    sync.mutate(
      { pol_code: pol, pod_code: pod, carrier },
      {
        onSuccess: r => setResult(r ?? {}),
        onError: err => setError(describeAdminError(err)),
      }
    );
  };

  const noCarrier = result?.no_carrier ?? [];
  const errors = result?.errors;

  return (
    <Dialog open onOpenChange={o => !o && !sync.isPending && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Sync rates from the Carrier Hub</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 text-sm">
          <p className="text-xs text-muted-foreground">
            Pulls one lane from the carriers&apos; own APIs. Synced rates join
            the pending review queue; nothing is published.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <Field label="POL code">
              <input
                aria-label="POL code"
                value={pol}
                onChange={e => setPol(e.target.value)}
                placeholder="NGAPP"
                maxLength={5}
                className={`${inp} font-mono uppercase`}
              />
            </Field>
            <Field label="POD code">
              <input
                aria-label="POD code"
                value={pod}
                onChange={e => setPod(e.target.value)}
                placeholder="NLRTM"
                maxLength={5}
                className={`${inp} font-mono uppercase`}
              />
            </Field>
          </div>
          <Field label="Carrier code (optional)">
            <input
              aria-label="Carrier code (optional)"
              value={carrier}
              onChange={e => setCarrier(e.target.value)}
              placeholder="All carriers with credentials"
              className={inp}
            />
          </Field>
          {error && (
            <p
              role="alert"
              className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              {error}
            </p>
          )}
          {result && (
            <div
              role="status"
              className="space-y-1 rounded-xl border border-border bg-surface p-3 text-xs"
            >
              <div>
                <strong>{result.created ?? 0}</strong> rate
                {result.created === 1 ? "" : "s"} created (pending review)
              </div>
              <div>
                <strong>{result.skipped_published ?? 0}</strong> skipped —
                already published
              </div>
              {noCarrier.length > 0 && (
                <div className="text-warning-foreground">
                  No credentials configured for: {noCarrier.join(", ")}
                </div>
              )}
              {errors !== undefined && errors !== null && (
                <div className="text-destructive">
                  Upstream errors:{" "}
                  {typeof errors === "string" ? errors : JSON.stringify(errors)}
                </div>
              )}
            </div>
          )}
          <div className="flex justify-end gap-2">
            <button
              onClick={onClose}
              disabled={sync.isPending}
              className="rounded-xl border border-border px-4 py-2 text-sm font-bold hover:bg-muted"
            >
              {result ? "Done" : "Cancel"}
            </button>
            {!result && (
              <button
                onClick={start}
                disabled={!pol.trim() || !pod.trim() || sync.isPending}
                className="rounded-xl bg-purple-gradient px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
              >
                {sync.isPending ? "Syncing…" : "Sync lane"}
              </button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

const inp =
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
    <div>
      <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      {children}
      {error && (
        <span role="alert" className="mt-1 block text-xs text-destructive">
          {error}
        </span>
      )}
    </div>
  );
}
