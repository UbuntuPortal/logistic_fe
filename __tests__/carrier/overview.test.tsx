import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import {
  bookingDto,
  CARRIER_ID,
  mockApi,
  rateDto,
  renderCarrier,
} from "@/test-utils/carrier";
import { setCarrierSession } from "@/test-utils/next-auth-mock";
import CarrierOverview from "@/components/logistics/carrier/CarrierOverview";

// FE-03 — dashboard figures reconcile with the API lists.

vi.mock("next-auth/react", () => import("@/test-utils/next-auth-mock"));

beforeEach(() => setCarrierSession());
afterEach(() => vi.unstubAllGlobals());

const statValue = (label: string) =>
  screen.getByText(label).previousElementSibling!.textContent;

const RATES = [
  rateDto({ id: "1", status: "pending", effective_status: "pending" }),
  rateDto({ id: "2", status: "pending", effective_status: "pending" }),
  // Approved but not published: neither "published" nor "in review".
  rateDto({
    id: "3",
    status: "approved",
    effective_status: "approved",
    published: false,
    is_bookable: false,
  }),
  rateDto({
    id: "4",
    status: "approved",
    effective_status: "approved",
    published: true,
    is_bookable: true,
  }),
];
const BOOKINGS = [
  bookingDto({ ref: "B-1", carrier_submission_stage: 1 }),
  bookingDto({ ref: "B-2", status: "LOADED", carrier_submission_stage: 2 }),
  bookingDto({ ref: "B-3", status: "CANCELLED" }),
];

describe("carrier dashboard", () => {
  it("figures are counts over the rates and bookings lists", async () => {
    mockApi({
      "GET /logistics/rates/": { body: RATES },
      "GET /logistics/bookings/": { body: BOOKINGS },
      "GET /logistics/carriers/": {
        body: [{ id: CARRIER_ID, name: "MSC", stage: "live" }],
      },
    });
    renderCarrier(<CarrierOverview />);

    expect(await screen.findByText("MSC · Operations")).toBeInTheDocument();
    await screen.findByText("B-1");
    expect(statValue("Published rates")).toBe("1");
    expect(statValue("Rates in review")).toBe("2");
    expect(statValue("Bookings received")).toBe("3");
    expect(statValue("Awaiting your response")).toBe("1");
  });

  it("links to schedules and vessels, never to the unbuilt integration screen", async () => {
    mockApi({
      "GET /logistics/rates/": { body: [] },
      "GET /logistics/bookings/": { body: [] },
      "GET /logistics/carriers/": { body: [] },
    });
    const { container } = renderCarrier(<CarrierOverview />);
    await screen.findByText(/no bookings have been routed/i);
    expect(
      container.querySelector('a[href="/carrier/integration"]')
    ).toBeNull();
    expect(
      container.querySelector('a[href="/carrier/schedules"]')
    ).not.toBeNull();
    expect(
      container.querySelector('a[href="/carrier/vessels"]')
    ).not.toBeNull();
    // Links only: no document figures and no invented fleet counts.
    expect(container.textContent).not.toMatch(/document/i);
  });

  it("calls only the supported endpoints", async () => {
    const api = mockApi({
      "GET /logistics/rates/": { body: [] },
      "GET /logistics/bookings/": { body: [] },
      "GET /logistics/carriers/": { body: [] },
    });
    renderCarrier(<CarrierOverview />);
    await screen.findByText(/no bookings have been routed/i);
    const paths = [...new Set(api.calls.map(c => c.path.split("?")[0]))].sort();
    expect(paths).toEqual([
      "/logistics/bookings/",
      "/logistics/carriers/",
      "/logistics/rates/",
    ]);
  });

  it("lists recent activity newest first", async () => {
    mockApi({
      "GET /logistics/rates/": { body: [] },
      "GET /logistics/bookings/": {
        body: [
          bookingDto({ ref: "OLD", created_at: "2026-10-01T00:00:00Z" }),
          bookingDto({ ref: "NEW", created_at: "2026-11-15T00:00:00Z" }),
        ],
      },
      "GET /logistics/carriers/": { body: [] },
    });
    renderCarrier(<CarrierOverview />);
    await screen.findByText("NEW");
    const panel = screen
      .getByText("Recent bookings")
      .closest("div")!.parentElement!;
    const refs = within(panel)
      .getAllByText(/^(OLD|NEW)$/)
      .map(e => e.textContent);
    expect(refs).toEqual(["NEW", "OLD"]);
  });

  it("an error shows '—' and an alert, never a misleading 0", async () => {
    mockApi({
      "GET /logistics/rates/": { status: 403, body: { detail: "Forbidden" } },
      "GET /logistics/bookings/": { body: BOOKINGS },
      "GET /logistics/carriers/": { body: [] },
    });
    renderCarrier(<CarrierOverview />);
    await screen.findByText("B-1");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /access denied/i
    );
    expect(statValue("Published rates")).toBe("—");
    expect(statValue("Rates in review")).toBe("—");
    // Bookings loaded fine and still reconcile.
    expect(statValue("Bookings received")).toBe("3");
  });

  it("shows a loading marker before data arrives, distinct from empty", async () => {
    mockApi({
      "GET /logistics/rates/": [() => new Promise(() => {})],
      "GET /logistics/bookings/": [() => new Promise(() => {})],
      "GET /logistics/carriers/": [() => new Promise(() => {})],
    });
    renderCarrier(<CarrierOverview />);
    expect(statValue("Bookings received")).toBe("…");
    expect(screen.getAllByRole("status").length).toBeGreaterThan(0);
    expect(
      screen.queryByText(/no bookings have been routed/i)
    ).not.toBeInTheDocument();
  });

  it("falls back to a generic title when the carrier record is unavailable", async () => {
    mockApi({
      "GET /logistics/rates/": { body: [] },
      "GET /logistics/bookings/": { body: [] },
      "GET /logistics/carriers/": { status: 500, body: {} },
    });
    renderCarrier(<CarrierOverview />);
    expect(await screen.findByText("Carrier Operations")).toBeInTheDocument();
  });
});
