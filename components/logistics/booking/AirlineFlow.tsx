"use client";
import { useState } from "react";
import { toast } from "sonner";
import {
  Plane,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Info,
  ThermometerSnowflake,
} from "lucide-react";
import { ProgressSteps } from "@/components/logistics/common/ProgressSteps";
import { submitEnquiry } from "@/lib/logistics/services";
import { useStore } from "@/lib/logistics/store";
import { cn } from "@/lib/utils";

// Air is an enquiry flow, not a booking flow.
//
// The platform prices an air shipment server-side, on the greater of actual and
// volumetric weight, when a booking is created against a published air rate.
// This screen has no published air rate to select and no air booking to submit,
// so it must not display a price, a transit time, a total or a payment step:
// anything it showed would be invented. It collects the cargo and hands it to
// the enquiry pipeline instead, which is the real platform endpoint.

const STEPS = ["Type", "Cargo", "Review"];

const inputCls =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

type CargoDetails = {
  origin: string;
  dest: string;
  date: string;
  commodity: string;
  weight: number;
  pieces: number;
  dims: string;
  shipper: string;
  consignee: string;
  temp: boolean;
};

const EMPTY: CargoDetails = {
  origin: "",
  dest: "",
  date: "",
  commodity: "",
  weight: 0,
  pieces: 0,
  dims: "",
  shipper: "",
  consignee: "",
  temp: false,
};

export function AirlineFlow({ onClose }: { onClose: () => void }) {
  const { reference } = useStore();
  const airports = reference.airports.map(a => `${a.name} (${a.code})`);
  // If the platform serves no airports, the pickers would be empty and the
  // enquiry could never be submitted, so the route falls back to free text.
  const hasAirports = airports.length > 0;
  const [step, setStep] = useState(0);
  const [type, setType] = useState<string>("Commercial Cargo");
  const [cargo, setCargo] = useState<CargoDetails>(EMPTY);
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const canReview = Boolean(
    cargo.origin.trim() &&
      cargo.dest.trim() &&
      cargo.commodity.trim() &&
      cargo.weight > 0
  );

  const set = <K extends keyof CargoDetails>(k: K, v: CargoDetails[K]) =>
    setCargo(c => ({ ...c, [k]: v }));

  const submit = async () => {
    setSending(true);
    const details = [
      `${type}`,
      `${cargo.weight.toLocaleString()} kg / ${cargo.pieces} pcs`,
      cargo.dims ? `${cargo.dims} cm` : null,
      cargo.shipper ? `Shipper: ${cargo.shipper}` : null,
      cargo.consignee ? `Consignee: ${cargo.consignee}` : null,
      cargo.temp ? "Temperature-controlled" : null,
      cargo.date ? `Preferred departure: ${cargo.date}` : null,
    ]
      .filter(Boolean)
      .join(" · ");

    try {
      await submitEnquiry({
        origin_port: cargo.origin.trim(),
        destination_port: cargo.dest.trim(),
        commodity: cargo.commodity.trim(),
        message: `Air cargo enquiry · ${details}`,
      });
      setSubmitted(true);
      toast.success("Enquiry sent · we'll respond within 4 hours");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Enquiry could not be submitted"
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex max-h-[90vh] flex-col">
      <div className="border-b border-border bg-card px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
            <Plane className="h-5 w-5" />
          </div>
          <div>
            <div className="text-lg font-bold text-foreground">
              Air Cargo Enquiry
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
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              {[
                {
                  icon: "✈️",
                  title: "Commercial Cargo",
                  sub: "Belly-hold scheduled freight",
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
                  <div className="mt-3 font-bold text-foreground">
                    {t.title}
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    {t.sub}
                  </div>
                </button>
              ))}
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-teal/30 bg-teal/10 p-4 text-sm">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-teal" />
              <div className="text-foreground">
                Air freight is quoted per shipment once we have your cargo
                details, because the chargeable weight depends on the actual
                volume. Submit an enquiry and our team responds within 4 hours.
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <F label="Origin Airport">
                {hasAirports ? (
                  <Sel
                    value={cargo.origin}
                    onChange={v => set("origin", v)}
                    options={airports}
                    placeholder="Select origin…"
                  />
                ) : (
                  <input
                    value={cargo.origin}
                    onChange={e => set("origin", e.target.value)}
                    placeholder="Origin airport or city"
                    className={inputCls}
                  />
                )}
              </F>
              <F label="Destination Airport">
                {hasAirports ? (
                  <Sel
                    value={cargo.dest}
                    onChange={v => set("dest", v)}
                    options={airports}
                    placeholder="Select destination…"
                  />
                ) : (
                  <input
                    value={cargo.dest}
                    onChange={e => set("dest", e.target.value)}
                    placeholder="Destination airport or city"
                    className={inputCls}
                  />
                )}
              </F>
              <F label="Preferred Departure Date">
                <input
                  type="date"
                  value={cargo.date}
                  onChange={e => set("date", e.target.value)}
                  className={inputCls}
                />
              </F>
              <F label="Commodity">
                <input
                  value={cargo.commodity}
                  onChange={e => set("commodity", e.target.value)}
                  className={inputCls}
                />
              </F>
              <F label="Weight (kg)">
                <input
                  type="number"
                  min="0"
                  value={cargo.weight || ""}
                  onChange={e => set("weight", +e.target.value)}
                  className={inputCls}
                />
              </F>
              <F label="Pieces">
                <input
                  type="number"
                  min="0"
                  value={cargo.pieces || ""}
                  onChange={e => set("pieces", +e.target.value)}
                  className={inputCls}
                />
              </F>
              <F label="Dimensions LxWxH (cm)">
                <input
                  value={cargo.dims}
                  onChange={e => set("dims", e.target.value)}
                  className={inputCls}
                />
              </F>
              <F label="Shipper">
                <input
                  value={cargo.shipper}
                  onChange={e => set("shipper", e.target.value)}
                  className={inputCls}
                />
              </F>
              <F label="Consignee">
                <input
                  value={cargo.consignee}
                  onChange={e => set("consignee", e.target.value)}
                  className={inputCls}
                />
              </F>
            </div>
            {!hasAirports && (
              <div className="flex items-start gap-3 rounded-2xl border border-teal/30 bg-teal/10 p-4 text-sm">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-teal" />
                <div className="text-foreground">
                  <span className="font-bold">Airport list unavailable. </span>
                  Enter the route as free text and our team will confirm the
                  airports when they pick up the enquiry.
                </div>
              </div>
            )}
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={cargo.temp}
                onChange={e => set("temp", e.target.checked)}
                className="h-4 w-4 accent-[color:var(--primary)]"
              />
              Temperature-controlled cargo
            </label>
            {cargo.temp && (
              <div className="flex items-start gap-3 rounded-2xl border border-warning/30 bg-warning/10 p-4 text-sm">
                <ThermometerSnowflake className="mt-0.5 h-5 w-5 text-warning-foreground" />
                <div>
                  <div className="font-bold text-warning-foreground">
                    Cold-chain noted
                  </div>
                  <div className="text-warning-foreground/80">
                    Mentioned in your enquiry so we can source a
                    temperature-controlled service.
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {step === 2 && !submitted && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <div className="font-bold text-foreground">Enquiry Summary</div>
              <div className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
                <R k="Type" v={type} />
                <R k="Route" v={`${cargo.origin} → ${cargo.dest}`} />
                <R k="Commodity" v={cargo.commodity} />
                <R
                  k="Weight"
                  v={`${cargo.weight.toLocaleString()} kg / ${cargo.pieces} pcs`}
                />
                {cargo.dims && <R k="Dimensions" v={`${cargo.dims} cm`} />}
                {cargo.shipper && <R k="Shipper" v={cargo.shipper} />}
                {cargo.consignee && <R k="Consignee" v={cargo.consignee} />}
                {cargo.date && <R k="Departure" v={cargo.date} />}
                {cargo.temp && <R k="Handling" v="Temperature-controlled" />}
              </div>
              <div className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">
                No price is shown because air freight is quoted per shipment
                once chargeable weight is known.
              </div>
            </div>

            <button
              disabled={sending || !canReview}
              onClick={submit}
              className="w-full rounded-xl bg-purple-gradient py-3 text-sm font-bold text-primary-foreground shadow-elevated disabled:opacity-50"
            >
              {sending ? "Sending…" : "Submit Enquiry"}
            </button>
          </div>
        )}

        {step === 2 && submitted && (
          <div className="rounded-2xl border border-success/30 bg-success/10 p-5">
            <div className="flex items-center gap-2 font-bold text-success">
              <CheckCircle2 className="h-5 w-5" /> Enquiry Submitted
            </div>
            <p className="mt-2 text-sm text-foreground">
              We&apos;ve recorded your cargo details and our team will come back
              to you within 4 hours with a quote for {cargo.origin} →{" "}
              {cargo.dest}.
            </p>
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
        {step < 2 ? (
          <button
            disabled={step === 1 && !canReview}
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
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder: string;
}) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className={inputCls}
    >
      <option value="">{placeholder}</option>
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
