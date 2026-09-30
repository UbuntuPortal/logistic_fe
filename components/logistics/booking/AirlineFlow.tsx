"use client";
import { useState } from "react";
import { toast } from "sonner";
import {
  Plane,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
  Info,
  ThermometerSnowflake,
} from "lucide-react";
import { ProgressSteps } from "@/components/logistics/common/ProgressSteps";
import { StatusBadge } from "@/components/logistics/common/StatusBadge";
import { airlines, airports, fmt } from "@/lib/logistics/mock-data";
import { cn } from "@/lib/utils";

const STEPS = ["Type", "Cargo", "Airline", "Confirm"];

const inputCls =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

export function AirlineFlow({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(0);
  const [type, setType] = useState<string>("Commercial Cargo");
  const [cargo, setCargo] = useState({
    origin: "Lagos (LOS)",
    dest: "Nairobi (NBO)",
    date: "2026-07-02",
    commodity: "Pharmaceuticals",
    weight: 850,
    pieces: 12,
    dims: "120 × 80 × 90",
    shipper: "MedSource Africa",
    consignee: "Nairobi Health Distributors",
    temp: true,
  });
  const [airline, setAirline] = useState<(typeof airlines)[number] | null>(
    null
  );
  const [confirmed, setConfirmed] = useState(false);

  const total = airline ? Math.round(airline.rate * cargo.weight) : 0;

  return (
    <div className="flex max-h-[90vh] flex-col">
      <div className="border-b border-border bg-card px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
            <Plane className="h-5 w-5" />
          </div>
          <div>
            <div className="text-lg font-bold text-foreground">
              Airline Booking
            </div>
            <div className="text-xs text-muted-foreground">
              Step {step + 1} of {STEPS.length} · {STEPS[step]}
            </div>
          </div>
        </div>
        <div className="mt-5">
          <ProgressSteps steps={STEPS} current={step} />
        </div>
      </div>

      <div
        key={step}
        className="animate-step-in overflow-y-auto bg-surface px-6 py-6"
      >
        {step === 0 && (
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                icon: "✈️",
                title: "Commercial Cargo",
                sub: "Belly-hold scheduled freight",
                badge: "API-Ready",
              },
              {
                icon: "🛫",
                title: "Charter Flight",
                sub: "Dedicated freighter aircraft",
              },
              {
                icon: "🛩️",
                title: "Private Jet / Specific",
                sub: "Bespoke high-value & urgent",
              },
            ].map(t => (
              <button
                key={t.title}
                onClick={() => setType(t.title)}
                className={cn(
                  "rounded-2xl border-2 bg-card p-6 text-left transition",
                  type === t.title
                    ? "border-primary bg-primary/5 shadow-elevated"
                    : "border-border hover:border-primary/40"
                )}
              >
                <div className="text-3xl">{t.icon}</div>
                <div className="mt-3 font-bold text-foreground">{t.title}</div>
                <div className="mt-1 text-sm text-muted-foreground">
                  {t.sub}
                </div>
                {t.badge && (
                  <div className="mt-3">
                    <StatusBadge tone="green">{t.badge}</StatusBadge>
                  </div>
                )}
              </button>
            ))}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <F label="Origin Airport">
                <Sel
                  value={cargo.origin}
                  onChange={v => setCargo({ ...cargo, origin: v })}
                  options={airports}
                />
              </F>
              <F label="Destination Airport">
                <Sel
                  value={cargo.dest}
                  onChange={v => setCargo({ ...cargo, dest: v })}
                  options={airports}
                />
              </F>
              <F label="Departure Date">
                <input
                  type="date"
                  value={cargo.date}
                  onChange={e => setCargo({ ...cargo, date: e.target.value })}
                  className={inputCls}
                />
              </F>
              <F label="Commodity">
                <input
                  value={cargo.commodity}
                  onChange={e =>
                    setCargo({ ...cargo, commodity: e.target.value })
                  }
                  className={inputCls}
                />
              </F>
              <F label="Weight (kg)">
                <input
                  type="number"
                  value={cargo.weight}
                  onChange={e =>
                    setCargo({ ...cargo, weight: +e.target.value })
                  }
                  className={inputCls}
                />
              </F>
              <F label="Pieces">
                <input
                  type="number"
                  value={cargo.pieces}
                  onChange={e =>
                    setCargo({ ...cargo, pieces: +e.target.value })
                  }
                  className={inputCls}
                />
              </F>
              <F label="Dimensions LxWxH (cm)">
                <input
                  value={cargo.dims}
                  onChange={e => setCargo({ ...cargo, dims: e.target.value })}
                  className={inputCls}
                />
              </F>
              <F label="Shipper">
                <input
                  value={cargo.shipper}
                  onChange={e =>
                    setCargo({ ...cargo, shipper: e.target.value })
                  }
                  className={inputCls}
                />
              </F>
              <F label="Consignee">
                <input
                  value={cargo.consignee}
                  onChange={e =>
                    setCargo({ ...cargo, consignee: e.target.value })
                  }
                  className={inputCls}
                />
              </F>
            </div>
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={cargo.temp}
                onChange={e => setCargo({ ...cargo, temp: e.target.checked })}
                className="h-4 w-4 accent-[color:var(--primary)]"
              />
              Temperature-controlled cargo
            </label>
            {cargo.temp && (
              <div className="flex items-start gap-3 rounded-2xl border border-warning/30 bg-warning/10 p-4 text-sm">
                <ThermometerSnowflake className="mt-0.5 h-5 w-5 text-warning-foreground" />
                <div>
                  <div className="font-bold text-warning-foreground">
                    Pharma / cold-chain detected
                  </div>
                  <div className="text-warning-foreground/80">
                    Consider a Charter or Private Jet option for guaranteed
                    temperature integrity.
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="grid gap-3 md:grid-cols-2">
              {airlines.map(a => {
                const selected = airline?.name === a.name;
                return (
                  <button
                    key={a.name}
                    onClick={() => setAirline(a)}
                    className={cn(
                      "flex items-center gap-4 rounded-2xl border-2 bg-card p-4 text-left transition",
                      selected
                        ? "border-primary bg-primary/5 shadow-elevated"
                        : "border-border hover:border-primary/40"
                    )}
                  >
                    <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-navy text-2xl">
                      {a.flag}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <div className="truncate font-bold text-foreground">
                          {a.name}
                        </div>
                        <StatusBadge tone={a.tone}>{a.status}</StatusBadge>
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        Transit: {a.transit}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-black text-primary">
                        ${a.rate.toFixed(2)}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        / kg
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-teal/30 bg-teal/10 p-4 text-sm">
              <Info className="mt-0.5 h-5 w-5 text-teal" />
              <div className="text-foreground">
                <span className="font-bold">No API? </span>
                Our team will source the best option within 2 hours.
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <div className="font-bold text-foreground">Booking Summary</div>
              <div className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
                <R k="Type" v={type} />
                <R k="Airline" v={airline?.name ?? "—"} />
                <R k="Route" v={`${cargo.origin} → ${cargo.dest}`} />
                <R k="Date" v={cargo.date} />
                <R k="Commodity" v={cargo.commodity} />
                <R
                  k="Weight"
                  v={`${cargo.weight.toLocaleString()} kg / ${cargo.pieces} pcs`}
                />
                <R
                  k="Rate"
                  v={airline ? `$${airline.rate.toFixed(2)} / kg` : "—"}
                />
                <R k="Transit" v={airline?.transit ?? "—"} />
              </div>
              <div className="mt-4 flex items-end justify-between border-t border-border pt-3">
                <span className="text-xs uppercase tracking-wider text-muted-foreground">
                  Total
                </span>
                <span className="text-3xl font-black text-primary">
                  {fmt(total)}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground">
                    Pay with
                  </div>
                  <div className="font-bold text-foreground">
                    UbuntuWallet · Balance $48,209
                  </div>
                </div>
                <button
                  disabled={confirmed || !airline}
                  onClick={() => {
                    setConfirmed(true);
                    toast.success("Booking confirmed · AWB issued");
                  }}
                  className="rounded-xl bg-purple-gradient px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-elevated disabled:opacity-50"
                >
                  {confirmed ? "Confirmed" : "Confirm & Pay"}
                </button>
              </div>
            </div>

            {confirmed && (
              <div className="rounded-2xl border border-success/30 bg-success/10 p-5">
                <div className="flex items-center gap-2 font-bold text-success">
                  <CheckCircle2 className="h-5 w-5" /> Booking Confirmed
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-success/30 bg-card p-3">
                  <div>
                    <div className="text-xs uppercase tracking-wider text-muted-foreground">
                      AWB Tracking #
                    </div>
                    <div className="font-mono text-lg font-black text-primary">
                      071-24580193
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText("071-24580193");
                      toast.success("AWB copied");
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold hover:bg-muted"
                  >
                    <Copy className="h-3.5 w-3.5" /> Copy
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-border bg-card px-6 py-4">
        <button
          onClick={() => (step === 0 ? onClose() : setStep(step - 1))}
          className="inline-flex items-center gap-1 rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-muted"
        >
          <ArrowLeft className="h-4 w-4" />
          {step === 0 ? "Cancel" : "Back"}
        </button>
        {step < 3 ? (
          <button
            disabled={step === 2 && !airline}
            onClick={() => setStep(step + 1)}
            className="inline-flex items-center gap-1 rounded-xl bg-purple-gradient px-5 py-2 text-sm font-semibold text-primary-foreground shadow-elevated disabled:opacity-50"
          >
            Continue <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-xl bg-success px-5 py-2 text-sm font-semibold text-success-foreground hover:opacity-90"
          >
            Done
          </button>
        )}
      </div>
    </div>
  );
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  );
}
function Sel({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className={inputCls}
    >
      {options.map(o => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );
}
function R({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{k}</span>
      <span className="font-semibold text-foreground">{v}</span>
    </div>
  );
}
