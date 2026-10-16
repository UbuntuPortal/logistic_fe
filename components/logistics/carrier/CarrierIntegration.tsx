"use client";
import { PlugZap, Construction } from "lucide-react";

// Stub by design. `POST /logistics/carriers/integration` exists but mints an API
// key that nothing persists, and the Carrier Hub credentials are not configured
// (guide Part 5). The legacy page rendered a browser-generated `ubn_live_…` key
// and a fake "run tests" animation — both were fiction, so neither is here.

export default function CarrierIntegration() {
  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-6 lg:px-8">
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Carrier / Integration
        </div>
        <h1 className="mt-1 text-2xl font-black text-foreground">
          API Integration
        </h1>
      </div>

      <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-card">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
          <Construction className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-lg font-black text-foreground">Coming soon</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Direct carrier API integration is not available yet. Rates are
          submitted through the <strong>My Rates</strong> page, and bookings
          arrive here for you to accept or reject.
        </p>
        <div className="mx-auto mt-6 flex max-w-md items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-left text-xs text-muted-foreground">
          <PlugZap className="h-4 w-4 flex-shrink-0 text-primary" />
          <span>
            Once your credentials are configured, your schedules and rates will
            sync automatically. Nothing to set up on your side today.
          </span>
        </div>
      </div>
    </div>
  );
}
