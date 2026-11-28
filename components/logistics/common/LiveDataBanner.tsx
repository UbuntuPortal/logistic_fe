"use client";
// Store-aware replacement for the always-on SampleDataBanner: it only appears
// when the page's own domain actually fell back to seed data, so a live page
// never shows it and an unreachable endpoint gets explained.

import { Info, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useStore, type SampleDomain } from "@/lib/logistics/store";

const MESSAGES: Record<SampleDomain, string> = {
  bookings: "bookings",
  rates: "rates",
  payments: "invoices",
  notifications: "notifications",
  schedules: "schedules",
  carriers: "carriers",
  policies: "markup policies",
  audit: "audit logs",
};

export function LiveDataBanner({
  domain,
  className,
}: {
  domain: SampleDomain;
  className?: string;
}) {
  const { sample } = useStore();
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || !sample[domain]) return null;

  return (
    <div
      className={cn(
        "mb-4 flex items-start gap-2 rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-xs text-primary",
        className
      )}
    >
      <Info className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
      <p className="flex-1 leading-relaxed">
        Showing sample {MESSAGES[domain]} &mdash; the booking platform did not
        respond, so seed data is on screen instead.
      </p>
      <button
        type="button"
        aria-label="Dismiss sample data notice"
        onClick={() => setDismissed(true)}
        className="rounded p-0.5 text-primary/60 transition-colors hover:text-primary"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
