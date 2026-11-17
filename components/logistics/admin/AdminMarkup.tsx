"use client";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Wand2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { StatusBadge } from "@/components/logistics/common/StatusBadge";
import { LiveDataBanner } from "@/components/logistics/common/LiveDataBanner";
import { useStore, type Rate } from "@/lib/logistics/store";
import { usd } from "@/lib/logistics/format";
import {
  applyRateMarkup,
  applySuggestedMarkup,
  LogisticsApiError,
} from "@/lib/logistics/services";

/**
 * The platform applies markup to a *rate*, not to a booking: an approved rate
 * is marked up and then published, and bookings inherit the gross price from
 * the rate they were created against. This screen is therefore the queue of
 * approved rates that still need a markup decision.
 */
export default function AdminMarkup({ onRefresh }: { onRefresh?: () => void }) {
  const { rates, updateRate } = useStore();

  const pending = useMemo(
    () => rates.filter(r => r.status === "approved" && !r.markupApplied),
    [rates]
  );
  const released = useMemo(() => rates.filter(r => r.markupApplied), [rates]);

  const [active, setActive] = useState<string | null>(null);
  const rate = rates.find(r => r.id === active);
  const [pct, setPct] = useState(5);
  const [saving, setSaving] = useState(false);
  const [bulking, setBulking] = useState(false);

  const net = rate?.netRate ?? rate?.baseRate ?? 0;
  const earn = Math.round((net * pct) / 100);
  const clientTotal = net + earn;

  const open = (id: string) => {
    setActive(id);
    setPct(5);
  };

  // Let the platform's rule engine decide the percentage for the whole queue,
  // then re-pull the rates so every row reflects the server's numbers.
  const applyAll = async () => {
    setBulking(true);
    try {
      const result = await applySuggestedMarkup();
      toast.success(
        `Applied the suggested markup to ${result.updated} rate${
          result.updated === 1 ? "" : "s"
        }`
      );
      onRefresh?.();
    } catch (err) {
      toast.error(
        err instanceof LogisticsApiError
          ? err.message
          : "Could not apply the suggested markup"
      );
    } finally {
      setBulking(false);
    }
  };

  const release = async () => {
    if (!rate) return;
    setSaving(true);
    try {
      // The platform owns the markup maths, so its response is the source of
      // truth and the store is updated from it.
      const updated = rate.live
        ? await applyRateMarkup(rate.id, pct.toFixed(2))
        : null;

      const markupPct = updated ? Number(updated.markup_pct ?? pct) : pct;
      const markupAmount = updated
        ? Number(updated.markup_amount ?? earn)
        : earn;

      updateRate(rate.id, { markupApplied: true, markupAmount, markupPct });
      toast.success(
        `Markup applied — ${rate.id} now sells at ${usd(clientTotalFor(net, markupAmount))}`
      );
      setActive(null);
    } catch (err) {
      toast.error(
        err instanceof LogisticsApiError
          ? err.message
          : "Could not apply the markup"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Admin / Markup
          </div>
          <h1 className="mt-1 text-2xl font-black text-foreground">
            Markup Engine
          </h1>
          <p className="text-sm text-muted-foreground">
            Apply markup to approved rates before they are published to
            customers.
          </p>
        </div>
        {pending.length > 0 && (
          <button
            onClick={applyAll}
            disabled={bulking}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-purple-gradient px-4 text-sm font-bold text-white shadow-elevated disabled:opacity-60"
          >
            <Wand2 className="h-4 w-4" />
            {bulking
              ? "Applying…"
              : `Apply suggested to all (${pending.length})`}
          </button>
        )}
      </div>

      <LiveDataBanner domain="rates" />

      <Section
        title="Awaiting markup"
        empty="No approved rates are waiting on a decision"
      >
        {pending.map(r => (
          <Row
            key={r.id}
            rate={r}
            onClick={() => open(r.id)}
            cta="Apply markup"
            tone="amber"
          />
        ))}
      </Section>

      <Section title="Rates with markup" empty="No markups applied yet">
        {released.map(r => (
          <Row key={r.id} rate={r} cta="Released" tone="green" />
        ))}
      </Section>

      <Dialog open={Boolean(active)} onOpenChange={o => !o && setActive(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Apply markup</DialogTitle>
          </DialogHeader>
          {rate && (
            <div className="space-y-4 text-sm">
              <div className="rounded-xl border border-border bg-surface p-4">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">
                  {rate.carrierName} · {rate.pol} → {rate.pod}
                </div>
                <div className="mt-1 font-bold text-foreground">
                  {rate.mode === "Sea" ? rate.containerType : "Air"} ·{" "}
                  {rate.transitDays}d transit
                </div>
                <div className="mt-2 text-xs text-muted-foreground">
                  Net rate {usd(net)} · valid until {rate.validUntil}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <span>Markup %</span>
                  <span className="text-foreground">{pct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={40}
                  value={pct}
                  onChange={e => setPct(Number(e.target.value))}
                  className="mt-2 w-full accent-[#6B21A8]"
                />
                <p className="mt-1 text-[10px] text-muted-foreground">
                  Leave at the suggested value to let the platform&apos;s engine
                  decide.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <Stat
                  label="Client sees"
                  value={usd(clientTotal)}
                  tone="primary"
                />
                <Stat label="Ubuntu earns" value={usd(earn)} tone="success" />
                <Stat label="Carrier receives" value={usd(net)} tone="teal" />
              </div>

              <button
                onClick={release}
                disabled={saving}
                className="w-full rounded-xl bg-purple-gradient py-3 text-sm font-bold text-white shadow-elevated disabled:opacity-60"
              >
                {saving ? "Applying…" : "Apply Markup"}
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

const clientTotalFor = (net: number, markup: number) => net + markup;

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "primary" | "success" | "teal";
}) {
  const c = {
    primary: "bg-primary/10 text-primary",
    success: "bg-success/10 text-success",
    teal: "bg-teal/10 text-teal",
  }[tone];
  return (
    <div className={`rounded-xl ${c} px-3 py-3`}>
      <div className="text-[10px] font-semibold uppercase tracking-wider opacity-80">
        {label}
      </div>
      <div className="mt-0.5 text-base font-black">{value}</div>
    </div>
  );
}

function Section({
  title,
  children,
  empty,
}: {
  title: string;
  children: React.ReactNode;
  empty: string;
}) {
  const arr = Array.isArray(children) ? children : [children];
  return (
    <div>
      <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
        {title}
      </div>
      <div className="space-y-2">
        {arr.length ? (
          children
        ) : (
          <div className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
            {empty}
          </div>
        )}
      </div>
    </div>
  );
}

function Row({
  rate,
  onClick,
  cta,
  tone,
}: {
  rate: Rate;
  onClick?: () => void;
  cta: string;
  tone: "amber" | "green";
}) {
  const net = rate.netRate ?? rate.baseRate;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-card">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <div className="font-mono text-xs font-bold text-primary">
            {rate.id}
          </div>
          <StatusBadge tone={tone}>
            {rate.effectiveStatus ?? rate.status}
          </StatusBadge>
        </div>
        <div className="mt-1 font-bold text-foreground">
          {rate.carrierName} · {rate.pol} → {rate.pod}
        </div>
        <div className="text-xs text-muted-foreground">
          {rate.containerType} · net {usd(net)}
          {rate.markupPct ? ` · markup ${rate.markupPct}%` : ""}
          {rate.sellRate ? ` · sell ${usd(rate.sellRate)}` : ""}
        </div>
      </div>
      {onClick ? (
        <button
          onClick={onClick}
          className="rounded-xl bg-purple-gradient px-4 py-2 text-xs font-bold text-white shadow-elevated"
        >
          {cta}
        </button>
      ) : (
        <div className="rounded-full bg-success/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-success">
          {cta}
        </div>
      )}
    </div>
  );
}
