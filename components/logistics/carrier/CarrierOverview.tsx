"use client";
import Link from "next/link";
import {
  ShipWheel,
  BadgeDollarSign,
  CalendarClock,
  Container,
  PlugZap,
  ClipboardList,
} from "lucide-react";
import { LiveDataBanner } from "@/components/logistics/common/LiveDataBanner";
import { useStore } from "@/lib/logistics/store";
import { vesselsFromSchedules } from "@/lib/logistics/adapters";

// Carrier landing page. Every figure is a count over data the server already
// scoped to this carrier — nothing is computed from a local fixture, and no
// margin figure appears because the store never received one.

export default function CarrierOverview() {
  const { rates, bookings, schedules, adminCarriers } = useStore();
  const carrier = adminCarriers[0];

  const liveRates = rates.filter(
    r => r.effectiveStatus === "approved" || r.isBookable
  ).length;
  const pendingRates = rates.filter(
    r => (r.effectiveStatus ?? r.status) === "pending"
  ).length;
  const vessels = vesselsFromSchedules(schedules).length;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Carrier Portal
          </div>
          <h1 className="mt-1 text-2xl font-black text-foreground">
            {carrier?.name
              ? `${carrier.name} · Operations`
              : "Carrier Operations"}
          </h1>
          <p className="text-sm text-muted-foreground">
            Your rates, bookings and schedules on Ubuntu Africa.
          </p>
        </div>
      </div>

      <LiveDataBanner domain="rates" />
      <LiveDataBanner domain="bookings" />
      <LiveDataBanner domain="schedules" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={BadgeDollarSign} label="Live rates" value={liveRates} />
        <Stat
          icon={CalendarClock}
          label="Rates in review"
          value={pendingRates}
        />
        <Stat
          icon={ShipWheel}
          label="Bookings received"
          value={bookings.length}
        />
        <Stat icon={Container} label="Vessels on schedule" value={vessels} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Quick href="/carrier/rates" title="My Rates" icon={BadgeDollarSign} />
        <Quick
          href="/carrier/bookings"
          title="Bookings Received"
          icon={ClipboardList}
        />
        <Quick
          href="/carrier/schedules"
          title="My Schedules"
          icon={CalendarClock}
        />
        <Quick
          href="/carrier/integration"
          title="API Integration"
          icon={PlugZap}
        />
      </div>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof ShipWheel;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
      <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <div className="mt-3 text-3xl font-black text-foreground">{value}</div>
      <div className="text-sm text-muted-foreground">{label}</div>
    </div>
  );
}

function Quick({
  href,
  title,
  icon: Icon,
}: {
  href: string;
  title: string;
  icon: typeof ShipWheel;
}) {
  return (
    <Link
      href={href}
      className="rounded-2xl border border-border bg-card p-5 shadow-card transition hover:border-primary"
    >
      <div className="grid h-10 w-10 place-items-center rounded-xl bg-teal/10 text-teal">
        <Icon className="h-5 w-5" />
      </div>
      <div className="mt-3 font-bold text-foreground">{title}</div>
    </Link>
  );
}
