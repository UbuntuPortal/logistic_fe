"use client";
// Hydrates the shared logistics store from the booking platform, falling back to
// seed data when the platform is unreachable. Each page opts into the domains it
// needs so it never waits on an endpoint it does not render.

import { useCallback, useEffect, useRef, useState } from "react";
import {
  auditLogsFromDtos,
  bookingsFromDtos,
  carrierRatesFromDtos,
  carriersFromDtos,
  checkoutFromDto,
  documentHubFromDto,
  markupPoliciesFromDtos,
  paymentsFromInvoices,
  rateFromDto,
  schedulesFromDtos,
  trackingFromDto,
  type CheckoutView,
  type DocumentHub,
  type TrackingView,
} from "./adapters";
import {
  checkout,
  getAdminMetrics,
  getBooking,
  getDocuments,
  getReferenceData,
  listAuditLogs,
  listBookings,
  listCarriers,
  listInvoices,
  listMarkupPolicies,
  listNotifications,
  listRates,
  listSchedules,
  searchRates,
  trackShipment,
} from "./services";
import { referenceFromDto } from "./reference";
import type {
  AdminMetrics,
  PublishedRate,
  ReferenceData as ReferenceDataDto,
} from "./api/contracts";
import {
  useStore,
  type AdminCarrier,
  type AuditLog,
  type Booking,
  type MarkupPolicy,
  type NotificationKind,
  type Payment,
  type Rate,
  type Schedule,
} from "./store";

/** Wire-shaped empty payload, so an unreachable endpoint degrades to nothing. */
const EMPTY_REFERENCE_DTO: ReferenceDataDto = {
  ports: [],
  airports: [],
  carriers: [],
  container_types: [],
  incoterms: [],
  commodities: [],
};

export interface HydrateOptions {
  /** Replace the store's bookings with the platform's list. */
  bookings?: boolean;
  /** Replace the store's rates with published, customer-visible rates. */
  rates?: boolean;
  /**
   * Replace the store's rates with the platform's full list, including pending
   * and rejected rows, with the net rate and markup visible. Admin review
   * queues must use this, not `rates` — `searchRates` only returns published,
   * gross-priced rows, so a pending rate can never surface through it.
   */
  adminRates?: boolean;
  /**
   * Replace the store's rates with the caller's own carrier rates, with the
   * margin stripped by `carrierRatesFromDtos` before they reach the store.
   */
  carrierRates?: boolean;
  payments?: boolean;
  notifications?: boolean;
  /** Sailing schedules. Vessels are derived from these, never invented. */
  schedules?: boolean;
  /** Carrier records for the admin onboarding list. */
  adminCarriers?: boolean;
  /** Markup rule engine. Admin only. */
  markupPolicies?: boolean;
  /** Audit trail. Admin only. */
  auditLogs?: boolean;
  /** Load ports, airports, carriers, container types, incoterms, commodities. */
  reference?: boolean;
  /** Hydrate a single booking by reference instead of the whole list. */
  bookingRef?: string;
  /** Apply the platform's document statuses onto a booking already in the store. */
  documentRef?: string;
  /** Seed data used when the platform has nothing for this lane. */
  fallbackRates?: PublishedRate[];
}

/**
 * Runs the hydration once per option set. Returns a `reload` for manual
 * refreshes after a mutation.
 */
export function useLogisticsHydrate(options: HydrateOptions = {}) {
  const store = useStore();
  const {
    bookings = false,
    rates = false,
    adminRates = false,
    carrierRates = false,
    payments = false,
    notifications = false,
    schedules = false,
    adminCarriers = false,
    markupPolicies = false,
    auditLogs = false,
    reference = false,
    bookingRef,
    documentRef,
    fallbackRates = [],
  } = options;

  // App Router reuses the component instance across route changes, so the guard
  // is on the option set rather than a one-shot flag — moving from one booking
  // to another must re-hydrate.
  const lastKey = useRef<string | null>(null);
  const key = `${bookings}|${rates}|${adminRates}|${carrierRates}|${payments}|${
    notifications
  }|${schedules}|${adminCarriers}|${markupPolicies}|${auditLogs}|${
    reference
  }|${bookingRef ?? ""}|${documentRef ?? ""}`;
  const fallbackKey = fallbackRates.map(r => r.id).join(",");

  const run = useCallback(async () => {
    const tasks: Promise<void>[] = [];

    if (reference) {
      tasks.push(
        getReferenceData(EMPTY_REFERENCE_DTO).then(({ data, sample }) => {
          if (sample) return;
          const merged = referenceFromDto(data);
          store.setReference(merged);
          // Kept in step with the legacy `carriers` slice for the admin views
          // that still read it.
          store.setCarriers(merged.carriers);
        })
      );
    }

    if (bookings) {
      tasks.push(
        listBookings([]).then(({ data, sample }) => {
          store.setBookings(
            bookingsFromDtos(data).map(b => ({ ...b, live: true }))
          );
          store.setSample("bookings", sample);
        })
      );
    }

    if (bookingRef) {
      tasks.push(
        getBooking(bookingRef, null).then(({ data, sample }) => {
          if (!data) return;
          const hydrated = { ...bookingsFromDtos([data])[0], live: true };
          // Merge rather than replace so locally-created bookings survive a
          // detail-page refresh.
          store.setBookings(prev => [
            hydrated,
            ...prev.filter(b => b.ref !== hydrated.ref),
          ]);
          store.setSample("bookings", sample);
        })
      );
    }

    if (rates) {
      tasks.push(
        searchRates(fallbackRates).then(({ data, sample }) => {
          store.setRates(
            data.map(dto => ({ ...rateFromDto(dto), live: true }))
          );
          store.setSample("rates", sample);
        })
      );
    }

    if (adminRates) {
      tasks.push(
        listRates([], {}).then(({ data, sample }) => {
          store.setRates(
            data.map(dto => ({
              ...rateFromDto(dto, { adminView: true }),
              live: true,
            }))
          );
          store.setSample("rates", sample);
        })
      );
    }

    if (carrierRates) {
      tasks.push(
        listRates([], {}).then(({ data, sample }) => {
          store.setRates(
            carrierRatesFromDtos(data).map(r => ({ ...r, live: true }))
          );
          store.setSample("rates", sample);
        })
      );
    }

    if (schedules) {
      tasks.push(
        listSchedules([]).then(({ data, sample }) => {
          store.setSchedules(schedulesFromDtos(data));
          store.setSample("schedules", sample);
        })
      );
    }

    if (adminCarriers) {
      tasks.push(
        listCarriers([]).then(({ data, sample }) => {
          store.setAdminCarriers(carriersFromDtos(data));
          store.setSample("carriers", sample);
        })
      );
    }

    if (markupPolicies) {
      tasks.push(
        listMarkupPolicies([]).then(({ data, sample }) => {
          store.setMarkupPolicies(markupPoliciesFromDtos(data));
          store.setSample("policies", sample);
        })
      );
    }

    if (auditLogs) {
      tasks.push(
        listAuditLogs([]).then(({ data, sample }) => {
          store.setAuditLogs(auditLogsFromDtos(data));
          store.setSample("audit", sample);
        })
      );
    }

    if (payments) {
      tasks.push(
        listInvoices([]).then(({ data, sample }) => {
          store.setPayments(paymentsFromInvoices(data));
          store.setSample("payments", sample);
        })
      );
    }

    if (notifications) {
      tasks.push(
        listNotifications({ unread: 0, results: [] }).then(
          ({ data, sample }) => {
            store.setNotifications(
              data.results.map(n => ({
                id: n.id,
                kind: (n.kind || "stage_advanced") as NotificationKind,
                audience: "cargo_owner" as const,
                title: n.title,
                body: n.body,
                href: n.href ?? undefined,
                read: n.read,
                createdAt: n.created_at,
              }))
            );
            store.setSample("notifications", sample);
          }
        )
      );
    }

    if (documentRef) {
      tasks.push(
        getDocuments(documentRef, {
          booking_ref: documentRef,
          unlocked: false,
          sequence: [],
          documents: [],
        }).then(({ data, sample }) => {
          if (sample) return;
          const hub = documentHubFromDto(data);
          // Only statuses are merged — the store booking stays the source of
          // truth for money, routing and stage.
          store.setBookings(prev =>
            prev.map(b =>
              b.ref === documentRef ? { ...b, documents: hub.documents } : b
            )
          );
        })
      );
    }

    await Promise.all(tasks);
    // `store` is a new object every render, so depending on it would loop. The
    // setters are stable, which is all this effect actually uses.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, fallbackKey]);

  useEffect(() => {
    if (lastKey.current === key) return;
    lastKey.current = key;
    void run();
  }, [run, key]);

  return { reload: run };
}

/**
 * One-off fetch for data the store does not hold: a booking's document hub, its
 * live tracking timeline, or the invoice behind a payment page.
 */
export function useLogisticsResource<T>(
  loader: () => Promise<T>,
  deps: unknown[]
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    loader()
      .then(value => {
        if (!alive) return;
        setData(value);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!alive) return;
        setError(err instanceof Error ? err.message : "Could not load");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, loading, error };
}

/** The booking's document hub, with the platform's statuses mapped to DocType. */
export const useDocuments = (ref: string) =>
  useLogisticsResource<DocumentHub | null>(
    () =>
      getDocuments(ref, {
        booking_ref: ref,
        unlocked: false,
        sequence: [],
        documents: [],
      }).then(({ data, sample }) => (sample ? null : documentHubFromDto(data))),
    [ref]
  );

/** The customer-facing tracking timeline for a tracking number. */
export const useTracking = (trackingId: string) =>
  useLogisticsResource<TrackingView | null>(
    () =>
      trackShipment(trackingId, null).then(({ data }) =>
        data ? trackingFromDto(data) : null
      ),
    [trackingId]
  );

/**
 * The real invoice for a booking: `GET /logistics/bookings/{ref}/checkout`.
 * Returns the amount due, the finance-owned invoice number and the bank
 * details. The endpoint creates the invoice on first call, so the number is
 * stable — the page must never build one locally.
 */
export const useCheckout = (ref: string) =>
  useLogisticsResource<CheckoutView | null>(
    () =>
      checkout(ref, null).then(({ data, sample }) =>
        sample || !data ? null : checkoutFromDto(data)
      ),
    [ref]
  );

const EMPTY_ADMIN_METRICS: AdminMetrics = {
  total_bookings: 0,
  active_carriers: 0,
  pending_review: 0,
  revenue_month: "0",
};

/**
 * Platform-reported admin KPIs. Preferred over counts derived locally, which
 * would otherwise be computed from a client-side carrier list.
 */
export const useAdminMetrics = () =>
  useLogisticsResource<AdminMetrics | null>(
    () =>
      getAdminMetrics(EMPTY_ADMIN_METRICS).then(({ data, sample }) =>
        sample ? null : data
      ),
    []
  );

export type {
  AdminCarrier,
  AuditLog,
  Booking,
  MarkupPolicy,
  Payment,
  Rate,
  Schedule,
};
export type { CheckoutView, DocumentHub, TrackingView } from "./adapters";
