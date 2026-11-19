"use client";
import Link from "next/link";
import {
  AlertCircle,
  BadgeDollarSign,
  CalendarRange,
  CheckCircle2,
  ClipboardList,
  Clock,
  PenLine,
  Ship,
} from "lucide-react";
import { StatusBadge } from "@/components/logistics/common/StatusBadge";
import {
  useCarrierBookings,
  useCarrierProfile,
  useCarrierSchedules,
  useCarrierVessels,
  type BookingDto,
  type Carrier,
  type ScheduleDto,
} from "@/lib/logistics/carrier/queries";

// Carrier landing page, laid out like the original carrier portal design:
// welcome header with a connection badge, an integration-status banner, four
// figures and four quick links.
//
// Every figure is a count over a list the server already scoped to this
// carrier (vessels, schedules, bookings); the header and banner come from the
// carrier's own record. Nothing is hard-coded: the original design always said
// "Fully integrated", which is only true for an API-connected, live carrier.

const ACTIVE_SCHEDULE = new Set(["approved", "published"]);
const OPEN_DOCUMENT = new Set(["missing", "pending"]);

/** Approved or published sailings: the routes the carrier is actually running. */
export const activeRoutes = (schedules: ScheduleDto[]) =>
  schedules.filter(s => ACTIVE_SCHEDULE.has(String(s.status).toLowerCase()))
    .length;

/** Bookings created in the current calendar month (and year). */
export const bookingsThisMonth = (bookings: BookingDto[], now = new Date()) =>
  bookings.filter(b => {
    const d = new Date(b.created_at);
    return (
      !isNaN(d.getTime()) &&
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth()
    );
  }).length;

/** Documents the server marks missing or pending, across all bookings. */
export const pendingDocuments = (bookings: BookingDto[]) =>
  bookings.reduce(
    (n, b) =>
      n +
      Object.values(b.documents ?? {}).filter(d =>
        OPEN_DOCUMENT.has(String(d).toLowerCase())
      ).length,
    0
  );

const STAGE_LABEL: Record<string, string> = {
  prospect: "Prospect",
  contacted: "Contacted",
  sba_signed: "Agreement signed",
  tech_setup: "Technical setup",
  fulfilled: "Setup complete",
  live: "Live",
};

export default function CarrierOverview() {
  const profile = useCarrierProfile();
  const vessels = useCarrierVessels();
  const schedules = useCarrierSchedules();
  const bookings = useCarrierBookings();

  const carrier = profile.data ?? null;
  const subtitle = [carrier?.legal_name, carrier?.hq]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Carrier Portal
          </div>
          <h1 className="mt-1 text-2xl font-black text-foreground">
            {carrier?.name
              ? `Welcome, ${carrier.name} Integration Team`
              : "Welcome"}
          </h1>
          {subtitle && (
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          )}
        </div>
        <ConnectionBadge carrier={carrier} loading={profile.isLoading} />
      </div>

      <IntegrationBanner
        carrier={carrier}
        loading={profile.isLoading}
        failed={profile.isError}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          icon={Ship}
          label="Active Vessels"
          query={vessels}
          value={(vessels.data ?? []).filter(v => v.is_active).length}
        />
        <Stat
          icon={CalendarRange}
          label="Active Routes"
          query={schedules}
          value={activeRoutes(schedules.data ?? [])}
        />
        <Stat
          icon={ClipboardList}
          label="Bookings This Month"
          query={bookings}
          value={bookingsThisMonth(bookings.data ?? [])}
        />
        <Stat
          icon={AlertCircle}
          label="Pending Documents"
          query={bookings}
          value={pendingDocuments(bookings.data ?? [])}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Quick href="/carrier/vessels" title="My Vessels" icon={Ship} />
        <Quick
          href="/carrier/schedules"
          title="My Schedules"
          icon={CalendarRange}
        />
        {/* The original's "API Integration" link: that screen is not built
            (FE-10), so its slot goes to rate submission. */}
        <Quick
          href="/carrier/rates"
          title="Submit Rates"
          icon={BadgeDollarSign}
        />
        <Quick
          href="/carrier/bookings"
          title="Bookings Received"
          icon={ClipboardList}
        />
      </div>
    </div>
  );
}

function ConnectionBadge({
  carrier,
  loading,
}: {
  carrier: Carrier | null;
  loading: boolean;
}) {
  if (loading || !carrier) return null;
  return carrier.api_connected === true ? (
    <StatusBadge tone="green">
      <CheckCircle2 className="h-3 w-3" /> API Connected
    </StatusBadge>
  ) : (
    <StatusBadge tone="slate">
      <PenLine className="h-3 w-3" /> Manual rate submission
    </StatusBadge>
  );
}

function IntegrationBanner({
  carrier,
  loading,
  failed,
}: {
  carrier: Carrier | null;
  loading: boolean;
  failed: boolean;
}) {
  let title: string;
  let body: string;
  let done = false;

  if (loading) {
    title = "…";
    body = "Checking your integration status.";
  } else if (failed || !carrier) {
    title = "Status unavailable";
    body =
      "We couldn't load your carrier record. Your figures below are unaffected.";
  } else if (carrier.stage === "live" && carrier.api_connected === true) {
    done = true;
    title = "Fully integrated · Live on Ubuntu Africa";
    body =
      "Your rates come through your API connection; schedules and bookings are managed here.";
  } else if (carrier.stage === "live") {
    done = true;
    title = "Live on Ubuntu Africa";
    body =
      "You submit rates and schedules from this portal; Ubuntu Africa reviews each one before customers can book it.";
  } else {
    title = `Onboarding · ${STAGE_LABEL[carrier.stage] ?? carrier.stage}`;
    body =
      "Ubuntu Africa operations is completing your setup. You can prepare your vessels, schedules and rates in the meantime.";
  }

  return (
    <section
      aria-label="Integration status"
      className="rounded-3xl bg-navy-gradient p-8 text-white shadow-elevated"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
            Integration status
          </div>
          <div className="mt-2 text-3xl font-black">{title}</div>
          <p className="mt-2 max-w-xl text-white/70">{body}</p>
        </div>
        <div
          className={`grid h-20 w-20 place-items-center rounded-2xl ${
            done ? "bg-success/20 text-success" : "bg-white/10 text-white/70"
          }`}
        >
          {done ? (
            <CheckCircle2 className="h-10 w-10" />
          ) : (
            <Clock className="h-10 w-10" />
          )}
        </div>
      </div>
    </section>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  query,
}: {
  icon: typeof Ship;
  label: string;
  value: number;
  query: { isLoading: boolean; isError: boolean };
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
      <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
        <Icon className="h-5 w-5" />
      </div>
      {/* A failed or pending load shows "—" / "…", never a misleading 0. */}
      <div className="mt-3 text-3xl font-black text-foreground">
        {query.isLoading ? (
          <span className="text-muted-foreground" role="status">
            …
          </span>
        ) : query.isError ? (
          <span className="text-muted-foreground" title="Could not load">
            —
          </span>
        ) : (
          value
        )}
      </div>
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
  icon: typeof Ship;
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
