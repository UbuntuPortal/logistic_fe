import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { bookingDto, mockApi, renderCarrier } from "@/test-utils/carrier";
import { setCarrierSession } from "@/test-utils/next-auth-mock";
import CarrierBookings from "@/components/logistics/carrier/CarrierBookings";

// FE-06 (inbox), FE-07 (accept), FE-08 (reject with reason).

vi.mock("next-auth/react", () => import("@/test-utils/next-auth-mock"));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

beforeEach(() => setCarrierSession());
afterEach(() => vi.unstubAllGlobals());

const REF = "UPE-2026-0001";
const ACCEPT = `POST /logistics/bookings/${REF}/accept/`;
const REJECT = `POST /logistics/bookings/${REF}/reject/`;

const rowFor = async (ref = REF) =>
  (await screen.findByText(ref)).closest("tr")!;

describe("booking inbox (FE-06)", () => {
  it("renders the server's fields: ref, shipper, lane, cargo, net freight, status, stage", async () => {
    mockApi({ "GET /logistics/bookings/": { body: [bookingDto()] } });
    renderCarrier(<CarrierBookings />);
    const row = within(await rowFor());

    expect(row.getByText("Lagos Cocoa Ltd")).toBeInTheDocument();
    expect(row.getByText("Apapa (Lagos) → Rotterdam")).toBeInTheDocument();
    expect(row.getByText(/2 × 40HC/)).toBeInTheDocument();
    expect(row.getByText("Cocoa beans")).toBeInTheDocument();
    expect(row.getByText("$4,000")).toBeInTheDocument();
    expect(row.getByText("CONFIRMED")).toBeInTheDocument();
    expect(row.getByText("Awaiting Carrier")).toBeInTheDocument();
  });

  it("never shows the customer total (it contains Ubuntu's margin)", async () => {
    mockApi({
      "GET /logistics/bookings/": { body: [bookingDto({ total: "9999.00" })] },
    });
    const { container } = renderCarrier(<CarrierBookings />);
    await rowFor();
    expect(container.textContent).not.toMatch(/9,?999/);
  });

  it("shows '—' for a missing shipper rather than inventing one", async () => {
    mockApi({
      "GET /logistics/bookings/": {
        body: [bookingDto({ shipper_name: undefined })],
      },
    });
    renderCarrier(<CarrierBookings />);
    const cells = within(await rowFor()).getAllByRole("cell");
    expect(cells[1]).toHaveTextContent("—");
  });

  it("renders an unknown server status verbatim instead of relabelling it", async () => {
    mockApi({
      "GET /logistics/bookings/": {
        body: [bookingDto({ status: "AWAITING_VGM" })],
      },
    });
    renderCarrier(<CarrierBookings />);
    expect(
      within(await rowFor()).getByText("AWAITING_VGM")
    ).toBeInTheDocument();
  });

  it("shows every row the server returns — no browser-side filtering", async () => {
    mockApi({
      "GET /logistics/bookings/": {
        body: [
          bookingDto(),
          bookingDto({
            ref: "UPE-2026-0002",
            carrier: "other",
            shipper_name: null,
          }),
        ],
      },
    });
    renderCarrier(<CarrierBookings />);
    expect(await screen.findByText("UPE-2026-0002")).toBeInTheDocument();
    expect(screen.getAllByRole("row")).toHaveLength(3);
  });

  it("offers actions only where the server's state permits", async () => {
    mockApi({
      "GET /logistics/bookings/": {
        body: [
          bookingDto({ ref: "B-OPEN", carrier_submission_stage: 1 }),
          bookingDto({
            ref: "B-ACCEPTED",
            status: "LOADED",
            carrier_submission_stage: 2,
          }),
          bookingDto({
            ref: "B-CANCELLED",
            status: "CANCELLED",
            carrier_submission_stage: 0,
          }),
          bookingDto({ ref: "B-DELIVERED", status: "DELIVERED" }),
        ],
      },
    });
    renderCarrier(<CarrierBookings />);
    const actions = async (ref: string) =>
      within(await rowFor(ref)).queryByRole("button", { name: "Accept" });

    expect(await actions("B-OPEN")).toBeInTheDocument();
    expect(await actions("B-ACCEPTED")).not.toBeInTheDocument();
    expect(await actions("B-CANCELLED")).not.toBeInTheDocument();
    expect(await actions("B-DELIVERED")).not.toBeInTheDocument();
  });

  it("shows the recorded rejection reason on a cancelled booking", async () => {
    mockApi({
      "GET /logistics/bookings/": {
        body: [
          bookingDto({
            status: "CANCELLED",
            cancellation_reason: "No space on this sailing",
          }),
        ],
      },
    });
    renderCarrier(<CarrierBookings />);
    expect(
      within(await rowFor()).getByText(/no space on this sailing/i)
    ).toBeInTheDocument();
  });

  it("empty and error states are distinct", async () => {
    mockApi({ "GET /logistics/bookings/": { body: [] } });
    renderCarrier(<CarrierBookings />);
    expect(
      await screen.findByText(/no bookings have been routed/i)
    ).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("a 403 renders an access error, not an empty inbox", async () => {
    mockApi({
      "GET /logistics/bookings/": {
        status: 403,
        body: { detail: "Forbidden" },
      },
    });
    renderCarrier(<CarrierBookings />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /access denied/i
    );
    expect(
      screen.queryByText(/no bookings have been routed/i)
    ).not.toBeInTheDocument();
  });
});

describe("accepting a booking (FE-07)", () => {
  it("sends the tracking number, shows the returned status and tracking ID, and refetches", async () => {
    const accepted = bookingDto({
      status: "LOADED",
      stage: 4,
      stage_label: "Carrier Accepted",
      carrier_submission_stage: 2,
      tracking_id: "MSCUAP4471",
    });
    const api = mockApi({
      "GET /logistics/bookings/": [
        { body: [bookingDto()] },
        { body: [accepted] },
      ],
      [ACCEPT]: { body: accepted },
    });
    renderCarrier(<CarrierBookings />);
    await userEvent.click(
      within(await rowFor()).getByRole("button", { name: "Accept" })
    );

    const dialog = screen.getByRole("dialog");
    await userEvent.type(within(dialog).getByRole("textbox"), "  MSCUAP4471 ");
    await userEvent.click(
      within(dialog).getByRole("button", { name: /accept booking/i })
    );

    await waitFor(() =>
      expect(
        api.callsTo("POST", `/logistics/bookings/${REF}/accept/`)
      ).toHaveLength(1)
    );
    expect(
      api.callsTo("POST", `/logistics/bookings/${REF}/accept/`)[0].body
    ).toEqual({
      tracking_number: "MSCUAP4471",
    });

    const row = within(await rowFor());
    expect(await row.findByText("LOADED")).toBeInTheDocument();
    expect(row.getByText("MSCUAP4471")).toBeInTheDocument();
    expect(row.getByText("Carrier Accepted")).toBeInTheDocument();
    expect(
      row.queryByRole("button", { name: "Accept" })
    ).not.toBeInTheDocument();
    await waitFor(() =>
      expect(api.callsTo("GET", "/logistics/bookings/")).toHaveLength(2)
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("without a tracking number sends an empty body and shows the minted one", async () => {
    const accepted = bookingDto({
      status: "LOADED",
      carrier_submission_stage: 2,
      tracking_id: "TRK-2026-0042",
    });
    const api = mockApi({
      "GET /logistics/bookings/": [
        { body: [bookingDto()] },
        { body: [accepted] },
      ],
      [ACCEPT]: { body: accepted },
    });
    renderCarrier(<CarrierBookings />);
    await userEvent.click(
      within(await rowFor()).getByRole("button", { name: "Accept" })
    );
    await userEvent.click(
      screen.getByRole("button", { name: /accept booking/i })
    );

    expect(await screen.findByText("TRK-2026-0042")).toBeInTheDocument();
    expect(
      api.callsTo("POST", `/logistics/bookings/${REF}/accept/`)[0].body
    ).toEqual({});
  });

  it("a failed accept keeps the row unchanged and the error in the dialog", async () => {
    const api = mockApi({
      "GET /logistics/bookings/": { body: [bookingDto()] },
      [ACCEPT]: {
        status: 400,
        body: { detail: "Booking is not awaiting the carrier." },
      },
    });
    renderCarrier(<CarrierBookings />);
    await userEvent.click(
      within(await rowFor()).getByRole("button", { name: "Accept" })
    );
    await userEvent.click(
      screen.getByRole("button", { name: /accept booking/i })
    );

    const dialog = screen.getByRole("dialog");
    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      "Booking is not awaiting the carrier."
    );
    const row = within(await rowFor());
    expect(row.getByText("CONFIRMED")).toBeInTheDocument();
    expect(row.queryByText("LOADED")).not.toBeInTheDocument();
    expect(api.callsTo("GET", "/logistics/bookings/")).toHaveLength(1);
  });
});

describe("rejecting a booking (FE-08)", () => {
  async function openReject() {
    await userEvent.click(
      within(await rowFor()).getByRole("button", { name: "Reject" })
    );
    const dialog = screen.getByRole("dialog");
    return {
      dialog,
      reason: within(dialog).getByRole("textbox"),
      submit: within(dialog).getByRole("button", { name: /^reject$/i }),
    };
  }

  it("requires a meaningful reason before it can be sent", async () => {
    const api = mockApi({
      "GET /logistics/bookings/": { body: [bookingDto()] },
    });
    renderCarrier(<CarrierBookings />);
    const { reason, submit } = await openReject();

    expect(submit).toBeDisabled();
    await userEvent.type(reason, "   no    ");
    expect(submit).toBeDisabled(); // whitespace does not count
    await userEvent.clear(reason);
    await userEvent.type(reason, "No space on this sailing");
    expect(submit).toBeEnabled();
    expect(api.callsTo("POST", "/logistics/bookings/")).toHaveLength(0);
  });

  it("sends the trimmed reason and renders the returned cancelled booking", async () => {
    const cancelled = bookingDto({
      status: "CANCELLED",
      cancellation_reason: "No space on this sailing",
    });
    const api = mockApi({
      "GET /logistics/bookings/": [
        { body: [bookingDto()] },
        { body: [cancelled] },
      ],
      [REJECT]: { body: cancelled },
    });
    renderCarrier(<CarrierBookings />);
    const { reason, submit } = await openReject();
    await userEvent.type(reason, "  No space on this sailing  ");
    await userEvent.click(submit);

    await waitFor(() =>
      expect(
        api.callsTo("POST", `/logistics/bookings/${REF}/reject/`)
      ).toHaveLength(1)
    );
    expect(
      api.callsTo("POST", `/logistics/bookings/${REF}/reject/`)[0].body
    ).toEqual({
      reason: "No space on this sailing",
    });
    const row = within(await rowFor());
    expect(await row.findByText("CANCELLED")).toBeInTheDocument();
    expect(row.getByText(/no space on this sailing/i)).toBeInTheDocument();
    await waitFor(() =>
      expect(api.callsTo("GET", "/logistics/bookings/")).toHaveLength(2)
    );
  });

  it("a failed reject keeps the dialog and the typed reason, and does not cancel the row", async () => {
    mockApi({
      "GET /logistics/bookings/": { body: [bookingDto()] },
      [REJECT]: {
        status: 400,
        body: { detail: "Cannot reject a delivered booking." },
      },
    });
    renderCarrier(<CarrierBookings />);
    const { dialog, reason, submit } = await openReject();
    await userEvent.type(reason, "No space on this sailing");
    await userEvent.click(submit);

    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      "Cannot reject a delivered booking."
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(reason).toHaveValue("No space on this sailing");
    expect(within(await rowFor()).getByText("CONFIRMED")).toBeInTheDocument();
  });
});
