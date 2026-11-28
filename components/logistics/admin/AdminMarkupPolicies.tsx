"use client";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Percent } from "lucide-react";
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
import { useStore, type MarkupPolicy } from "@/lib/logistics/store";
import { markupPolicyFromDto } from "@/lib/logistics/adapters";
import {
  createMarkupPolicy,
  updateMarkupPolicy,
  deleteMarkupPolicy,
  type MarkupPolicyCreate,
  LogisticsApiError,
} from "@/lib/logistics/services";

// The markup rule engine — `CRUD /logistics/markup-policies/`. The platform owns
// the actual maths (and caps a suggestion at 25%); this screen only maintains
// the rules. A blank scope field matches anything, and the most specific rule
// wins, so a row with everything blank is a catch-all.
//
// `commodity` is deliberately not offered: the current backend's `Rate` has no
// commodity field, so a rule carrying one can never fire (see the plan, §1.3).

type Draft = {
  id?: string;
  carrier: string;
  pol_code: string;
  pod_code: string;
  pct: string;
  priority: string;
  active: boolean;
};

const EMPTY: Draft = {
  carrier: "",
  pol_code: "",
  pod_code: "",
  pct: "10",
  priority: "0",
  active: true,
};

export default function AdminMarkupPolicies() {
  const { markupPolicies, setMarkupPolicies, reference } = useStore();
  const [editing, setEditing] = useState<Draft | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const sorted = useMemo(
    () =>
      [...markupPolicies].sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0)),
    [markupPolicies]
  );

  const save = async (draft: Draft) => {
    const payload: MarkupPolicyCreate = {
      pct: draft.pct,
      active: draft.active,
      priority: Number(draft.priority) || 0,
      ...(draft.carrier ? { carrier: draft.carrier } : {}),
      ...(draft.pol_code ? { pol_code: draft.pol_code } : {}),
      ...(draft.pod_code ? { pod_code: draft.pod_code } : {}),
    };
    try {
      if (draft.id) {
        const dto = await updateMarkupPolicy(draft.id, payload);
        const updated = markupPolicyFromDto(dto);
        setMarkupPolicies(prev =>
          prev.map(p => (p.id === updated.id ? { ...updated, live: true } : p))
        );
        toast.success("Policy updated");
      } else {
        const dto = await createMarkupPolicy(payload);
        const created = markupPolicyFromDto(dto);
        setMarkupPolicies(prev => [...prev, { ...created, live: true }]);
        toast.success("Policy created");
      }
      setEditing(null);
    } catch (err) {
      toast.error(
        err instanceof LogisticsApiError
          ? err.message
          : "Could not save the policy"
      );
    }
  };

  const remove = async (policy: MarkupPolicy) => {
    setBusy(policy.id);
    try {
      await deleteMarkupPolicy(policy.id);
      setMarkupPolicies(prev => prev.filter(p => p.id !== policy.id));
      toast.success("Policy deleted");
    } catch (err) {
      toast.error(
        err instanceof LogisticsApiError
          ? err.message
          : "Could not delete the policy"
      );
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Admin / Markup Policies
          </div>
          <h1 className="mt-1 text-2xl font-black text-foreground">
            Markup Rules
          </h1>
          <p className="text-sm text-muted-foreground">
            Suggested margins by lane. The platform caps a suggestion at 25% and
            the most specific rule wins.
          </p>
        </div>
        <button
          onClick={() => setEditing({ ...EMPTY })}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-purple-gradient px-4 text-sm font-bold text-white shadow-elevated"
        >
          <Plus className="h-4 w-4" /> New rule
        </button>
      </div>

      <LiveDataBanner domain="policies" />

      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
        <table className="w-full text-sm">
          <thead className="bg-surface text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-5 py-3 text-left">Scope</th>
              <th className="px-5 py-3 text-left">Lane</th>
              <th className="px-5 py-3 text-right">Markup</th>
              <th className="px-5 py-3 text-right">Priority</th>
              <th className="px-5 py-3 text-left">Status</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map(p => (
              <tr
                key={p.id}
                className="border-t border-border hover:bg-surface"
              >
                <td className="px-5 py-3 font-bold text-foreground">
                  {p.carrierName ?? p.carrier ?? "Any carrier"}
                </td>
                <td className="px-5 py-3 text-muted-foreground">
                  {p.polCode || p.podCode
                    ? `${p.polCode ?? "any"} → ${p.podCode ?? "any"}`
                    : "Any lane"}
                </td>
                <td className="px-5 py-3 text-right font-bold text-primary">
                  {p.pct}%
                </td>
                <td className="px-5 py-3 text-right text-muted-foreground">
                  {p.priority ?? 0}
                </td>
                <td className="px-5 py-3">
                  <StatusBadge tone={(p.active ? "green" : "slate") as Tone}>
                    {p.active ? "active" : "inactive"}
                  </StatusBadge>
                </td>
                <td className="px-5 py-3 text-right">
                  <div className="flex justify-end gap-1.5">
                    <button
                      onClick={() =>
                        setEditing({
                          id: p.id,
                          carrier: p.carrier ?? "",
                          pol_code: p.polCode ?? "",
                          pod_code: p.podCode ?? "",
                          pct: String(p.pct),
                          priority: String(p.priority ?? 0),
                          active: p.active ?? true,
                        })
                      }
                      className="rounded-lg bg-primary/10 p-1.5 text-primary transition hover:bg-primary/20"
                      aria-label="Edit"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      disabled={busy === p.id}
                      onClick={() => remove(p)}
                      className="text-red rounded-lg bg-red-50 p-1.5 transition hover:bg-red-100 disabled:opacity-50"
                      aria-label="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {sorted.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-5 py-12 text-center text-sm text-muted-foreground"
                >
                  <Percent className="mx-auto mb-2 h-6 w-6 opacity-40" />
                  No markup rules yet. Add a catch-all or a lane-specific rule.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        // Keyed by identity so opening a different rule mounts a fresh form
        // instead of carrying the previous rule's values across.
        <PolicyDialog
          key={editing.id ?? "new"}
          draft={editing}
          ports={reference.ports.map(p => ({ code: p.code, name: p.name }))}
          onClose={() => setEditing(null)}
          onSave={save}
        />
      )}
    </div>
  );
}

function PolicyDialog({
  draft,
  ports,
  onClose,
  onSave,
}: {
  draft: Draft;
  ports: { code: string; name: string }[];
  onClose: () => void;
  onSave: (draft: Draft) => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const [local, setLocal] = useState<Draft>(draft);

  const submit = async () => {
    setSaving(true);
    try {
      await onSave(local);
    } finally {
      setSaving(false);
    }
  };

  const input =
    "h-10 w-full rounded-xl border border-border bg-card px-3 text-sm";

  return (
    <Dialog open onOpenChange={o => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {draft?.id ? "Edit markup rule" : "New markup rule"}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-3 text-sm">
          <p className="rounded-lg bg-surface px-3 py-2 text-xs text-muted-foreground">
            Blank fields match anything. The most specific rule wins; leave the
            lane empty for a catch-all.
          </p>
          <Field label="Carrier">
            <input
              value={local.carrier}
              onChange={e => setLocal({ ...local, carrier: e.target.value })}
              placeholder="Any carrier"
              className={input}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="POL">
              <select
                value={local.pol_code}
                onChange={e => setLocal({ ...local, pol_code: e.target.value })}
                className={input}
              >
                <option value="">Any port</option>
                {ports.map(p => (
                  <option key={p.code} value={p.code}>
                    {p.code} — {p.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="POD">
              <select
                value={local.pod_code}
                onChange={e => setLocal({ ...local, pod_code: e.target.value })}
                className={input}
              >
                <option value="">Any port</option>
                {ports.map(p => (
                  <option key={p.code} value={p.code}>
                    {p.code} — {p.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Markup %">
              <input
                value={local.pct}
                onChange={e => setLocal({ ...local, pct: e.target.value })}
                inputMode="decimal"
                className={input}
              />
            </Field>
            <Field label="Priority">
              <input
                value={local.priority}
                onChange={e => setLocal({ ...local, priority: e.target.value })}
                inputMode="numeric"
                className={input}
              />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={local.active}
              onChange={e => setLocal({ ...local, active: e.target.checked })}
              className="h-4 w-4 rounded border-border"
            />
            Active
          </label>
          <button
            onClick={submit}
            disabled={saving || !local.pct}
            className="w-full rounded-xl bg-purple-gradient py-3 text-sm font-bold text-white shadow-elevated disabled:opacity-60"
          >
            {saving ? "Saving…" : draft?.id ? "Save changes" : "Create rule"}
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
