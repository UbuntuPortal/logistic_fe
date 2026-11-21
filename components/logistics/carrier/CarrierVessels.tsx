"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Pencil, Plus, Ship, Ban } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { StatusBadge } from "@/components/logistics/common/StatusBadge";
import { LogisticsApiError } from "@/lib/logistics/api/client";
import {
  describeError,
  useCarrierVessels,
  useCreateVessel,
  useDeactivateVessel,
  useUpdateVessel,
  type Vessel,
} from "@/lib/logistics/carrier/queries";
import {
  describeAdminError,
  useAdminCarriers,
  useAdminCreateVessel,
  useAdminDeactivateVessel,
  useAdminUpdateVessel,
  useAdminVessels,
} from "@/lib/logistics/admin/queries";
import {
  EMPTY_VESSEL_FORM,
  VESSEL_FIELD_OF,
  vesselCreateBody,
  vesselToForm,
  vesselUpdateBody,
  type VesselForm,
} from "@/lib/logistics/carrier/forms";
import { EmptyState, ErrorState, LoadingState } from "./CarrierStates";

// The carrier's fleet: `GET/POST /logistics/vessels/`, `PATCH` and `DELETE
// /logistics/vessels/{id}/`. The server scopes the list to the signed-in
// carrier and owns every record: a vessel appears here only after the API has
// stored it, and "Deactivate" is the server's soft delete (the row stays so
// past schedules keep their vessel).

const VESSEL_TYPES = ["Container", "RoRo", "Tanker", "Bulk"];

const fmt = (n: number | null | undefined) =>
  n === null || n === undefined ? "—" : n.toLocaleString();

/**
 * The same screen serves the carrier (its own fleet) and the admin (every
 * carrier's vessels, ADM-09). Each mode brings its own query hooks; the mode
 * never changes for a mounted screen, so hook order is stable.
 */
export type VesselMode = "carrier" | "admin";

const SOURCES = {
  carrier: {
    list: useCarrierVessels,
    create: useCreateVessel,
    update: useUpdateVessel,
    deactivate: useDeactivateVessel,
    describe: describeError,
  },
  admin: {
    list: useAdminVessels,
    create: useAdminCreateVessel,
    update: useAdminUpdateVessel,
    deactivate: useAdminDeactivateVessel,
    describe: describeAdminError,
  },
} as const;

export default function CarrierVessels({
  mode = "carrier",
}: {
  mode?: VesselMode;
}) {
  const src = SOURCES[mode];
  const admin = mode === "admin";
  const query = src.list();
  const [editing, setEditing] = useState<Vessel | "new" | null>(null);
  const [deactivating, setDeactivating] = useState<Vessel | null>(null);

  // Active vessels first; the server's order is kept within each group.
  const vessels = [...(query.data ?? [])].sort(
    (a, b) => Number(b.is_active) - Number(a.is_active)
  );

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {admin ? "Admin" : "Carrier"} / Vessels
          </div>
          <h1 className="mt-1 text-2xl font-black text-foreground">
            {admin ? "Vessels" : "My Vessels"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {admin
              ? "Every carrier's vessel records. Only active vessels can carry new schedules."
              : "Active vessels can be chosen when you submit a sailing schedule."}
          </p>
        </div>
        <button
          onClick={() => setEditing("new")}
          className="inline-flex items-center gap-1 rounded-xl bg-purple-gradient px-4 py-2 text-sm font-bold text-white shadow-elevated"
        >
          <Plus className="h-4 w-4" /> Add Vessel
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        {query.isLoading ? (
          <LoadingState
            label={admin ? "Loading vessels…" : "Loading your vessels…"}
          />
        ) : query.isError ? (
          <ErrorState
            describe={src.describe}
            error={query.error}
            onRetry={() => query.refetch()}
            retrying={query.isFetching}
          />
        ) : vessels.length === 0 ? (
          <EmptyState>
            {admin
              ? "No vessel records yet."
              : "You haven't added any vessels yet. Add one to start submitting sailing schedules."}
          </EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-surface text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 text-left">Vessel</th>
                  {admin && <th className="px-5 py-3 text-left">Carrier</th>}
                  <th className="px-5 py-3 text-left">IMO</th>
                  <th className="px-5 py-3 text-left">Type</th>
                  <th className="px-5 py-3 text-right">TEU</th>
                  <th className="px-5 py-3 text-right">GRT</th>
                  <th className="px-5 py-3 text-left">Flag</th>
                  <th className="px-5 py-3 text-left">Built</th>
                  <th className="px-5 py-3 text-left">Status</th>
                  <th className="px-5 py-3 text-right">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {vessels.map(v => (
                  <tr
                    key={v.id}
                    className={`border-t border-border hover:bg-surface ${
                      v.is_active ? "" : "text-muted-foreground"
                    }`}
                  >
                    <td className="px-5 py-3 font-bold text-foreground">
                      <Ship className="mr-1 inline h-3.5 w-3.5 text-teal" />{" "}
                      {v.name}
                    </td>
                    {admin && (
                      <td className="px-5 py-3 text-muted-foreground">
                        {v.carrier_name || v.carrier || "—"}
                      </td>
                    )}
                    <td className="px-5 py-3 font-mono text-xs">
                      {v.imo || "—"}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {v.vessel_type || "—"}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {fmt(v.teu_capacity)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {fmt(v.gross_tonnage)}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {v.flag_state || "—"}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {v.year_built ?? "—"}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge tone={v.is_active ? "green" : "slate"}>
                        {v.is_active ? "Active" : "Inactive"}
                      </StatusBadge>
                    </td>
                    <td className="px-5 py-3">
                      {v.is_active && (
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => setEditing(v)}
                            aria-label={`Edit ${v.name}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-bold hover:bg-muted"
                          >
                            <Pencil className="h-3 w-3" /> Edit
                          </button>
                          <button
                            onClick={() => setDeactivating(v)}
                            aria-label={`Deactivate ${v.name}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-destructive/30 px-2.5 py-1 text-xs font-bold text-destructive hover:bg-destructive/10"
                          >
                            <Ban className="h-3 w-3" /> Deactivate
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && (
        <VesselDialog
          mode={mode}
          vessel={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
      {deactivating && (
        <DeactivateDialog
          mode={mode}
          vessel={deactivating}
          onClose={() => setDeactivating(null)}
        />
      )}
    </div>
  );
}

type FieldErrors = Partial<Record<keyof VesselForm, string>>;

/** Split a server error into per-field messages and a form-level message. */
function splitErrors(err: unknown, describe: (e: unknown) => string) {
  const fields: FieldErrors = {};
  const unplaced: string[] = [];
  if (err instanceof LogisticsApiError) {
    for (const [key, msgs] of Object.entries(err.fields)) {
      const field = VESSEL_FIELD_OF[key];
      if (field) fields[field] = msgs.join(" ");
      else unplaced.push(msgs.join(" "));
    }
  }
  const form = unplaced.length
    ? unplaced.join(" ")
    : Object.keys(fields).length
      ? null
      : describe(err);
  return { fields, form };
}

function VesselDialog({
  mode,
  vessel,
  onClose,
}: {
  mode: VesselMode;
  vessel: Vessel | null;
  onClose: () => void;
}) {
  const src = SOURCES[mode];
  const create = src.create();
  const update = src.update();
  // Admin only: whose vessel a new record is (by registry id). A carrier's
  // own vessels are scoped by the server from its token.
  const [carrier, setCarrier] = useState("");
  const needsCarrier = mode === "admin" && !vessel;
  const [form, setForm] = useState<VesselForm>(() =>
    vessel ? vesselToForm(vessel) : EMPTY_VESSEL_FORM
  );
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const saving = create.isPending || update.isPending;

  const patch = vessel ? vesselUpdateBody(form, vessel) : null;
  const unchanged = patch !== null && Object.keys(patch).length === 0;

  const set =
    (key: keyof VesselForm) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm(f => ({ ...f, [key]: e.target.value }));

  const onError = (err: unknown) => {
    const { fields, form } = splitErrors(err, src.describe);
    setFieldErrors(fields);
    setFormError(form);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    setFormError(null);
    if (vessel && patch) {
      update.mutate(
        { id: vessel.id, body: patch },
        {
          onSuccess: saved => {
            toast.success(`Vessel ${saved?.name ?? vessel.name} updated`);
            onClose();
          },
          onError,
        }
      );
    } else {
      const body = needsCarrier
        ? { ...vesselCreateBody(form), carrier }
        : vesselCreateBody(form);
      create.mutate(body, {
        onSuccess: saved => {
          toast.success(`Vessel ${saved?.name ?? form.name} added`);
          onClose();
        },
        onError,
      });
    }
  };

  // Keep a type the server sent even if it is not one of the usual four.
  const types =
    form.type && !VESSEL_TYPES.includes(form.type)
      ? [...VESSEL_TYPES, form.type]
      : VESSEL_TYPES;

  return (
    <Dialog open onOpenChange={o => !o && !saving && onClose()}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>
            {vessel ? `Edit ${vessel.name}` : "Add Vessel"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
          {needsCarrier && (
            <div className="sm:col-span-2">
              <AdminCarrierPicker value={carrier} onChange={setCarrier} />
            </div>
          )}
          <Field label="Vessel Name" error={fieldErrors.name}>
            <input
              className={inp}
              value={form.name}
              onChange={set("name")}
              required
            />
          </Field>
          <Field label="IMO Number" error={fieldErrors.imo}>
            <input
              className={inp}
              value={form.imo}
              onChange={set("imo")}
              inputMode="numeric"
              placeholder="7 digits"
            />
          </Field>
          <Field label="Type" error={fieldErrors.type}>
            <select className={inp} value={form.type} onChange={set("type")}>
              <option value="">—</option>
              {types.map(t => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </Field>
          <Field label="TEU Capacity" error={fieldErrors.teu}>
            <input
              type="number"
              min={0}
              className={inp}
              value={form.teu}
              onChange={set("teu")}
            />
          </Field>
          <Field label="Flag State" error={fieldErrors.flag}>
            <input className={inp} value={form.flag} onChange={set("flag")} />
          </Field>
          <Field label="Built Year" error={fieldErrors.built}>
            <input
              type="number"
              className={inp}
              value={form.built}
              onChange={set("built")}
            />
          </Field>
          <Field label="GRT" error={fieldErrors.grt}>
            <input
              type="number"
              min={0}
              className={inp}
              value={form.grt}
              onChange={set("grt")}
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
              disabled={
                saving ||
                !form.name.trim() ||
                unchanged ||
                (needsCarrier && !carrier)
              }
              className="rounded-xl bg-purple-gradient px-5 py-2 text-sm font-bold text-white shadow-elevated disabled:opacity-60"
            >
              {saving ? "Saving…" : vessel ? "Save changes" : "Add Vessel"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function DeactivateDialog({
  mode,
  vessel,
  onClose,
}: {
  mode: VesselMode;
  vessel: Vessel;
  onClose: () => void;
}) {
  const src = SOURCES[mode];
  const deactivate = src.deactivate();
  const [error, setError] = useState<string | null>(null);

  const confirm = () => {
    setError(null);
    deactivate.mutate(vessel.id, {
      onSuccess: () => {
        toast.success(`${vessel.name} deactivated`);
        onClose();
      },
      onError: err => setError(src.describe(err)),
    });
  };

  return (
    <Dialog open onOpenChange={o => !o && !deactivate.isPending && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Deactivate {vessel.name}?</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 text-sm">
          <p className="text-muted-foreground">
            It can no longer be chosen for new schedules. Schedules already
            submitted with this vessel keep it.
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
              onClick={confirm}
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

/** The registry's carriers, chosen by id (admin vessel creation). */
function AdminCarrierPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (id: string) => void;
}) {
  const carriers = useAdminCarriers();
  return (
    <Field label="Carrier">
      <select
        className={inp}
        value={value}
        onChange={e => onChange(e.target.value)}
        disabled={carriers.isLoading}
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
      {carriers.isError && (
        <span role="alert" className="mt-1 block text-xs text-destructive">
          {describeAdminError(carriers.error)}
        </span>
      )}
    </Field>
  );
}
