import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { mockApi, notificationDto, renderCarrier } from "@/test-utils/carrier";
import { setCarrierSession } from "@/test-utils/next-auth-mock";
import CarrierNotificationsPage, {
  CarrierNotificationBell,
} from "@/components/logistics/carrier/CarrierNotifications";
import { NOTIFICATION_POLL_MS } from "@/lib/logistics/carrier/queries";

// FE-09 — server notifications, read state and unread count.

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  usePathname: () => "/carrier/notifications",
}));
vi.mock("next-auth/react", () => import("@/test-utils/next-auth-mock"));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

beforeEach(() => setCarrierSession());
afterEach(() => vi.unstubAllGlobals());

const FEED = "GET /logistics/notifications/";
const feed = (unread: number, results = [notificationDto()]) => ({
  body: { unread, results },
});

describe("notification inbox page", () => {
  it("lists the server's notifications with the server's unread count", async () => {
    mockApi({
      [FEED]: feed(2, [
        notificationDto(),
        notificationDto({ id: "N-2", title: "Rate approved", read: true }),
      ]),
    });
    renderCarrier(<CarrierNotificationsPage />);
    expect(
      await screen.findByText("New booking UPE-2026-0001")
    ).toBeInTheDocument();
    expect(screen.getByText("Rate approved")).toBeInTheDocument();
    // The count is the server's `unread`, not a local tally of the list.
    expect(screen.getByText(/^2 unread/)).toBeInTheDocument();
  });

  it("does not promise realtime delivery", async () => {
    mockApi({ [FEED]: feed(0, []) });
    renderCarrier(<CarrierNotificationsPage />);
    expect(
      await screen.findByText(/refreshes every minute/i)
    ).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/real-?time|live updates/i);
  });

  it("opening an unread notification marks it read on the server and updates the count", async () => {
    const api = mockApi({
      [FEED]: [feed(1), feed(0, [notificationDto({ read: true })])],
      "POST /logistics/notifications/N-1/read/": {
        body: notificationDto({ read: true }),
      },
    });
    renderCarrier(<CarrierNotificationsPage />);
    await userEvent.click(await screen.findByText("New booking UPE-2026-0001"));

    await waitFor(() =>
      expect(
        api.callsTo("POST", "/logistics/notifications/N-1/read/")
      ).toHaveLength(1)
    );
    expect(await screen.findByText(/^0 unread/)).toBeInTheDocument();
    expect(push).toHaveBeenCalledWith("/carrier/bookings");
    await waitFor(() =>
      expect(api.callsTo("GET", "/logistics/notifications/")).toHaveLength(2)
    );
  });

  it("opening an already-read notification does not call the API again", async () => {
    const api = mockApi({ [FEED]: feed(0, [notificationDto({ read: true })]) });
    renderCarrier(<CarrierNotificationsPage />);
    await userEvent.click(await screen.findByText("New booking UPE-2026-0001"));
    expect(api.callsTo("POST", "/logistics/notifications/")).toHaveLength(0);
  });

  it("ignores off-site links in notification data", async () => {
    mockApi({
      [FEED]: feed(0, [
        notificationDto({ read: true, href: "https://evil.example/phish" }),
        notificationDto({
          id: "N-2",
          title: "Protocol-relative",
          read: true,
          href: "//evil.example",
        }),
      ]),
    });
    renderCarrier(<CarrierNotificationsPage />);
    await userEvent.click(await screen.findByText("New booking UPE-2026-0001"));
    await userEvent.click(screen.getByText("Protocol-relative"));
    expect(push).not.toHaveBeenCalled();
  });

  it("mark all read posts once and refreshes from the server", async () => {
    const api = mockApi({
      [FEED]: [feed(3), feed(0, [notificationDto({ read: true })])],
      "POST /logistics/notifications/read-all/": { body: { marked_read: 3 } },
    });
    renderCarrier(<CarrierNotificationsPage />);
    await screen.findByText(/^3 unread/);

    await userEvent.click(
      screen.getByRole("button", { name: /mark all read/i })
    );

    expect(await screen.findByText(/^0 unread/)).toBeInTheDocument();
    expect(
      api.callsTo("POST", "/logistics/notifications/read-all/")
    ).toHaveLength(1);
    expect(
      screen.getByRole("button", { name: /mark all read/i })
    ).toBeDisabled();
  });

  it("a failed mark-read does not pretend the notification was read", async () => {
    const { toast } = await import("sonner");
    mockApi({
      [FEED]: feed(1),
      "POST /logistics/notifications/N-1/read/": {
        status: 500,
        body: { detail: "boom" },
      },
    });
    renderCarrier(<CarrierNotificationsPage />);
    await userEvent.click(await screen.findByText("New booking UPE-2026-0001"));

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("boom"));
    expect(screen.getByText(/^1 unread/)).toBeInTheDocument();
  });

  it("empty, loading and error states are distinct", async () => {
    mockApi({ [FEED]: feed(0, []) });
    renderCarrier(<CarrierNotificationsPage />);
    expect(screen.getByRole("status")).toHaveTextContent(
      /loading notifications/i
    );
    expect(
      await screen.findByText(/no notifications yet/i)
    ).toBeInTheDocument();
  });

  it("a 403 shows an access error", async () => {
    mockApi({ [FEED]: { status: 403, body: { detail: "Forbidden" } } });
    renderCarrier(<CarrierNotificationsPage />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /access denied/i
    );
  });
});

describe("notification bell", () => {
  it("shows the server's unread count", async () => {
    mockApi({ [FEED]: feed(4) });
    renderCarrier(<CarrierNotificationBell />);
    expect(
      await screen.findByRole("button", { name: "Notifications, 4 unread" })
    ).toHaveTextContent("4");
  });

  it("caps the badge at 9+", async () => {
    mockApi({ [FEED]: feed(23) });
    renderCarrier(<CarrierNotificationBell />);
    expect(
      await screen.findByRole("button", { name: "Notifications, 23 unread" })
    ).toHaveTextContent("9+");
  });

  it("shows no badge (and no fake count) when nothing is unread", async () => {
    mockApi({ [FEED]: feed(0, []) });
    renderCarrier(<CarrierNotificationBell />);
    const bell = await screen.findByRole("button", {
      name: "Notifications, 0 unread",
    });
    expect(bell.textContent).toBe("");
  });

  it("opens to the recent notifications", async () => {
    mockApi({ [FEED]: feed(1) });
    renderCarrier(<CarrierNotificationBell />);
    await userEvent.click(
      await screen.findByRole("button", { name: /1 unread/ })
    );
    const menu = await screen.findByRole("menu");
    expect(
      within(menu).getByText("New booking UPE-2026-0001")
    ).toBeInTheDocument();
    expect(within(menu).getByText("View all")).toBeInTheDocument();
  });

  it("polls at a modest interval", () => {
    expect(NOTIFICATION_POLL_MS).toBeGreaterThanOrEqual(30_000);
    expect(NOTIFICATION_POLL_MS).toBeLessThanOrEqual(5 * 60_000);
  });
});
