"use client";
import Link from "next/link";
import {
  ShipWheel,
  BadgeDollarSign,
  CalendarClock,
  ClipboardList,
  Inbox,
  Ship,
} from "lucide-react";
import { StatusBadge } from "@/components/logistics/common/StatusBadge";
import { dt } from "@/lib/logistics/format";
import {
  canCarrierAct,
  useCarrierBookings,
  useCarrierProfile,
  useCarrierRates,
} from "@/lib/logistics/carrier/queries";
import { EmptyState, ErrorState, LoadingState } from "./CarrierStates";

// Carrier landing page (FE-03). There is no carrier metrics endpoint, so every
// figure is a count over `GET /logistics/rates/` and `GET /logistics/bookings/`,
// both scoped server-side to this carrier. Vessels and schedules are reached
// through quick links rather than extra figures, so the landing page makes no
// more requests than it needs.

export default function CarrierOverview() {
  const rates = useCarrierRates();
  const bookings = useCarrierBookings();
  const profile = useCarrierProfile();

  const rateRows = rates.data ?? [];
  const bookingRows = bookings.data ?? [];

  const status = (s?: string, f?: string) => s ?? f;
  const publishedRates = rateRows.filter(
    r => r.isBookable === true || r.published === true
  ).length;
  const pendingRates = rateRows.filter(
    r => status(r.effectiveStatus, r.status) === "pending"
  ).length;
  const awaiting = bookingRows.filter(canCarrierAct).length;

  const recentBookings = [...bookingRows]
    .sort((a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? ""))
    .slice(0, 5);
  const recentRates = [...rateRows]
    .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""))
    .slice(0, 5);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 lg:px-8">
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Carrier Portal
        </div>
        <h1 className="mt-1 text-2xl font-black text-foreground">
          {profile.data?.name
            ? `${profile.data.name} · Operations`
            : "Carrier Operations"}
        </h1>
        <p className="text-sm text-muted-foreground">
          Your rates and bookings on Ubuntu Africa.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          icon={BadgeDollarSign}
          label="Published rates"
          query={rates}
          value={publishedRates}
        />
        <Stat
          icon={CalendarClock}
          label="Rates in review"
          query={rates}
          value={pendingRates}
        />
        <Stat
          icon={ShipWheel}
          label="Bookings received"
          query={bookings}
          value={bookingRows.length}
        />
        <Stat
          icon={Inbox}
          label="Awaiting your response"
          query={bookings}
          value={awaiting}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Recent bookings" href="/carrier/bookings">
          {bookings.isLoading ? (
            <LoadingState />
          ) : bookings.isError ? (
            <ErrorState
              error={bookings.error}
              onRetry={() => bookings.refetch()}
              retrying={bookings.isFetching}
            />
          ) : recentBookings.length === 0 ? (
            <EmptyState>No bookings have been routed to you yet.</EmptyState>
          ) : (
            <ul>
              {recentBookings.map(b => (
                <li
                  key={b.ref}
                  className="flex items-center justify-between gap-3 border-t border-border px-5 py-3 text-sm first:border-t-0"
                >
                  <div>
                    <div className="font-mono text-xs font-bold text-primary">
                      {b.ref}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {b.pol_code ?? b.pol} → {b.pod_code ?? b.pod} ·{" "}
                      {dt(b.created_at)}
                    </div>
                  </div>
                  <StatusBadge tone="slate">{b.status}</StatusBadge>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Recent rate submissions" href="/carrier/rates">
          {rates.isLoading ? (
            <LoadingState />
          ) : rates.isError ? (
            <ErrorState
              error={rates.error}
              onRetry={() => rates.refetch()}
              retrying={rates.isFetching}
            />
          ) : recentRates.length === 0 ? (
            <EmptyState>You haven&apos;t submitted any rates yet.</EmptyState>
          ) : (
            <ul>
              {recentRates.map(r => (
                <li
                  key={r.id}
                  className="flex items-center justify-between gap-3 border-t border-border px-5 py-3 text-sm first:border-t-0"
                >
                  <div>
                    <div className="font-semibold text-foreground">
                      {r.polCode} → {r.podCode}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {r.containerType || "—"} · valid to {dt(r.validUntil)}
                    </div>
                  </div>
                  <StatusBadge tone="slate">
                    {status(r.effectiveStatus, r.status)}
                  </StatusBadge>
                </li>
              ))}
            </ul>
          )}
        </Panel>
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
        <Quick href="/carrier/vessels" title="My Vessels" icon={Ship} />
      </div>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  query,
}: {
  icon: typeof ShipWheel;
  label: string;
  value: number;
  query: { isLoading: boolean; isError: boolean };
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
      <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
        <Icon className="h-5 w-5" />
      </div>
      {/* A failed or pending load shows "—", never a misleading 0. */}
      <div className="mt-3 text-3xl font-black text-foreground">
        {query.isLoading ? (
          <span className="text-muted-foreground">…</span>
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

function Panel({
  title,
  href,
  children,
}: {
  title: string;
  href: string;
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      <div className="flex items-center justify-between border-b border-border px-5 py-3">
        <h2 className="text-sm font-bold text-foreground">{title}</h2>
        <Link href={href} className="text-xs font-semibold text-primary">
          View all
        </Link>
      </div>
      {children}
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
