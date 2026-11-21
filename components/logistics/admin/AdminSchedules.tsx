"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Plus } from "lucide-react";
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
import { dt } from "@/lib/logistics/format";
import { LogisticsApiError } from "@/lib/logistics/api/client";
import {
  describeAdminError,
  scheduleDecisions,
  useAdminCarriers,
  useAdminSchedules,
  useAdminVessels,
  useCreateAdminSchedule,
  useScheduleDecision,
  type ScheduleDecision,
  type ScheduleDto,
} from "@/lib/logistics/admin/queries";
import {
  EMPTY_SCHEDULE_FORM,
  SCHEDULE_FIELD_OF,
  scheduleCreateBody,
  scheduleFormComplete,
  type ScheduleForm,
} from "@/lib/logistics/carrier/forms";
import { money } from "./AdminOverview";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/logistics/carrier/CarrierStates";

// The schedule desk (ADM-08). Every sailing from `GET /logistics/schedules/`,
// with the decisions the platform supports through
// `POST /logistics/schedules/{id}/decision/`:
//   submitted → approved → published, or rejected with an optional reason.
// Statuses are the API's lowercase values, shown as sent. A row changes only
// when the refetched list says so.
//
// Not offered, because the platform has no endpoint for them: editing or
// deleting a schedule, and a VGM cutoff (the Schedule API has no such field).
// Admin-created schedules are saved `approved` by the server, so there is no
// status picker either.

const STATUS_TONE: Record<string, Tone> = {
  draft: "slate",
  submitted: "amber",
  approved: "green",
  published: "teal",
  rejected: "red",
};

const TABS = ["all", "submitted", "approved", "published", "rejected"] as const;

const ACTION: Record<ScheduleDecision, { label: string; done: string }> = {
  approved: { label: "Approve", done: "approved" },
  published: { label: "Publish", done: "published" },
  rejected: { label: "Reject", done: "rejected" },
};

export default function AdminSchedules() {
  const list = useAdminSchedules();
  const decide = useScheduleDecision();
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<(typeof TABS)[number]>("all");
  const [busy, setBusy] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<ScheduleDto | null>(null);
  const [adding, setAdding] = useState(false);

  const rows = useMemo(() => {
    const all = list.data ?? [];
    return all
      .filter(s => tab === "all" || String(s.status).toLowerCase() === tab)
      .filter(s =>
        !q
          ? true
          : [s.carrier_name, s.vessel_name, s.route, s.pol_code, s.pod_code]
              .join(" ")
              .toLowerCase()
              .includes(q.toLowerCase())
      );
  }, [list.data, tab, q]);

  const run = (s: ScheduleDto, status: ScheduleDecision) => {
    setBusy(s.id);
    decide.mutate(
      { id: s.id, status },
      {
        onSuccess: () =>
          toast.success(`${s.vessel_name || s.id} ${ACTION[status].done}`),
        onError: err => toast.error(describeAdminError(err)),
        onSettled: () => setBusy(null),
      }
    );
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Admin / Schedules
          </div>
          <h1 className="mt-1 text-2xl font-black text-foreground">
            Vessel Schedules
          </h1>
          <p className="text-sm text-muted-foreground">
            Approve carrier submissions before they go live. A schedule must be
            approved before it can be published.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Search carrier, vessel, lane…"
            aria-label="Search schedules"
            className="h-10 w-64 rounded-xl border border-border bg-card px-3 text-sm"
          />
          <button
            onClick={() => setAdding(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-purple-gradient px-4 text-sm font-bold text-white shadow-elevated"
          >
            <Plus className="h-4 w-4" /> Add Vessel Schedule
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
            {t}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
        {list.isLoading ? (
          <LoadingState label="Loading schedules…" />
        ) : list.isError ? (
          <ErrorState
            describe={describeAdminError}
            error={list.error}
            onRetry={() => list.refetch()}
            retrying={list.isFetching}
          />
        ) : rows.length === 0 ? (
          <EmptyState>No schedules match this view.</EmptyState>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3 text-left">Carrier</th>
                <th className="px-5 py-3 text-left">Vessel</th>
                <th className="px-5 py-3 text-left">Route</th>
                <th className="px-5 py-3 text-left">Departure</th>
                <th className="px-5 py-3 text-left">Arrival</th>
                <th className="px-5 py-3 text-right">Space (TEU)</th>
                <th className="px-5 py-3 text-left">Cutoff</th>
                <th className="px-5 py-3 text-right">Rate</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(s => {
                const status = String(s.status).toLowerCase();
                return (
                  <tr
                    key={s.id}
                    className="border-t border-border align-top hover:bg-surface"
                  >
                    <td className="px-5 py-3 font-bold text-foreground">
                      {s.carrier_name || s.carrier}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {s.vessel_name || "—"}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      <div className="font-mono text-xs">{s.route}</div>
                      <div>
                        {s.pol_code} → {s.pod_code}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {dt(s.departure_date)}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {dt(s.arrival_date)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {s.available_teu != null
                        ? s.available_teu.toLocaleString()
                        : "—"}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {s.cutoff_date ? dt(s.cutoff_date) : "—"}
                    </td>
                    <td className="px-5 py-3 text-right">{money(s.rate)}</td>
                    <td className="px-5 py-3">
                      <StatusBadge tone={STATUS_TONE[status] ?? "slate"}>
                        {s.status}
                      </StatusBadge>
                      {status === "rejected" && s.rejection_reason && (
                        <div className="mt-1 max-w-[14rem] text-xs text-destructive">
                          {s.rejection_reason}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        {scheduleDecisions(status).map(d => (
                          <button
                            key={d}
                            disabled={busy === s.id}
                            onClick={() =>
                              d === "rejected" ? setRejecting(s) : run(s, d)
                            }
                            aria-label={`${ACTION[d].label} ${s.vessel_name || s.id}`}
                            className={`rounded-md px-2 py-1 text-[10px] font-bold disabled:opacity-50 ${
                              d === "approved"
                                ? "bg-success text-white"
                                : d === "published"
                                  ? "bg-purple-gradient text-white"
                                  : "border border-border bg-card hover:bg-muted"
                            }`}
                          >
                            {ACTION[d].label}
                          </button>
                        ))}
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
        <RejectScheduleDialog
          schedule={rejecting}
          onClose={() => setRejecting(null)}
        />
      )}
      {adding && <AddScheduleDialog onClose={() => setAdding(false)} />}
    </div>
  );
}

function RejectScheduleDialog({
  schedule,
  onClose,
}: {
  schedule: ScheduleDto;
  onClose: () => void;
}) {
  const decide = useScheduleDecision();
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  return (
    <Dialog open onOpenChange={o => !o && !decide.isPending && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Reject this schedule?</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 text-sm">
          <p className="text-muted-foreground">
            {schedule.carrier_name} · {schedule.vessel_name} ·{" "}
            {schedule.pol_code} → {schedule.pod_code} ·{" "}
            {dt(schedule.departure_date)}
          </p>
          <label className="block">
            <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Reason (optional, shown to the carrier)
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
              disabled={decide.isPending}
              className="rounded-xl border border-border px-4 py-2 text-sm font-bold hover:bg-muted"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                setError(null);
                decide.mutate(
                  { id: schedule.id, status: "rejected", reason },
                  {
                    onSuccess: () => {
                      toast.success("Schedule rejected");
                      onClose();
                    },
                    onError: err => setError(describeAdminError(err)),
                  }
                );
              }}
              disabled={decide.isPending}
              className="rounded-xl bg-destructive px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
            >
              {decide.isPending ? "Rejecting…" : "Reject schedule"}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

type Errors = Partial<Record<keyof ScheduleForm | "carrier", string>>;

function AddScheduleDialog({ onClose }: { onClose: () => void }) {
  const { reference } = useStore();
  const carriers = useAdminCarriers();
  const vessels = useAdminVessels();
  const create = useCreateAdminSchedule();
  const [carrier, setCarrier] = useState("");
  const [form, setForm] = useState<ScheduleForm>(EMPTY_SCHEDULE_FORM);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);

  // Real vessel records only: active, and the chosen carrier's own where the
  // record says whose it is. A deactivated vessel cannot carry a new sailing.
  const choices = (vessels.data ?? []).filter(
    v => v.is_active && (!v.carrier || !carrier || v.carrier === carrier)
  );

  const set =
    (k: keyof ScheduleForm) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setFormError(null);
    create.mutate(
      { ...scheduleCreateBody(form, reference.ports), carrier },
      {
        onSuccess: created => {
          toast.success(
            `Schedule created · status: ${created?.status ?? "approved"}`
          );
          onClose();
        },
        onError: err => {
          const next: Errors = {};
          const loose: string[] = [];
          if (err instanceof LogisticsApiError)
            for (const [k, v] of Object.entries(err.fields)) {
              const f = k === "carrier" ? "carrier" : SCHEDULE_FIELD_OF[k];
              if (f) next[f] = v.join(" ");
              else loose.push(v.join(" "));
            }
          setErrors(next);
          setFormError(
            loose.length
              ? loose.join(" ")
              : Object.keys(next).length
                ? null
                : describeAdminError(err)
          );
        },
      }
    );
  };

  const portSelect = (k: "polCode" | "podCode", label: string) =>
    reference.ports.length ? (
      <select
        aria-label={label}
        className={inp}
        value={form[k]}
        onChange={set(k)}
        required
      >
        <option value="">Select…</option>
        {reference.ports.map(p => (
          <option key={p.code} value={p.code}>
            {p.name} ({p.code})
          </option>
        ))}
      </select>
    ) : (
      <input
        aria-label={label}
        className={`${inp} font-mono uppercase`}
        value={form[k]}
        onChange={set(k)}
        placeholder="UN/LOCODE"
        maxLength={5}
        required
      />
    );

  return (
    <Dialog open onOpenChange={o => !o && !create.isPending && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add Vessel Schedule</DialogTitle>
        </DialogHeader>
        <p className="rounded-lg bg-surface px-3 py-2 text-xs text-muted-foreground">
          Schedules added here are saved as approved; publish them from the
          list. A separate VGM cutoff isn&apos;t supported by the schedule API
          yet, so only the cargo cutoff is recorded.
        </p>
        {vessels.isError && (
          <p
            role="alert"
            className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            Could not load vessel records: {describeAdminError(vessels.error)}
          </p>
        )}
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
          <Field label="Carrier" error={errors.carrier}>
            <select
              aria-label="Carrier"
              className={inp}
              value={carrier}
              onChange={e => {
                setCarrier(e.target.value);
                setForm(f => ({ ...f, vesselId: "" }));
              }}
              required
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
          </Field>
          <Field label="Vessel" error={errors.vesselId}>
            <select
              aria-label="Vessel"
              className={inp}
              value={form.vesselId}
              onChange={set("vesselId")}
              disabled={!carrier || vessels.isLoading}
              required
            >
              <option value="">
                {vessels.isLoading ? "Loading vessels…" : "Select…"}
              </option>
              {choices.map(v => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
            {carrier && vessels.isSuccess && choices.length === 0 && (
              <span className="mt-1 block text-xs text-muted-foreground">
                No active vessels for this carrier.{" "}
                <Link
                  href="/admin/vessels"
                  className="font-semibold text-primary"
                >
                  Add a vessel
                </Link>
              </span>
            )}
          </Field>
          <Field label="Port of Loading" error={errors.polCode}>
            {portSelect("polCode", "Port of Loading")}
          </Field>
          <Field label="Port of Discharge" error={errors.podCode}>
            {portSelect("podCode", "Port of Discharge")}
          </Field>
          <Field label="ETD" error={errors.etd}>
            <input
              aria-label="ETD"
              type="date"
              className={inp}
              value={form.etd}
              onChange={set("etd")}
              required
            />
          </Field>
          <Field label="ETA" error={errors.eta}>
            <input
              aria-label="ETA"
              type="date"
              className={inp}
              value={form.eta}
              onChange={set("eta")}
              required
            />
          </Field>
          <Field label="Available TEU" error={errors.availableTeu}>
            <input
              aria-label="Available TEU"
              type="number"
              min={0}
              className={inp}
              value={form.availableTeu}
              onChange={set("availableTeu")}
            />
          </Field>
          <Field label="Rate per TEU (USD)" error={errors.rate}>
            <input
              aria-label="Rate per TEU (USD)"
              inputMode="decimal"
              className={inp}
              value={form.rate}
              onChange={set("rate")}
            />
          </Field>
          <Field label="Cargo Cutoff" error={errors.cutoff}>
            <input
              aria-label="Cargo Cutoff"
              type="date"
              className={inp}
              value={form.cutoff}
              onChange={set("cutoff")}
            />
          </Field>
          {formError && (
            <p
              role="alert"
              className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive sm:col-span-2"
            >
              {formError}
            </p>
          )}
          <div className="flex justify-end sm:col-span-2">
            <button
              type="submit"
              disabled={
                create.isPending || !carrier || !scheduleFormComplete(form)
              }
              className="rounded-xl bg-purple-gradient px-5 py-2 text-sm font-bold text-white shadow-elevated disabled:opacity-60"
            >
              {create.isPending ? "Saving…" : "Add schedule"}
            </button>
          </div>
        </form>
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
