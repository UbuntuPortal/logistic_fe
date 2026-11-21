"use client";
import { useState } from "react";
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
import { dt, usd } from "@/lib/logistics/format";
import { LogisticsApiError } from "@/lib/logistics/api/client";
import {
  describeError,
  useCarrierSchedules,
  useCarrierVessels,
  useSubmitSchedule,
} from "@/lib/logistics/carrier/queries";
import {
  EMPTY_SCHEDULE_FORM,
  SCHEDULE_FIELD_OF,
  scheduleCreateBody,
  scheduleFormComplete,
  type ScheduleForm,
} from "@/lib/logistics/carrier/forms";
import { EmptyState, ErrorState, LoadingState } from "./CarrierStates";

// The carrier's sailing schedules: `GET /logistics/schedules/` returns its own
// rows in every status, and `POST /logistics/schedules/` submits a new one for
// admin review. A carrier cannot approve or publish; status and rejection
// reason are rendered exactly as the server sends them. Only active vessels
// are offered in the form, and the server re-checks ownership and dates.

const STATUS_TONE: Record<string, Tone> = {
  draft: "slate",
  submitted: "amber",
  approved: "green",
  published: "teal",
  rejected: "red",
};

export default function CarrierSchedules() {
  const query = useCarrierSchedules();
  const [open, setOpen] = useState(false);
  const schedules = query.data ?? [];

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Carrier / Schedules
          </div>
          <h1 className="mt-1 text-2xl font-black text-foreground">
            My Schedules
          </h1>
          <p className="text-sm text-muted-foreground">
            Submitted schedules go to Ubuntu Africa for approval before
            publishing.
          </p>
        </div>
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1 rounded-xl bg-purple-gradient px-4 py-2 text-sm font-bold text-white shadow-elevated"
        >
          <Plus className="h-4 w-4" /> Submit Schedule
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        {query.isLoading ? (
          <LoadingState label="Loading your schedules…" />
        ) : query.isError ? (
          <ErrorState
            error={query.error}
            onRetry={() => query.refetch()}
            retrying={query.isFetching}
          />
        ) : schedules.length === 0 ? (
          <EmptyState>You haven&apos;t submitted any schedules yet.</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-surface text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 text-left">Vessel</th>
                  <th className="px-5 py-3 text-left">POL → POD</th>
                  <th className="px-5 py-3 text-left">ETD</th>
                  <th className="px-5 py-3 text-left">ETA</th>
                  <th className="px-5 py-3 text-right">Transit</th>
                  <th className="px-5 py-3 text-right">Space (TEU)</th>
                  <th className="px-5 py-3 text-left">Cutoff</th>
                  <th className="px-5 py-3 text-right">Rate</th>
                  <th className="px-5 py-3 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {schedules.map(s => {
                  const status = String(s.status ?? "").toLowerCase();
                  return (
                    <tr
                      key={s.id}
                      className="border-t border-border align-top hover:bg-surface"
                    >
                      <td className="px-5 py-3 font-bold text-foreground">
                        {s.vessel_name || "—"}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        <div>
                          {s.pol} → {s.pod}
                        </div>
                        <div className="font-mono text-[10px]">
                          {s.pol_code} → {s.pod_code}
                        </div>
                      </td>
                      <td className="px-5 py-3">{dt(s.departure_date)}</td>
                      <td className="px-5 py-3">{dt(s.arrival_date)}</td>
                      <td className="px-5 py-3 text-right">
                        {s.transit_days != null ? `${s.transit_days}d` : "—"}
                      </td>
                      <td className="px-5 py-3 text-right">
                        {s.available_teu != null
                          ? s.available_teu.toLocaleString()
                          : "—"}
                      </td>
                      <td className="px-5 py-3">
                        {s.cutoff_date ? dt(s.cutoff_date) : "—"}
                      </td>
                      {/* The carrier's own figure, as submitted. */}
                      <td className="px-5 py-3 text-right font-bold">
                        {s.rate != null &&
                        s.rate !== "" &&
                        !isNaN(Number(s.rate))
                          ? usd(Number(s.rate))
                          : "—"}
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge tone={STATUS_TONE[status] ?? "slate"}>
                          {s.status}
                        </StatusBadge>
                        {status === "rejected" && s.rejection_reason && (
                          <div className="mt-1 max-w-[16rem] text-xs text-destructive">
                            {s.rejection_reason}
                          </div>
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

      {open && <SubmitScheduleDialog onClose={() => setOpen(false)} />}
    </div>
  );
}

type FieldErrors = Partial<Record<keyof ScheduleForm, string>>;

function SubmitScheduleDialog({ onClose }: { onClose: () => void }) {
  const { reference } = useStore();
  const vessels = useCarrierVessels();
  const submitSchedule = useSubmitSchedule();
  const [form, setForm] = useState<ScheduleForm>(EMPTY_SCHEDULE_FORM);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const saving = submitSchedule.isPending;

  // A deactivated vessel cannot carry a new schedule.
  const active = (vessels.data ?? []).filter(v => v.is_active);
  const noVessels = vessels.isSuccess && active.length === 0;

  const set =
    (key: keyof ScheduleForm) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm(f => ({ ...f, [key]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    setFormError(null);
    submitSchedule.mutate(scheduleCreateBody(form, reference.ports), {
      onSuccess: created => {
        toast.success(
          `Schedule submitted for approval · status: ${created?.status ?? "submitted"}`
        );
        onClose();
      },
      onError: err => {
        const next: FieldErrors = {};
        const unplaced: string[] = [];
        if (err instanceof LogisticsApiError) {
          for (const [key, msgs] of Object.entries(err.fields)) {
            const field = SCHEDULE_FIELD_OF[key];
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

  // Ports come from the platform's reference list. If it has not loaded, the
  // carrier can still type a UN/LOCODE rather than being blocked.
  const portInput = (key: "polCode" | "podCode") =>
    reference.ports.length ? (
      <select className={inp} value={form[key]} onChange={set(key)} required>
        <option value="">Select…</option>
        {reference.ports.map(p => (
          <option key={p.code} value={p.code}>
            {p.name} ({p.code})
          </option>
        ))}
      </select>
    ) : (
      <input
        className={`${inp} font-mono uppercase`}
        value={form[key]}
        onChange={set(key)}
        placeholder="UN/LOCODE, e.g. NGLOS"
        maxLength={5}
        required
      />
    );

  return (
    <Dialog open onOpenChange={o => !o && !saving && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Submit New Schedule</DialogTitle>
        </DialogHeader>
        {noVessels && (
          <p className="rounded-lg bg-surface px-3 py-2 text-xs text-muted-foreground">
            You need an active vessel before you can submit a schedule.{" "}
            <Link
              href="/carrier/vessels"
              className="font-semibold text-primary"
            >
              Add a vessel
            </Link>
          </p>
        )}
        {vessels.isError && (
          <p
            role="alert"
            className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            Could not load your vessels. {describeError(vessels.error)}
          </p>
        )}
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
          <Field label="Vessel" error={fieldErrors.vesselId}>
            <select
              className={inp}
              value={form.vesselId}
              onChange={set("vesselId")}
              disabled={vessels.isLoading}
              required
            >
              <option value="">
                {vessels.isLoading ? "Loading vessels…" : "Select…"}
              </option>
              {active.map(v => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Available TEU" error={fieldErrors.availableTeu}>
            <input
              className={inp}
              type="number"
              min={0}
              value={form.availableTeu}
              onChange={set("availableTeu")}
            />
          </Field>
          <Field label="Port of Loading" error={fieldErrors.polCode}>
            {portInput("polCode")}
          </Field>
          <Field label="Port of Discharge" error={fieldErrors.podCode}>
            {portInput("podCode")}
          </Field>
          <Field label="ETD" error={fieldErrors.etd}>
            <input
              className={inp}
              type="date"
              value={form.etd}
              onChange={set("etd")}
              required
            />
          </Field>
          <Field label="ETA" error={fieldErrors.eta}>
            <input
              className={inp}
              type="date"
              value={form.eta}
              onChange={set("eta")}
              required
            />
          </Field>
          <Field label="Cutoff Date" error={fieldErrors.cutoff}>
            <input
              className={inp}
              type="date"
              value={form.cutoff}
              onChange={set("cutoff")}
            />
          </Field>
          <Field label="Rate per TEU (USD)" error={fieldErrors.rate}>
            <input
              className={inp}
              inputMode="decimal"
              placeholder="e.g. 1500.00"
              value={form.rate}
              onChange={set("rate")}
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
          <div className="mt-2 flex justify-end sm:col-span-2">
            <button
              type="submit"
              disabled={saving || noVessels || !scheduleFormComplete(form)}
              className="rounded-xl bg-purple-gradient px-5 py-2 text-sm font-bold text-white shadow-elevated disabled:opacity-60"
            >
              {saving ? "Submitting…" : "Submit for approval"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const inp =
  "h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none focus:border-primary";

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
    <label className="block text-xs">
      <span className="mb-1 block font-semibold uppercase tracking-wider text-muted-foreground">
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
