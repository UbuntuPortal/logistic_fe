// Shared harness for the carrier workspace tests.
//
// - `sessionState` drives the mocked `next-auth/react` (see next-auth-mock.ts).
// - `mockApi` replaces global fetch with a small router keyed on
//   "METHOD /path", recording every call so tests can assert on the exact
//   request the browser would send.
// - `renderCarrier` mounts a component inside a fresh QueryClient (no retries,
//   no cache sharing between tests) and the logistics store (reference data).

import { useEffect, type ReactElement, type ReactNode } from "react";
import { render } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { vi } from "vitest";
import { DataStoreProvider, useStore } from "@/lib/logistics/store";
import type { ReferencePort } from "@/lib/logistics/reference";
import type {
  AppNotificationDto,
  Booking as BookingDto,
  Rate as RateDto,
  Schedule as ScheduleDto,
  Vessel as VesselDto,
} from "@/lib/logistics/api/contracts";

export const CARRIER_ID = "carrier-msc";
export const TOKEN = "test-access-token";

// ---- fetch router ----------------------------------------------------------

export interface Reply {
  status?: number;
  body?: unknown;
  /** Reject the fetch itself, like a dropped connection. */
  networkError?: boolean;
}

export type Handler = Reply | ((call: RecordedCall) => Reply | Promise<Reply>);

export interface RecordedCall {
  method: string;
  /** Path after `/api`, including the query string. */
  path: string;
  headers: Record<string, string>;
  body: unknown;
}

/**
 * Install a fetch mock. Keys are "GET /logistics/rates/" etc. A key without a
 * query string also matches the same path with one, unless an exact key
 * exists. An unmatched request fails the test loudly with a 599.
 */
export function mockApi(routes: Record<string, Handler | Handler[]>) {
  const calls: RecordedCall[] = [];
  const queues = new Map<string, Handler[]>();
  for (const [k, v] of Object.entries(routes))
    queues.set(k, Array.isArray(v) ? [...v] : [v]);

  const fetchMock = vi.fn(
    async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const path = url.slice(url.indexOf("/api") + 4);
      const method = (init?.method ?? "GET").toUpperCase();
      const headers = (init?.headers ?? {}) as Record<string, string>;
      const body =
        typeof init?.body === "string" ? JSON.parse(init.body) : init?.body;
      const call: RecordedCall = { method, path, headers, body };
      calls.push(call);

      const exact = `${method} ${path}`;
      const bare = `${method} ${path.split("?")[0]}`;
      const key = queues.has(exact) ? exact : bare;
      const queue = queues.get(key);
      if (!queue?.length) {
        return new Response(JSON.stringify({ detail: `unmocked ${exact}` }), {
          status: 599,
        });
      }
      // The last handler for a route repeats; earlier ones are consumed in order.
      const handler = queue.length > 1 ? queue.shift()! : queue[0];
      const reply =
        typeof handler === "function" ? await handler(call) : handler;
      if (reply.networkError) throw new TypeError("Failed to fetch");
      const status = reply.status ?? 200;
      return new Response(
        status === 204 ? null : JSON.stringify(reply.body ?? null),
        { status, headers: { "Content-Type": "application/json" } }
      );
    }
  );

  vi.stubGlobal("fetch", fetchMock);

  return {
    calls,
    fetchMock,
    callsTo: (method: string, pathPrefix: string) =>
      calls.filter(c => c.method === method && c.path.startsWith(pathPrefix)),
  };
}

// ---- render ----------------------------------------------------------------

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false },
    },
  });
}

export function renderCarrier(ui: ReactElement, client = makeQueryClient()) {
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>
      <DataStoreProvider>{children}</DataStoreProvider>
    </QueryClientProvider>
  );
  return { client, ...render(ui, { wrapper: Wrapper }) };
}

/** Load platform ports into the store, as LogisticsReferenceHydrator would. */
export function SeedPorts({ ports }: { ports: ReferencePort[] }) {
  const { setReference } = useStore();
  useEffect(() => {
    setReference(r => ({ ...r, ports }));
  }, [ports, setReference]);
  return null;
}

export const PORTS: ReferencePort[] = [
  {
    code: "NGLOS",
    name: "Lagos",
    country: "NG",
    flag: "",
    region: "West Africa",
  },
  {
    code: "NLRTM",
    name: "Rotterdam",
    country: "NL",
    flag: "",
    region: "Other",
  },
];

// ---- fixtures --------------------------------------------------------------

/** A carrier rate row as the API returns it, margin fields included. */
export const rateDto = (over: Partial<RateDto> = {}): RateDto => ({
  id: "R-1",
  mode: "Sea",
  pol: "Apapa (Lagos)",
  pol_code: "NGAPP",
  pod: "Rotterdam",
  pod_code: "NLRTM",
  carrier: CARRIER_ID,
  carrier_name: "MSC",
  container_type: "40HC",
  base_rate: "2000.00",
  status: "pending",
  effective_status: "pending",
  markup_pct: "12.5",
  markup_applied: false,
  markup_amount: "250.00",
  sell_rate: "7777.00",
  published: false,
  is_bookable: false,
  valid_from: "2026-11-01",
  valid_until: "2027-02-01",
  transit_days: 28,
  days_until_expiry: 76,
  price: "7777.00",
  currency: "USD",
  ...over,
});

export const bookingDto = (over: Partial<BookingDto> = {}): BookingDto => ({
  ref: "UPE-2026-0001",
  mode: "Sea",
  status: "CONFIRMED",
  stage: 3,
  stage_label: "Awaiting Carrier",
  carrier: CARRIER_ID,
  carrier_name: "MSC",
  pol: "Apapa (Lagos)",
  pol_code: "NGAPP",
  pod: "Rotterdam",
  pod_code: "NLRTM",
  containers: 2,
  container_type: "40HC",
  commodity: "Cocoa beans",
  base_freight: "4000.00",
  surcharges: "505.00",
  markup_pct: "12.5",
  total: "9999.00",
  currency: "USD",
  payment_status: "paid",
  tracking_id: null,
  documents: {},
  etd: "2026-12-01",
  eta: "2026-12-29",
  created_at: "2026-11-10T09:00:00Z",
  carrier_submission_stage: 1,
  shipper_name: "Lagos Cocoa Ltd",
  ...over,
});

export const notificationDto = (
  over: Partial<AppNotificationDto> = {}
): AppNotificationDto => ({
  id: "N-1",
  kind: "booking_received",
  title: "New booking UPE-2026-0001",
  body: "A shipper booked your Apapa → Rotterdam rate.",
  href: "/carrier/bookings",
  read: false,
  created_at: "2026-11-16T10:00:00Z",
  ...over,
});

export const vesselDto = (over: Partial<VesselDto> = {}): VesselDto => ({
  id: "V-1",
  name: "Ubuntu Mariner",
  imo: "1234567",
  vessel_type: "Container",
  teu_capacity: 4000,
  gross_tonnage: 50000,
  flag_state: "Liberia",
  year_built: 2020,
  is_active: true,
  ...over,
});

export const scheduleDto = (over: Partial<ScheduleDto> = {}): ScheduleDto => ({
  id: "S-1",
  carrier: CARRIER_ID,
  carrier_name: "MSC",
  vessel: "V-1",
  vessel_name: "Ubuntu Mariner",
  route: "NGLOS-NLRTM",
  pol: "Lagos",
  pol_code: "NGLOS",
  pod: "Rotterdam",
  pod_code: "NLRTM",
  departure_date: "2027-01-10",
  arrival_date: "2027-02-05",
  transit_days: 26,
  status: "submitted",
  published: false,
  available_teu: 120,
  cutoff_date: "2027-01-05",
  rate: "1500.00",
  rejection_reason: null,
  ...over,
});
