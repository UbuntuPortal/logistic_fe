import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { bookingDto, mockApi, renderCarrier } from "@/test-utils/carrier";
import { setCarrierSession } from "@/test-utils/next-auth-mock";
import AdminBookings from "@/components/logistics/admin/AdminBookings";

// ADM-10: the admin booking list is filtered by the server.

vi.mock("next-auth/react", () => import("@/test-utils/next-auth-mock"));

beforeEach(() => setCarrierSession({ role: "admin", carrierId: null }));
afterEach(() => vi.unstubAllGlobals());

const A = bookingDto({ ref: "UPE-A", total: "2805.00" });
const B = bookingDto({
  ref: "UPE-B",
  status: "AWAITING PAYMENT",
  payment_status: "unpaid",
  carrier_name: "Maersk",
});

const queryOf = (path: string) =>
  Object.fromEntries(new URLSearchParams(path.split("?")[1] ?? ""));

describe("admin bookings list", () => {
  it("renders the server's rows, amounts and statuses as sent", async () => {
    mockApi({ "GET /logistics/bookings/": { body: [A, B] } });
    renderCarrier(<AdminBookings />);
    expect(await screen.findByText("UPE-A")).toBeInTheDocument();
    expect(screen.getByText("UPE-B")).toBeInTheDocument();
    expect(screen.getByText("$2,805.00")).toBeInTheDocument();
    const table = within(screen.getByRole("table"));
    expect(table.getByText("AWAITING PAYMENT")).toBeInTheDocument();
    expect(table.getByText("unpaid")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /open/i })[0]).toHaveAttribute(
      "href",
      "/admin/bookings/UPE-A"
    );
  });

  it("accepts a paginated envelope too", async () => {
    mockApi({ "GET /logistics/bookings/": { body: { results: [A] } } });
    renderCarrier(<AdminBookings />);
    expect(await screen.findByText("UPE-A")).toBeInTheDocument();
  });

  it("sends search, status and mode to the server", async () => {
    const api = mockApi({ "GET /logistics/bookings/": { body: [A] } });
    renderCarrier(<AdminBookings />);
    await screen.findByText("UPE-A");

    await userEvent.selectOptions(
      screen.getByLabelText("Status"),
      "AWAITING PAYMENT"
    );
    await userEvent.selectOptions(screen.getByLabelText("Mode"), "Air");
    await userEvent.type(screen.getByLabelText("Search bookings"), "maersk");

    await waitFor(() => {
      const last = api.callsTo("GET", "/logistics/bookings/").at(-1)!;
      expect(queryOf(last.path)).toEqual({
        q: "maersk",
        status: "AWAITING PAYMENT",
        mode: "Air",
      });
    });
  });

  it("debounces search instead of querying per keystroke", async () => {
    const api = mockApi({ "GET /logistics/bookings/": { body: [A] } });
    renderCarrier(<AdminBookings />);
    await screen.findByText("UPE-A");
    await userEvent.type(screen.getByLabelText("Search bookings"), "lagos");
    await waitFor(() =>
      expect(api.callsTo("GET", "/logistics/bookings/?q=lagos")).toHaveLength(1)
    );
    const partial = api
      .callsTo("GET", "/logistics/bookings/?q=")
      .filter(c => queryOf(c.path).q !== "lagos");
    expect(partial).toHaveLength(0);
  });

  it("does not filter in the browser: the server's answer is what shows", async () => {
    // The server matched "maersk" on a field the row doesn't display; the
    // screen must still show the row rather than second-guess it.
    mockApi({
      "GET /logistics/bookings/": { body: [A, B] },
      "GET /logistics/bookings/?q=maersk": { body: [A] },
    });
    renderCarrier(<AdminBookings />);
    await screen.findByText("UPE-B");
    await userEvent.type(screen.getByLabelText("Search bookings"), "maersk");
    await waitFor(() =>
      expect(screen.queryByText("UPE-B")).not.toBeInTheDocument()
    );
    expect(screen.getByText("UPE-A")).toBeInTheDocument();
  });

  it("distinguishes an empty platform from an empty filter", async () => {
    mockApi({
      "GET /logistics/bookings/": { body: [] },
      "GET /logistics/bookings/?status=DELIVERED": { body: [] },
    });
    renderCarrier(<AdminBookings />);
    expect(
      await screen.findByText("No bookings on the platform yet.")
    ).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText("Status"), "DELIVERED");
    expect(
      await screen.findByText("No bookings match these filters.")
    ).toBeInTheDocument();
  });

  it("shows a load failure as an error, never as sample rows", async () => {
    mockApi({
      "GET /logistics/bookings/": { status: 400, body: { detail: "Bad q" } },
    });
    renderCarrier(<AdminBookings />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Bad q");
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("shows access denied on 403", async () => {
    mockApi({
      "GET /logistics/bookings/": { status: 403, body: { detail: "No" } },
    });
    renderCarrier(<AdminBookings />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /access denied/i
    );
  });

  it("does not load for a non-admin session", async () => {
    setCarrierSession({ role: "carrier" });
    const api = mockApi({ "GET /logistics/bookings/": { body: [A] } });
    renderCarrier(<AdminBookings />);
    await new Promise(r => setTimeout(r, 50));
    expect(api.calls).toHaveLength(0);
  });
});
