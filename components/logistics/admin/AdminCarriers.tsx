"use client";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Building2, ChevronRight, Wifi, WifiOff } from "lucide-react";
import {
  StatusBadge,
  type Tone,
} from "@/components/logistics/common/StatusBadge";
import { LiveDataBanner } from "@/components/logistics/common/LiveDataBanner";
import { useStore, type AdminCarrier } from "@/lib/logistics/store";
import { carrierFromDto } from "@/lib/logistics/adapters";
import {
  advanceCarrierStage,
  LogisticsApiError,
} from "@/lib/logistics/services";

// The carrier onboarding pipeline. `GET /logistics/carriers/` is scoped
// server-side: an admin sees every carrier, a carrier sees only its own record.
// The only write here is `advance-stage`, which the platform treats as
// forward-only — it refuses a skip, so the UI offers just one step.

const STAGES = [
  "prospect",
  "contacted",
  "sba_signed",
  "tech_setup",
  "fulfilled",
  "live",
] as const;

const STAGE_TONE: Record<string, Tone> = {
  prospect: "slate",
  contacted: "amber",
  sba_signed: "purple",
  tech_setup: "teal",
  fulfilled: "green",
  live: "green",
};

const label = (stage: string) =>
  stage.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());

export default function AdminCarriers() {
  const { adminCarriers, setAdminCarriers } = useStore();
  const [q, setQ] = useState("");
  const [stage, setStage] = useState<string>("all");
  const [busy, setBusy] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      adminCarriers
        .filter(c => (stage === "all" ? true : c.stage === stage))
        .filter(c =>
          !q
            ? true
            : [c.name, c.code, c.legalName, c.region, c.scac]
                .join(" ")
                .toLowerCase()
                .includes(q.toLowerCase())
        ),
    [adminCarriers, q, stage]
  );

  const advance = async (carrier: AdminCarrier) => {
    setBusy(carrier.id);
    try {
      // The platform decides the next stage and returns the updated record, so
      // the response — not a locally guessed stage — is written back.
      const updated = await advanceCarrierStage(carrier.id);
      const next = carrierFromDto(updated);
      setAdminCarriers(prev =>
        prev.map(c => (c.id === next.id ? { ...next, live: true } : c))
      );
      toast.success(`${carrier.name} → ${label(next.stage)}`);
    } catch (err) {
      toast.error(
        err instanceof LogisticsApiError
          ? err.message
          : "Could not advance the carrier"
      );
    } finally {
      setBusy(null);
    }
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
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search name, code, region…"
          className="h-10 w-64 rounded-xl border border-border bg-card px-3 text-sm"
        />
      </div>

      <LiveDataBanner domain="carriers" />

      <div className="flex flex-wrap gap-2">
        {(["all", ...STAGES] as const).map(s => {
          const count =
            s === "all"
              ? adminCarriers.length
              : adminCarriers.filter(c => c.stage === s).length;
          return (
            <button
              key={s}
              onClick={() => setStage(s)}
              className={`rounded-full border px-3 py-1.5 text-xs font-bold uppercase tracking-wide transition ${
                stage === s
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary"
              }`}
            >
              {s === "all" ? "all" : label(s)}{" "}
              <span className="opacity-70">({count})</span>
            </button>
          );
        })}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
        <table className="w-full text-sm">
          <thead className="bg-surface text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-5 py-3 text-left">Carrier</th>
              <th className="px-5 py-3 text-left">Code</th>
              <th className="px-5 py-3 text-left">Region</th>
              <th className="px-5 py-3 text-left">SCAC</th>
              <th className="px-5 py-3 text-left">API</th>
              <th className="px-5 py-3 text-left">Stage</th>
              <th className="px-5 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-5 py-12 text-center text-sm text-muted-foreground"
                >
                  <Building2 className="mx-auto mb-2 h-6 w-6 opacity-40" />
                  No carriers match this view.
                </td>
              </tr>
            )}
            {filtered.map(c => {
              const isLast = c.stage === STAGES[STAGES.length - 1];
              return (
                <tr
                  key={c.id}
                  className="border-t border-border hover:bg-surface"
                >
                  <td className="px-5 py-3">
                    <div className="font-bold text-foreground">{c.name}</div>
                    {c.legalName && (
                      <div className="text-xs text-muted-foreground">
                        {c.legalName}
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                    {c.code}
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">
                    {c.region ?? "—"}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                    {c.scac ?? "—"}
                  </td>
                  <td className="px-5 py-3">
                    {c.apiConnected ? (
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
                    <StatusBadge tone={STAGE_TONE[c.stage] ?? "slate"}>
                      {label(c.stage)}
                    </StatusBadge>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      disabled={busy === c.id || isLast}
                      onClick={() => advance(c)}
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
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
