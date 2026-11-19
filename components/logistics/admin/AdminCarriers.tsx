"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Ban,
  Building2,
  ChevronRight,
  Pencil,
  Plus,
  Wifi,
  WifiOff,
} from "lucide-react";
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
import { LogisticsApiError } from "@/lib/logistics/api/client";
import {
  CARRIER_STAGES,
  carrierBody,
  describeAdminError,
  useAdminCarrierList,
  useAdvanceCarrierStage,
  useDeactivateCarrier,
  useSaveCarrier,
  type Carrier,
  type CarrierWrite,
} from "@/lib/logistics/admin/queries";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/logistics/carrier/CarrierStates";

// The carrier registry and onboarding pipeline (ADM-07):
//   GET/POST /logistics/carriers/, GET/PATCH/DELETE /logistics/carriers/{id}/,
//   POST /logistics/carriers/{id}/advance-stage/.
//
// - Search and the stage filter are the server's (`?q=`, `?stage=`).
// - Onboarding moves one step at a time (Prospect → … → Live); the server
//   refuses a skip and returns the new record.
// - DELETE is a soft deactivation.
// - There is no invitation API, so there is no "Invite" button and nothing
//   claims an invitation was sent. Creating a registry record does not create
//   or link a carrier user account.

const STAGE_TONE: Record<string, Tone> = {
  prospect: "slate",
  contacted: "amber",
  sba_signed: "purple",
  tech_setup: "teal",
  fulfilled: "green",
  live: "green",
};

const STAGE_LABEL: Record<string, string> = {
  prospect: "Prospect",
  contacted: "Contacted",
  sba_signed: "SBA Signed",
  tech_setup: "Tech Setup",
  fulfilled: "Fulfilled",
  live: "Live",
};
const label = (stage: string) =>
  STAGE_LABEL[stage] ??
  stage.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());

const REGIONS = [
  "Global",
  "Asia-Pacific",
  "Europe",
  "Americas",
  "Africa",
  "Middle East",
  "Mediterranean",
];

function useDebounced<T>(value: T, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

const isActive = (c: Carrier) => c.is_active !== false;

export default function AdminCarriers() {
  const [q, setQ] = useState("");
  const [stage, setStage] = useState<string>("all");
  const query = useDebounced(q.trim());
  const list = useAdminCarrierList({
    q: query || undefined,
    stage: stage === "all" ? undefined : stage,
  });
  const advance = useAdvanceCarrierStage();
  const [busy, setBusy] = useState<string | null>(null);
  const [editing, setEditing] = useState<Carrier | "new" | null>(null);
  const [deactivating, setDeactivating] = useState<Carrier | null>(null);

  const carriers = list.data ?? [];

  const doAdvance = (c: Carrier) => {
    setBusy(c.id);
    advance.mutate(c.id, {
      // The server decides the next stage; its record is what is announced.
      onSuccess: next =>
        toast.success(`${c.name} → ${label(next?.stage ?? "")}`),
      onError: err => toast.error(describeAdminError(err)),
      onSettled: () => setBusy(null),
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Admin / Carriers
          </div>
          <h1 className="mt-1 text-2xl font-black text-foreground">
            Carrier Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Onboarding pipeline. Each step is forward-only and recorded on the
            platform.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Search name, code, region…"
            aria-label="Search carriers"
            className="h-10 w-64 rounded-xl border border-border bg-card px-3 text-sm"
          />
          <button
            onClick={() => setEditing("new")}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-purple-gradient px-4 text-sm font-bold text-white shadow-elevated"
          >
            <Plus className="h-4 w-4" /> Add Carrier
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist">
        {(["all", ...CARRIER_STAGES] as const).map(s => (
          <button
            key={s}
            role="tab"
            aria-selected={stage === s}
            onClick={() => setStage(s)}
            className={`rounded-full border px-3 py-1.5 text-xs font-bold uppercase tracking-wide transition ${
              stage === s
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:border-primary"
            }`}
          >
            {s === "all" ? "all" : label(s)}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
        {list.isLoading ? (
          <LoadingState label="Loading carriers…" />
        ) : list.isError ? (
          <ErrorState
            describe={describeAdminError}
            error={list.error}
            onRetry={() => list.refetch()}
            retrying={list.isFetching}
          />
        ) : carriers.length === 0 ? (
          <EmptyState>
            <Building2 className="mx-auto mb-2 h-6 w-6 opacity-40" />
            No carriers match this view.
          </EmptyState>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3 text-left">Carrier</th>
                <th className="px-5 py-3 text-left">Code</th>
                <th className="px-5 py-3 text-left">Region</th>
                <th className="px-5 py-3 text-left">SCAC</th>
                <th className="px-5 py-3 text-left">API</th>
                <th className="px-5 py-3 text-left">Stage</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {carriers.map(c => {
                const active = isActive(c);
                const isLast = c.stage === "live";
                return (
                  <tr
                    key={c.id}
                    className={`border-t border-border hover:bg-surface ${
                      active ? "" : "text-muted-foreground"
                    }`}
                  >
                    <td className="px-5 py-3">
                      <div className="font-bold text-foreground">{c.name}</div>
                      {c.legal_name && (
                        <div className="text-xs text-muted-foreground">
                          {c.legal_name}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                      {c.code || "—"}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {c.region || "—"}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                      {c.scac || "—"}
                    </td>
                    <td className="px-5 py-3">
                      {c.api_connected ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-success">
                          <Wifi className="h-3.5 w-3.5" /> Connected
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <WifiOff className="h-3.5 w-3.5" /> Manual
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex flex-wrap items-center gap-1">
                        <StatusBadge tone={STAGE_TONE[c.stage] ?? "slate"}>
                          {label(c.stage)}
                        </StatusBadge>
                        {!active && (
                          <StatusBadge tone="slate">Inactive</StatusBadge>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      {active && (
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => setEditing(c)}
                            aria-label={`Edit ${c.name}`}
                            className="rounded-lg bg-primary/10 p-1.5 text-primary hover:bg-primary/20"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => setDeactivating(c)}
                            aria-label={`Deactivate ${c.name}`}
                            className="text-red rounded-lg bg-red-50 p-1.5 hover:bg-red-100"
                          >
                            <Ban className="h-3.5 w-3.5" />
                          </button>
                          <button
                            disabled={busy === c.id || isLast}
                            onClick={() => doAdvance(c)}
                            aria-label={
                              isLast ? `${c.name} is live` : `Advance ${c.name}`
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-primary/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary transition hover:bg-primary/20 disabled:opacity-40"
                          >
                            {isLast ? (
                              "Live"
                            ) : (
                              <>
                                Advance <ChevronRight className="h-3 w-3" />
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {editing && (
        <CarrierDialog
          carrier={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
      {deactivating && (
        <DeactivateCarrierDialog
          carrier={deactivating}
          onClose={() => setDeactivating(null)}
        />
      )}
    </div>
  );
}

type Form = Record<keyof CarrierWrite, string>;

const toForm = (c: Carrier | null): Form => ({
  name: c?.name ?? "",
  legal_name: c?.legal_name ?? "",
  code: c?.code ?? "",
  scac: c?.scac ?? "",
  hq: c?.hq ?? "",
  region: c?.region ?? "",
  email: c?.email ?? "",
});

function CarrierDialog({
  carrier,
  onClose,
}: {
  carrier: Carrier | null;
  onClose: () => void;
}) {
  const save = useSaveCarrier();
  const [form, setForm] = useState<Form>(() => toForm(carrier));
  const [fields, setFields] = useState<Partial<Form>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const set =
    (k: keyof Form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setFields({});
    setFormError(null);
    save.mutate(
      { id: carrier?.id, body: carrierBody(form, !!carrier) },
      {
        onSuccess: saved => {
          toast.success(
            carrier
              ? `${saved?.name ?? form.name} updated`
              : `${saved?.name ?? form.name} added at stage ${label(saved?.stage ?? "prospect")}`
          );
          onClose();
        },
        onError: err => {
          const next: Partial<Form> = {};
          const loose: string[] = [];
          if (err instanceof LogisticsApiError)
            for (const [k, v] of Object.entries(err.fields))
              if (k in form) next[k as keyof Form] = v.join(" ");
              else loose.push(v.join(" "));
          setFields(next);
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

  const regions =
    form.region && !REGIONS.includes(form.region)
      ? [...REGIONS, form.region]
      : REGIONS;

  return (
    <Dialog open onOpenChange={o => !o && !save.isPending && onClose()}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>
            {carrier ? `Edit ${carrier.name}` : "Add Carrier"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
          <Field label="Legal Name" error={fields.legal_name}>
            <input
              className={inp}
              value={form.legal_name}
              onChange={set("legal_name")}
            />
          </Field>
          <Field label="Short Name" error={fields.name}>
            <input
              className={inp}
              value={form.name}
              onChange={set("name")}
              required
            />
          </Field>
          <Field label="Carrier Code" error={fields.code}>
            <input
              className={`${inp} font-mono uppercase`}
              value={form.code}
              onChange={set("code")}
            />
          </Field>
          <Field label="SCAC Code" error={fields.scac}>
            <input
              className={`${inp} font-mono uppercase`}
              value={form.scac}
              onChange={set("scac")}
              maxLength={4}
            />
          </Field>
          <Field label="HQ" error={fields.hq}>
            <input className={inp} value={form.hq} onChange={set("hq")} />
          </Field>
          <Field label="Region" error={fields.region}>
            <select
              className={inp}
              value={form.region}
              onChange={set("region")}
            >
              <option value="">—</option>
              {regions.map(r => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Contact Email" error={fields.email}>
            <input
              type="email"
              className={inp}
              value={form.email}
              onChange={set("email")}
            />
          </Field>
          {!carrier && (
            <p className="self-end text-xs text-muted-foreground">
              New carriers start at Prospect. Adding a record does not create or
              invite a carrier user account.
            </p>
          )}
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
              disabled={save.isPending || !form.name.trim()}
              className="rounded-xl bg-purple-gradient px-5 py-2 text-sm font-bold text-white shadow-elevated disabled:opacity-60"
            >
              {save.isPending
                ? "Saving…"
                : carrier
                  ? "Save changes"
                  : "Add Carrier"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function DeactivateCarrierDialog({
  carrier,
  onClose,
}: {
  carrier: Carrier;
  onClose: () => void;
}) {
  const deactivate = useDeactivateCarrier();
  const [error, setError] = useState<string | null>(null);
  return (
    <Dialog open onOpenChange={o => !o && !deactivate.isPending && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Deactivate {carrier.name}?</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 text-sm">
          <p className="text-muted-foreground">
            The carrier record is kept with its history, but it is marked
            inactive on the platform.
          </p>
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
              disabled={deactivate.isPending}
              className="rounded-xl border border-border px-4 py-2 text-sm font-bold hover:bg-muted"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                setError(null);
                deactivate.mutate(carrier.id, {
                  onSuccess: () => {
                    toast.success(`${carrier.name} deactivated`);
                    onClose();
                  },
                  onError: err => setError(describeAdminError(err)),
                });
              }}
              disabled={deactivate.isPending}
              className="rounded-xl bg-destructive px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
            >
              {deactivate.isPending ? "Deactivating…" : "Deactivate"}
            </button>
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
