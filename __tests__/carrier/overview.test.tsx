import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import {
  bookingDto,
  CARRIER_ID,
  mockApi,
  renderCarrier,
  scheduleDto,
  vesselDto,
} from "@/test-utils/carrier";
import { setCarrierSession } from "@/test-utils/next-auth-mock";
import CarrierOverview, {
  activeRoutes,
  bookingsThisMonth,
  pendingDocuments,
} from "@/components/logistics/carrier/CarrierOverview";
import type { Carrier } from "@/lib/logistics/api/contracts";

// The carrier dashboard follows the original carrier portal layout (welcome
// header + badge, integration banner, four figures, four quick links), with
// every value from the API.

vi.mock("next-auth/react", () => import("@/test-utils/next-auth-mock"));

beforeEach(() => setCarrierSession());
afterEach(() => vi.unstubAllGlobals());

const statValue = (label: string) =>
  screen.getByText(label).previousElementSibling!.textContent;

const banner = () =>
  screen.getByRole("region", { name: /integration status/i });

const carrier = (over: Partial<Carrier> = {}): Carrier => ({
  id: CARRIER_ID,
  name: "MSC",
  stage: "live",
  legal_name: "Mediterranean Shipping Company S.A.",
  hq: "Geneva, Switzerland",
  ...over,
});

const thisMonth = new Date().toISOString();

function api(over: Record<string, unknown> = {}) {
  return mockApi({
    "GET /logistics/carriers/": { body: [carrier()] },
    "GET /logistics/vessels/": { body: [] },
    "GET /logistics/schedules/": { body: [] },
    "GET /logistics/bookings/": { body: [] },
    ...(over as Record<string, never>),
  });
}

describe("dashboard layout (original design)", () => {
  it("renders header, banner, four figures and four quick links in order", async () => {
    api();
    const { container } = renderCarrier(<CarrierOverview />);
    // First render of the file is the slowest; wait on text, then check role.
    await screen.findByText("Welcome, MSC Integration Team", undefined, {
      timeout: 5000,
    });
    expect(
      screen.getByRole("heading", { name: "Welcome, MSC Integration Team" })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Mediterranean Shipping Company S.A. · Geneva, Switzerland"
      )
    ).toBeInTheDocument();
    expect(banner()).toBeInTheDocument();

    const labels = [
      "Active Vessels",
      "Active Routes",
      "Bookings This Month",
      "Pending Documents",
    ];
    const order = labels.map(l =>
      Array.from(container.querySelectorAll("div")).findIndex(
        d => d.textContent === l
      )
    );
    expect(order.every(i => i >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);

    const links = Array.from(container.querySelectorAll("a")).map(a => [
      a.getAttribute("href"),
      a.textContent,
    ]);
    expect(links).toEqual([
      ["/carrier/vessels", "My Vessels"],
      ["/carrier/schedules", "My Schedules"],
      ["/carrier/rates", "Submit Rates"],
      ["/carrier/bookings", "Bookings Received"],
    ]);
  });

  it("has no recent-activity panels and no link to the unbuilt integration screen", async () => {
    api();
    const { container } = renderCarrier(<CarrierOverview />);
    await screen.findByText("Welcome, MSC Integration Team");
    expect(screen.queryByText(/recent bookings/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/recent rate/i)).not.toBeInTheDocument();
    expect(
      container.querySelector('a[href="/carrier/integration"]')
    ).toBeNull();
  });

  it("calls exactly the four scoped endpoints", async () => {
    const calls = api();
    renderCarrier(<CarrierOverview />);
    await screen.findByText("Welcome, MSC Integration Team");
    await screen.findAllByText("0");
    const paths = [
      ...new Set(calls.calls.map(c => c.path.split("?")[0])),
    ].sort();
    expect(paths).toEqual([
      "/logistics/bookings/",
      "/logistics/carriers/",
      "/logistics/schedules/",
      "/logistics/vessels/",
    ]);
  });
});

describe("figures reconcile with the API lists", () => {
  it("counts active vessels, active routes, this month's bookings and open documents", async () => {
    api({
      "GET /logistics/vessels/": {
        body: [
          vesselDto({ id: "1" }),
          vesselDto({ id: "2" }),
          vesselDto({ id: "3", is_active: false }),
        ],
      },
      "GET /logistics/schedules/": {
        body: [
          scheduleDto({ id: "a", status: "published" }),
          scheduleDto({ id: "b", status: "approved" }),
          scheduleDto({ id: "c", status: "submitted" }),
          scheduleDto({ id: "d", status: "rejected" }),
        ],
      },
      "GET /logistics/bookings/": {
        body: [
          bookingDto({
            ref: "B-1",
            created_at: thisMonth,
            documents: { bl: "missing", invoice: "pending", vgm: "approved" },
          }),
          bookingDto({
            ref: "B-2",
            created_at: "2020-01-15T00:00:00Z",
            documents: { bl: "pending" },
          }),
        ],
      },
    });
    renderCarrier(<CarrierOverview />);
    await screen.findByText("Welcome, MSC Integration Team");
    await vi.waitFor(() => expect(statValue("Active Vessels")).toBe("2"));
    await vi.waitFor(() => expect(statValue("Active Routes")).toBe("2"));
    await vi.waitFor(() => expect(statValue("Bookings This Month")).toBe("1"));
    await vi.waitFor(() => expect(statValue("Pending Documents")).toBe("3"));
  });

  it("each figure fails independently with '—', never a misleading 0", async () => {
    api({
      "GET /logistics/vessels/": { status: 403, body: { detail: "Forbidden" } },
      "GET /logistics/bookings/": {
        body: [bookingDto({ created_at: thisMonth })],
      },
    });
    renderCarrier(<CarrierOverview />);
    await vi.waitFor(() => expect(statValue("Active Vessels")).toBe("—"));
    await vi.waitFor(() => expect(statValue("Bookings This Month")).toBe("1"));
    expect(statValue("Active Routes")).toBe("0");
  });

  it("shows a loading marker before data arrives, distinct from zero", () => {
    mockApi({
      "GET /logistics/carriers/": [() => new Promise(() => {})],
      "GET /logistics/vessels/": [() => new Promise(() => {})],
      "GET /logistics/schedules/": [() => new Promise(() => {})],
      "GET /logistics/bookings/": [() => new Promise(() => {})],
    });
    renderCarrier(<CarrierOverview />);
    for (const l of [
      "Active Vessels",
      "Active Routes",
      "Bookings This Month",
      "Pending Documents",
    ])
      expect(statValue(l)).toBe("…");
    expect(
      within(banner()).getByText(/checking your integration status/i)
    ).toBeInTheDocument();
  });
});

describe("header badge and integration banner follow the carrier record", () => {
  it("API-connected and live: 'API Connected' and 'Fully integrated'", async () => {
    api({
      "GET /logistics/carriers/": {
        body: [carrier({ api_connected: true, stage: "live" })],
      },
    });
    renderCarrier(<CarrierOverview />);
    expect(await screen.findByText("API Connected")).toBeInTheDocument();
    expect(
      within(banner()).getByText("Fully integrated · Live on Ubuntu Africa")
    ).toBeInTheDocument();
  });

  it("live but manual: never claims an API connection", async () => {
    api({
      "GET /logistics/carriers/": { body: [carrier({ stage: "live" })] },
    });
    renderCarrier(<CarrierOverview />);
    expect(
      await screen.findByText("Manual rate submission")
    ).toBeInTheDocument();
    expect(screen.queryByText("API Connected")).not.toBeInTheDocument();
    expect(
      within(banner()).getByText("Live on Ubuntu Africa")
    ).toBeInTheDocument();
    expect(
      within(banner()).queryByText(/fully integrated/i)
    ).not.toBeInTheDocument();
  });

  it("API-connected but still onboarding: shows the onboarding stage", async () => {
    api({
      "GET /logistics/carriers/": {
        body: [carrier({ api_connected: true, stage: "tech_setup" })],
      },
    });
    renderCarrier(<CarrierOverview />);
    expect(
      await within(banner()).findByText("Onboarding · Technical setup")
    ).toBeInTheDocument();
    expect(
      within(banner()).queryByText(/fully integrated/i)
    ).not.toBeInTheDocument();
  });

  it("an unknown stage is shown as the server sent it", async () => {
    api({
      "GET /logistics/carriers/": { body: [carrier({ stage: "paused" })] },
    });
    renderCarrier(<CarrierOverview />);
    expect(
      await within(banner()).findByText("Onboarding · paused")
    ).toBeInTheDocument();
  });

  it("when the carrier record fails, falls back without inventing a status", async () => {
    api({ "GET /logistics/carriers/": { status: 500, body: {} } });
    renderCarrier(<CarrierOverview />);
    expect(
      await within(banner()).findByText("Status unavailable", undefined, {
        timeout: 5000,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Welcome" })
    ).toBeInTheDocument();
    expect(screen.queryByText("API Connected")).not.toBeInTheDocument();
    expect(
      screen.queryByText("Manual rate submission")
    ).not.toBeInTheDocument();
  });

  it("omits the subtitle when legal name and HQ are absent", async () => {
    api({
      "GET /logistics/carriers/": {
        body: [carrier({ legal_name: null, hq: null })],
      },
    });
    const { container } = renderCarrier(<CarrierOverview />);
    await screen.findByText("Welcome, MSC Integration Team");
    expect(container.textContent).not.toMatch(/ · Geneva|null|undefined/);
  });
});

describe("figure helpers", () => {
  it("activeRoutes counts approved and published, case-insensitively", () => {
    expect(
      activeRoutes([
        scheduleDto({ status: "PUBLISHED" }),
        scheduleDto({ status: "approved" }),
        scheduleDto({ status: "submitted" }),
        scheduleDto({ status: "rejected" }),
      ])
    ).toBe(2);
  });

  it("bookingsThisMonth checks the year too and ignores bad dates", () => {
    const now = new Date("2026-11-19T12:00:00Z");
    expect(
      bookingsThisMonth(
        [
          bookingDto({ created_at: "2026-11-02T00:00:00Z" }),
          bookingDto({ created_at: "2025-11-02T00:00:00Z" }),
          bookingDto({ created_at: "2026-10-31T00:00:00Z" }),
          bookingDto({ created_at: "not a date" }),
        ],
        now
      )
    ).toBe(1);
  });

  it("pendingDocuments counts missing and pending only, tolerating no documents", () => {
    expect(
      pendingDocuments([
        bookingDto({
          documents: { a: "missing", b: "PENDING", c: "approved" },
        }),
        bookingDto({ documents: undefined as never }),
        bookingDto({ documents: {} }),
      ])
    ).toBe(2);
  });
});
