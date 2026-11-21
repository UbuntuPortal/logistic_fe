import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, screen, within } from "@testing-library/react";
import {
  mockApi,
  notificationDto,
  rateDto,
  renderCarrier,
} from "@/test-utils/carrier";
import { setCarrierSession } from "@/test-utils/next-auth-mock";
import AdminOverview from "@/components/logistics/admin/AdminOverview";

// ADM-01: every dashboard figure is the server's.

vi.mock("next-auth/react", () => import("@/test-utils/next-auth-mock"));

const asAdmin = () => setCarrierSession({ role: "admin", carrierId: null });
beforeEach(asAdmin);
afterEach(() => vi.unstubAllGlobals());

const kpi = (label: string) =>
  screen.getByText(label).previousElementSibling!.textContent;

const METRICS = {
  total_bookings: 128,
  active_carriers: 7,
  pending_review: 3,
  revenue_month: "18450.50",
};

const routes = (over: Record<string, unknown> = {}) => ({
  "GET /logistics/admin/metrics": { body: METRICS },
  "GET /logistics/notifications/": { body: { unread: 0, results: [] } },
  "GET /logistics/rates/": { body: [] },
  ...(over as Record<string, never>),
});

describe("admin KPIs", () => {
  it("shows the metrics endpoint's figures, revenue as the server's markup total", async () => {
    mockApi(routes());
    renderCarrier(<AdminOverview />);
    await vi.waitFor(() => expect(kpi("Total Bookings")).toBe("128"));
    expect(kpi("Revenue This Month")).toBe("$18,451");
    expect(kpi("Active Carriers")).toBe("7");
    expect(kpi("Pending Review")).toBe("3");
    expect(screen.getByText("Action required")).toBeInTheDocument();
  });

  it("calls the metrics endpoint, not a booking list, for totals", async () => {
    const api = mockApi(routes());
    renderCarrier(<AdminOverview />);
    await vi.waitFor(() => expect(kpi("Total Bookings")).toBe("128"));
    expect(api.callsTo("GET", "/logistics/admin/metrics")).toHaveLength(1);
    expect(api.callsTo("GET", "/logistics/bookings/")).toHaveLength(0);
  });

  it("a failed metrics call shows '—' and an alert, never seeded totals or 0", async () => {
    mockApi(
      routes({
        "GET /logistics/admin/metrics": [
          { status: 500, body: {} },
          { status: 500, body: {} },
        ],
      })
    );
    renderCarrier(<AdminOverview />);
    expect(
      await screen.findByRole("alert", {}, { timeout: 5000 })
    ).toBeInTheDocument();
    for (const l of [
      "Total Bookings",
      "Revenue This Month",
      "Active Carriers",
      "Pending Review",
    ])
      expect(kpi(l)).toBe("—");
  });

  it("a 403 says access denied without a retry", async () => {
    mockApi(
      routes({
        "GET /logistics/admin/metrics": {
          status: 403,
          body: { detail: "Forbidden" },
        },
      })
    );
    renderCarrier(<AdminOverview />);
    const alerts = await screen.findAllByRole("alert");
    expect(alerts[0]).toHaveTextContent(/access denied/i);
    expect(within(alerts[0]).queryByRole("button")).not.toBeInTheDocument();
  });

  it("shows '…' while loading", () => {
    mockApi(
      routes({ "GET /logistics/admin/metrics": [() => new Promise(() => {})] })
    );
    renderCarrier(<AdminOverview />);
    expect(kpi("Total Bookings")).toBe("…");
  });

  it("makes no request for a non-admin session", async () => {
    setCarrierSession({ role: "carrier" });
    const api = mockApi(routes());
    renderCarrier(<AdminOverview />);
    await act(() => new Promise(r => setTimeout(r, 50)));
    expect(api.calls).toHaveLength(0);
  });
});

describe("activity and markup queue", () => {
  it("recent activity is the notification feed; off-site links are not followed", async () => {
    mockApi(
      routes({
        "GET /logistics/notifications/": {
          body: {
            unread: 1,
            results: [
              notificationDto({
                id: "n1",
                title: "Rate R-9 submitted",
                href: "/admin/rates",
              }),
              notificationDto({
                id: "n2",
                title: "Phish",
                href: "https://evil.test",
              }),
            ],
          },
        },
      })
    );
    renderCarrier(<AdminOverview />);
    const link = (await screen.findByText("Rate R-9 submitted")).closest("a")!;
    expect(link).toHaveAttribute("href", "/admin/rates");
    expect(screen.getByText("Phish").closest("a")).toHaveAttribute(
      "href",
      "/admin/notifications"
    );
  });

  it("the markup queue lists the server's approved rates without markup", async () => {
    const api = mockApi(
      routes({
        "GET /logistics/rates/": {
          body: [
            rateDto({
              id: "R-A",
              status: "approved",
              markup_applied: false,
              published: false,
            }),
            rateDto({
              id: "R-B",
              status: "approved",
              markup_applied: true,
              published: false,
            }),
          ],
        },
      })
    );
    renderCarrier(<AdminOverview />);
    expect(await screen.findByText("R-A")).toBeInTheDocument();
    expect(screen.queryByText("R-B")).not.toBeInTheDocument();
    expect(api.callsTo("GET", "/logistics/rates/")[0].path).toBe(
      "/logistics/rates/?status=approved"
    );
  });
});
