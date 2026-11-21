"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Wand2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { StatusBadge } from "@/components/logistics/common/StatusBadge";
import { usd } from "@/lib/logistics/format";
import {
  describeAdminError,
  MARKUP_CAP_PCT,
  rateActions,
  useAdminRate,
  useAdminRates,
  useApplyMarkup,
  useApplySuggestedMarkup,
  usePublishRate,
  type RateDto,
} from "@/lib/logistics/admin/queries";
import { money } from "./AdminOverview";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/logistics/carrier/CarrierStates";

/**
 * Markup → publish (ADM-05). The platform marks up a *rate*: an approved rate
 * is marked up, then published; bookings inherit the price of the rate they
 * were made against.
 *
 * - The queue is the server's approved rates without markup.
 * - "Apply" sends the chosen percentage (capped at 25% — the server enforces
 *   the same cap); "Use platform suggestion" sends `{}` so the server applies
 *   its saved suggestion. The bulk button sends the queued rate ids.
 * - The figures in the dialog are a preview until the server answers; after
 *   that, only the server's markup and sell price are shown.
 * - Publishing is a separate, explicit step. Nothing is live until the
 *   publish call succeeds.
 */
export default function AdminMarkup() {
  const approved = useAdminRates({ status: "approved" });
  const bulk = useApplySuggestedMarkup();
  const [active, setActive] = useState<string | null>(null);

  const rows = approved.data ?? [];
  const pending = rows.filter(r => !r.markup_applied && !r.published);
  const released = rows.filter(r => r.markup_applied);

  const applyAll = () =>
    bulk.mutate(
      pending.map(r => r.id),
      {
        onSuccess: res =>
          toast.success(
            `Applied the suggested markup to ${res?.updated ?? 0} rate${
              res?.updated === 1 ? "" : "s"
            }`
          ),
        onError: err => toast.error(describeAdminError(err)),
      }
    );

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
            Apply markup to approved rates, then publish them to customers.
          </p>
        </div>
        {pending.length > 0 && (
          <button
            onClick={applyAll}
            disabled={bulk.isPending}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-purple-gradient px-4 text-sm font-bold text-white shadow-elevated disabled:opacity-60"
          >
            <Wand2 className="h-4 w-4" />
            {bulk.isPending
              ? "Applying…"
              : `Apply suggested to all (${pending.length})`}
          </button>
        )}
      </div>

      {approved.isLoading ? (
        <LoadingState label="Loading approved rates…" />
      ) : approved.isError ? (
        <div className="rounded-2xl border border-border bg-card shadow-card">
          <ErrorState
            describe={describeAdminError}
            error={approved.error}
            onRetry={() => approved.refetch()}
            retrying={approved.isFetching}
          />
        </div>
      ) : (
        <>
          <Section title="Awaiting markup">
            {pending.length === 0 ? (
              <EmptyState>
                No approved rates are waiting on a decision.
              </EmptyState>
            ) : (
              pending.map(r => (
                <Row
                  key={r.id}
                  rate={r}
                  onClick={() => setActive(r.id)}
                  cta="Apply markup"
                  tone="amber"
                />
              ))
            )}
          </Section>

          <Section title="Rates with markup">
            {released.length === 0 ? (
              <EmptyState>No markups applied yet.</EmptyState>
            ) : (
              released.map(r => (
                <Row
                  key={r.id}
                  rate={r}
                  onClick={
                    rateActions(r).publish ? () => setActive(r.id) : undefined
                  }
                  cta={r.published ? "Live" : "Publish"}
                  tone={r.published ? "green" : "amber"}
                />
              ))
            )}
          </Section>
        </>
      )}

      {active && <MarkupDialog id={active} onClose={() => setActive(null)} />}
    </div>
  );
}

function MarkupDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const detail = useAdminRate(id);
  const markup = useApplyMarkup();
  const publish = usePublishRate();
  const [pct, setPct] = useState(10);
  const [error, setError] = useState<string | null>(null);
  // The server's answer to the markup call, shown in place of the preview.
  const [applied, setApplied] = useState<RateDto | null>(null);

  const rate = applied ?? detail.data ?? null;
  const net = Number(rate?.base_rate);
  const previewEarn = Number.isFinite(net) ? (net * pct) / 100 : NaN;
  const busy = markup.isPending || publish.isPending;
  const marked = !!rate?.markup_applied;

  const doMarkup = (value?: number) => {
    setError(null);
    markup.mutate(
      { id, pct: value },
      {
        onSuccess: r => {
          setApplied(r);
          toast.success(`Markup applied to ${id}`);
        },
        onError: err => setError(describeAdminError(err)),
      }
    );
  };

  const doPublish = () => {
    setError(null);
    publish.mutate(id, {
      onSuccess: () => {
        toast.success(`${id} is live for customers`);
        onClose();
      },
      onError: err => setError(describeAdminError(err)),
    });
  };

  return (
    <Dialog open onOpenChange={o => !o && !busy && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {marked ? `Publish ${id}` : `Apply markup · ${id}`}
          </DialogTitle>
        </DialogHeader>
        {detail.isLoading ? (
          <LoadingState />
        ) : detail.isError && !applied ? (
          <ErrorState
            describe={describeAdminError}
            error={detail.error}
            onRetry={() => detail.refetch()}
          />
        ) : rate ? (
          <div className="space-y-4 text-sm">
            <div className="rounded-xl border border-border bg-surface p-4">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">
                {rate.carrier_name} · {rate.pol} → {rate.pod}
              </div>
              <div className="mt-1 font-bold text-foreground">
                {rate.mode === "Air" ? "Air" : rate.container_type} ·{" "}
                {rate.transit_days}d transit
              </div>
              <div className="mt-2 text-xs text-muted-foreground">
                Carrier net {money(rate.base_rate)} · valid {rate.valid_from} →{" "}
                {rate.valid_until}
              </div>
            </div>

            {marked ? (
              <div className="grid grid-cols-3 gap-2 text-center">
                <Stat
                  label="Markup"
                  value={`${Number(rate.markup_pct)}%`}
                  tone="primary"
                />
                <Stat
                  label="Ubuntu earns"
                  value={money(rate.markup_amount)}
                  tone="success"
                />
                <Stat
                  label="Client sees"
                  value={money(rate.sell_rate)}
                  tone="teal"
                />
              </div>
            ) : (
              <>
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <label htmlFor="markup-pct">Markup %</label>
                    <span className="text-foreground">{pct}%</span>
                  </div>
                  <input
                    id="markup-pct"
                    type="range"
                    min={0}
                    max={MARKUP_CAP_PCT}
                    step={0.5}
                    value={pct}
                    onChange={e => setPct(Number(e.target.value))}
                    className="mt-2 w-full accent-[#6B21A8]"
                  />
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    The platform caps markup at {MARKUP_CAP_PCT}%.
                  </p>
                </div>
                <div>
                  <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Preview — the server sets the final figures
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <Stat
                      label="Client sees"
                      value={
                        Number.isFinite(previewEarn)
                          ? usd(net + previewEarn)
                          : "—"
                      }
                      tone="primary"
                    />
                    <Stat
                      label="Ubuntu earns"
                      value={
                        Number.isFinite(previewEarn) ? usd(previewEarn) : "—"
                      }
                      tone="success"
                    />
                    <Stat
                      label="Carrier receives"
                      value={money(rate.base_rate)}
                      tone="teal"
                    />
                  </div>
                </div>
              </>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive"
              >
                {error}
              </p>
            )}

            {marked ? (
              rate.published ? (
                <StatusBadge tone="teal">Live for customers</StatusBadge>
              ) : (
                <button
                  onClick={doPublish}
                  disabled={busy}
                  className="w-full rounded-xl bg-purple-gradient py-3 text-sm font-bold text-white shadow-elevated disabled:opacity-60"
                >
                  {publish.isPending ? "Publishing…" : "Publish to customers"}
                </button>
              )
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => doMarkup(undefined)}
                  disabled={busy}
                  className="rounded-xl border border-border bg-card py-3 text-sm font-bold hover:bg-muted disabled:opacity-60"
                >
                  Use platform suggestion
                </button>
                <button
                  onClick={() => doMarkup(pct)}
                  disabled={busy}
                  className="rounded-xl bg-purple-gradient py-3 text-sm font-bold text-white shadow-elevated disabled:opacity-60"
                >
                  {markup.isPending ? "Applying…" : `Apply ${pct}%`}
                </button>
              </div>
            )}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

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
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
        {title}
      </div>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function Row({
  rate,
  onClick,
  cta,
  tone,
}: {
  rate: RateDto;
  onClick?: () => void;
  cta: string;
  tone: "amber" | "green";
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-card">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <div className="font-mono text-xs font-bold text-primary">
            {rate.id}
          </div>
          <StatusBadge tone={tone}>
            {rate.published ? "live" : (rate.effective_status ?? rate.status)}
          </StatusBadge>
        </div>
        <div className="mt-1 font-bold text-foreground">
          {rate.carrier_name} · {rate.pol} → {rate.pod}
        </div>
        <div className="text-xs text-muted-foreground">
          {rate.container_type} · net {money(rate.base_rate)}
          {rate.markup_applied && rate.markup_pct
            ? ` · markup ${Number(rate.markup_pct)}%`
            : ""}
          {rate.markup_applied && rate.sell_rate
            ? ` · sell ${money(rate.sell_rate)}`
            : ""}
        </div>
      </div>
      {onClick ? (
        <button
          onClick={onClick}
          aria-label={`${cta} ${rate.id}`}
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
