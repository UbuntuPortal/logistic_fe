import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClientProvider } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  makeQueryClient,
  mockApi,
  notificationDto,
  renderCarrier,
} from "@/test-utils/carrier";
import { setCarrierSession } from "@/test-utils/next-auth-mock";
import AdminNotifications from "@/components/logistics/admin/AdminNotifications";
import { NotificationBell } from "@/components/logistics/common/NotificationBell";

// ADM-02: the admin inbox and header bell read the API; the unread count
// changes only after the server confirms.

const router = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => router,
  usePathname: () => "/admin/notifications",
}));
vi.mock("next-auth/react", () => import("@/test-utils/next-auth-mock"));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

beforeEach(() => {
  setCarrierSession({ role: "admin", carrierId: null });
  router.push.mockClear();
  vi.mocked(toast.error).mockClear();
});
afterEach(() => vi.unstubAllGlobals());

const FEED = {
  unread: 2,
  results: [
    notificationDto({
      id: "n1",
      kind: "rate_submitted",
      title: "Rate submitted",
      href: "/admin/rates",
    }),
    notificationDto({
      id: "n2",
      kind: "something_new",
      title: "Unknown kind",
      href: null,
    }),
    notificationDto({
      id: "n3",
      title: "Old news",
      read: true,
      href: "https://evil.test",
    }),
  ],
};

describe("admin notification center", () => {
  it("renders the server's feed and unread count", async () => {
    mockApi({ "GET /logistics/notifications/": { body: FEED } });
    renderCarrier(<AdminNotifications />);
    expect(await screen.findByText("Rate submitted")).toBeInTheDocument();
    expect(screen.getByText("2 unread")).toBeInTheDocument();
    expect(screen.getByText("Unknown kind")).toBeInTheDocument();
  });

  it("opening an item marks it read on the server, then follows its in-app link", async () => {
    const api = mockApi({
      "GET /logistics/notifications/": [
        { body: FEED },
        { body: { ...FEED, unread: 1 } },
      ],
      "POST /logistics/notifications/n1/read/": {
        body: { ...FEED.results[0], read: true },
      },
    });
    renderCarrier(<AdminNotifications />);
    await userEvent.click(await screen.findByText("Rate submitted"));
    await waitFor(() =>
      expect(
        api.callsTo("POST", "/logistics/notifications/n1/read/")
      ).toHaveLength(1)
    );
    expect(router.push).toHaveBeenCalledWith("/admin/rates");
    expect(await screen.findByText("1 unread")).toBeInTheDocument();
  });

  it("an already-read item sends no read call; an off-site link is not followed", async () => {
    const api = mockApi({ "GET /logistics/notifications/": { body: FEED } });
    renderCarrier(<AdminNotifications />);
    await userEvent.click(await screen.findByText("Old news"));
    expect(api.callsTo("POST", "/logistics/notifications/")).toHaveLength(0);
    expect(router.push).not.toHaveBeenCalled();
  });

  it("mark all read calls read-all and refetches", async () => {
    const api = mockApi({
      "GET /logistics/notifications/": [
        { body: FEED },
        {
          body: {
            unread: 0,
            results: FEED.results.map(n => ({ ...n, read: true })),
          },
        },
      ],
      "POST /logistics/notifications/read-all/": { body: { marked_read: 2 } },
    });
    renderCarrier(<AdminNotifications />);
    await userEvent.click(
      await screen.findByRole("button", { name: /mark all read/i })
    );
    expect(await screen.findByText("0 unread")).toBeInTheDocument();
    expect(
      api.callsTo("POST", "/logistics/notifications/read-all/")
    ).toHaveLength(1);
    expect(
      screen.getByRole("button", { name: /mark all read/i })
    ).toBeDisabled();
  });

  it("a failed mark-read keeps the count and reports the error", async () => {
    mockApi({
      "GET /logistics/notifications/": { body: FEED },
      "POST /logistics/notifications/n1/read/": { status: 500, body: {} },
    });
    renderCarrier(<AdminNotifications />);
    await userEvent.click(await screen.findByText("Rate submitted"));
    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(screen.getByText("2 unread")).toBeInTheDocument();
  });

  it("a load failure is an alert, not an empty inbox", async () => {
    mockApi({
      "GET /logistics/notifications/": { status: 403, body: { detail: "no" } },
    });
    renderCarrier(<AdminNotifications />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /access denied/i
    );
    expect(screen.queryByText(/no notifications yet/i)).not.toBeInTheDocument();
  });

  it("loads nothing for a non-admin session", async () => {
    setCarrierSession({ role: "freight_forwarder", carrierId: null });
    const api = mockApi({ "GET /logistics/notifications/": { body: FEED } });
    renderCarrier(<AdminNotifications />);
    await act(() => new Promise(r => setTimeout(r, 50)));
    expect(api.calls).toHaveLength(0);
  });
});

describe("admin header bell", () => {
  const renderBell = (enabled = true) =>
    render(
      <QueryClientProvider client={makeQueryClient()}>
        <NotificationBell enabled={enabled} inboxHref="/admin/notifications" />
      </QueryClientProvider>
    );

  it("shows the server's unread count, not a placeholder", async () => {
    mockApi({
      "GET /logistics/notifications/": { body: { ...FEED, unread: 12 } },
    });
    renderBell();
    expect(
      await screen.findByRole("button", { name: "Notifications, 12 unread" })
    ).toHaveTextContent("9+");
  });

  it("shows no badge at zero and fetches nothing when disabled", async () => {
    const api = mockApi({ "GET /logistics/notifications/": { body: FEED } });
    renderBell(false);
    await act(() => new Promise(r => setTimeout(r, 50)));
    expect(api.calls).toHaveLength(0);
    expect(
      screen.getByRole("button", { name: "Notifications, 0 unread" })
    ).toHaveTextContent("");
  });
});
