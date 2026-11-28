"use client";
import { useState } from "react";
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
import { LiveDataBanner } from "@/components/logistics/common/LiveDataBanner";
import { useStore, type Rate, type RateStatus } from "@/lib/logistics/store";
import { useLogisticsUser } from "@/lib/logistics/useLogisticsUser";
import { usd } from "@/lib/logistics/format";
import { portByCode } from "@/lib/logistics/reference";
import {
  approveRate as approveRateApi,
  publishRate as publishRateApi,
  rejectRate as rejectRateApi,
  submitRate as submitRateApi,
  unpublishRate as unpublishRateApi,
  syncRatesFromHub,
  LogisticsApiError,
} from "@/lib/logistics/services";

const STATUS_TONE: Record<string, Tone> = {
  draft: "slate",
  pending: "amber",
  approved: "purple",
  rejected: "red",
  expired: "slate",
};

const FILTERS = ["all", "pending", "approved", "rejected", "expired"] as const;
type Filter = (typeof FILTERS)[number];

export default function AdminRates() {
  const { rates, updateRate, addRate } = useStore();
  const { user } = useLogisticsUser();
  const [tab, setTab] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [showNew, setShowNew] = useState(false);

  // `effective_status` overlays the expiry date on the stored status, and a
  // rate that has aged out only says `expired` here. Render and filter on this;
  // gate the writes below on the stored `status`, which is what the platform
  // checks.
  const statusOf = (r: Rate) => r.effectiveStatus ?? r.status;

  const filtered = rates
    .filter(r => (tab === "all" ? true : statusOf(r) === tab))
    .filter(r =>
      !q
        ? true
        : [r.id, r.carrierName, r.pol, r.pod, r.containerType]
            .join(" ")
            .toLowerCase()
            .includes(q.toLowerCase())
    );

  // Every write goes through the platform first for live rates so the audit
  // trail lives with the booking, not in the browser.
  const act = async (
    rate: Rate,
    label: string,
    run: () => Promise<unknown>,
    patch?: Partial<Rate>
  ) => {
    setBusy(rate.id);
    try {
      if (rate.live) await run();
      if (patch) updateRate(rate.id, patch);
      toast.success(`${label} · ${rate.id}`);
    } catch (err) {
      toast.error(
        err instanceof LogisticsApiError
          ? err.message
          : `Could not ${label.toLowerCase()} the rate`
      );
    } finally {
      setBusy(null);
    }
  };

  // Door 2: pull rates from a carrier's own API. A stub until carrier
  // credentials are configured, so the summary is reported verbatim.
  const sync = async () => {
    setSyncing(true);
    try {
      const result = await syncRatesFromHub({});
      const noCarrier = result.no_carrier?.length ?? 0;
      toast.success(
        `Hub sync — ${result.created} created, ${result.skipped_published} published skipped` +
          (noCarrier ? `, ${noCarrier} without credentials` : "")
      );
    } catch (err) {
      toast.error(
        err instanceof LogisticsApiError
          ? err.message
          : "Could not sync from the Hub"
      );
    } finally {
      setSyncing(false);
    }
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
        </div>
        <div className="flex items-center gap-2">
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Search id, carrier, lane…"
            className="h-10 w-64 rounded-xl border border-border bg-card px-3 text-sm"
          />
          <button
            onClick={sync}
            disabled={syncing}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border bg-card px-4 text-sm font-bold text-foreground transition hover:border-primary disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${syncing ? "animate-spin" : ""}`} />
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

      <LiveDataBanner domain="rates" />

      <div className="flex flex-wrap gap-2">
        {FILTERS.map(f => {
          const count =
            f === "all"
              ? rates.length
              : rates.filter(r => statusOf(r) === f).length;
          return (
            <button
              key={f}
              onClick={() => setTab(f)}
              className={`rounded-full border px-3 py-1.5 text-xs font-bold uppercase tracking-wide transition ${
                tab === f
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary"
              }`}
            >
              {f} <span className="opacity-70">({count})</span>
            </button>
          );
        })}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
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
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={10}
                  className="px-5 py-12 text-center text-sm text-muted-foreground"
                >
                  No rates match this view.
                </td>
              </tr>
            )}
            {filtered.map(r => {
              const net = r.netRate ?? r.baseRate;
              return (
                <tr
                  key={r.id}
                  className="border-t border-border hover:bg-surface"
                >
                  <td className="px-5 py-3 font-mono text-xs font-bold text-primary">
                    {r.id}
                  </td>
                  <td className="px-5 py-3 text-foreground">{r.carrierName}</td>
                  <td className="px-5 py-3 text-muted-foreground">
                    {r.polCode} → {r.podCode}
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">
                    {r.containerType}
                  </td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">
                    {r.validFrom} → {r.validUntil}
                  </td>
                  <td className="px-5 py-3 text-right">{usd(net)}</td>
                  <td className="px-5 py-3 text-right">
                    {r.markupPct ? `${r.markupPct}%` : "—"}
                  </td>
                  <td className="px-5 py-3 text-right font-bold">
                    {usd(r.sellRate ?? net + (r.markupAmount ?? 0))}
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge tone={STATUS_TONE[statusOf(r)] ?? "slate"}>
                      {statusOf(r)}
                    </StatusBadge>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <div className="flex justify-end gap-1.5">
                      {statusOf(r) === "pending" && (
                        <Action
                          disabled={busy === r.id}
                          onClick={() =>
                            act(r, "Approved", () => approveRateApi(r.id), {
                              status: "approved",
                            })
                          }
                        >
                          Approve
                        </Action>
                      )}
                      {r.status === "approved" &&
                        r.markupApplied &&
                        !r.published &&
                        statusOf(r) !== "expired" && (
                          <Action
                            disabled={busy === r.id}
                            onClick={() =>
                              act(r, "Published", () => publishRateApi(r.id), {
                                published: true,
                              })
                            }
                          >
                            Publish
                          </Action>
                        )}
                      {r.published && (
                        <Action
                          disabled={busy === r.id}
                          tone="danger"
                          onClick={() =>
                            act(
                              r,
                              "Unpublished",
                              () => unpublishRateApi(r.id),
                              { published: false }
                            )
                          }
                        >
                          Unpublish
                        </Action>
                      )}
                      {(statusOf(r) === "pending" ||
                        statusOf(r) === "approved") && (
                        <Action
                          disabled={busy === r.id}
                          tone="danger"
                          onClick={() =>
                            act(
                              r,
                              "Rejected",
                              () => rejectRateApi(r.id, "Below margin"),
                              {
                                status: "rejected",
                              }
                            )
                          }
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
      </div>

      <NewRateDialog
        open={showNew}
        onClose={() => setShowNew(false)}
        onCreate={async payload => {
          // Only submit through the platform — a rate created locally would
          // never be bookable, so the dialog always requires a live write.
          const created = await submitRateApi(payload.body);
          const polName = payload.polName;
          const podName = payload.podName;
          addRate({
            mode: payload.body.mode ?? "Sea",
            pol: polName,
            polCode: payload.body.pol_code,
            pod: podName,
            podCode: payload.body.pod_code,
            carrierId: payload.body.carrier,
            carrierName: payload.carrierName,
            containerType: payload.body.container_type ?? "40HC",
            baseRate: Number(created.base_rate ?? payload.body.base_rate),
            currency: "USD",
            validFrom: created.valid_from ?? payload.body.valid_from,
            validUntil: created.valid_until ?? payload.body.valid_until,
            transitDays:
              created.transit_days ?? payload.body.transit_days ?? 21,
            includedServices: [],
            status: (created.status ?? "pending") as RateStatus,
            submittedBy: user?.email ?? "admin",
            markupApplied: Boolean(created.markup_applied),
            netRate: Number(created.base_rate),
            sellRate: created.sell_rate ? Number(created.sell_rate) : undefined,
            live: true,
          });
          setShowNew(false);
        }}
      />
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

type NewRatePayload = {
  body: {
    carrier: string;
    mode?: "Sea" | "Air";
    pol: string;
    pol_code: string;
    pod: string;
    pod_code: string;
    container_type?: string;
    base_rate: string;
    valid_from: string;
    valid_until: string;
    transit_days?: number;
  };
  carrierName: string;
  polName: string;
  podName: string;
};

function NewRateDialog({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (payload: NewRatePayload) => Promise<void>;
}) {
  const { reference } = useStore();
  const [pol, setPol] = useState("NGAPP");
  const [pod, setPod] = useState("NLRTM");
  const [carrier, setCarrier] = useState("Maersk");
  const [container, setContainer] = useState("40HC");
  const [base, setBase] = useState("2400");
  const [from, setFrom] = useState(() => new Date().toISOString().slice(0, 10));
  const [until, setUntil] = useState(() =>
    new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10)
  );
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    setSaving(true);
    try {
      await onCreate({
        body: {
          carrier,
          mode: "Sea",
          pol: portByCode(reference.ports, pol)?.name ?? pol,
          pol_code: pol,
          pod: portByCode(reference.ports, pod)?.name ?? pod,
          pod_code: pod,
          container_type: container,
          base_rate: base,
          valid_from: from,
          valid_until: until,
        },
        carrierName: carrier,
        polName: portByCode(reference.ports, pol)?.name ?? pol,
        podName: portByCode(reference.ports, pod)?.name ?? pod,
      });
      toast.success("Rate submitted for approval");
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
          <DialogTitle>Submit rate</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 text-sm">
          <Field label="Carrier">
            <input
              value={carrier}
              onChange={e => setCarrier(e.target.value)}
              className="h-10 w-full rounded-xl border border-border bg-card px-3"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="POL">
              <select
                value={pol}
                onChange={e => setPol(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-card px-3"
              >
                {reference.ports.map(p => (
                  <option key={p.code} value={p.code}>
                    {p.code} — {p.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="POD">
              <select
                value={pod}
                onChange={e => setPod(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-card px-3"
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
                className="h-10 w-full rounded-xl border border-border bg-card px-3"
              >
                {reference.containerTypes.map(c => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Net rate (USD)">
              <input
                value={base}
                onChange={e => setBase(e.target.value)}
                inputMode="decimal"
                className="h-10 w-full rounded-xl border border-border bg-card px-3"
              />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Valid from">
              <input
                type="date"
                value={from}
                onChange={e => setFrom(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-card px-3"
              />
            </Field>
            <Field label="Valid until">
              <input
                type="date"
                value={until}
                onChange={e => setUntil(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-card px-3"
              />
            </Field>
          </div>
          <button
            onClick={submit}
            disabled={saving}
            className="w-full rounded-xl bg-purple-gradient py-3 text-sm font-bold text-white shadow-elevated disabled:opacity-60"
          >
            {saving ? "Submitting…" : "Submit for approval"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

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
