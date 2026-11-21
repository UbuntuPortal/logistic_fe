import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import {
  bookingDto,
  mockApi,
  renderCarrier,
  type Handler,
} from "@/test-utils/carrier";
import { setCarrierSession } from "@/test-utils/next-auth-mock";
import AdminBookingDetail from "@/components/logistics/admin/AdminBookingDetail";

// ADM-10 … ADM-13: one booking for the operator — named actions, carrier
// submission, MBL and documents, all on server state.

vi.mock("next-auth/react", () => import("@/test-utils/next-auth-mock"));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

beforeEach(() => {
  setCarrierSession({ role: "admin", carrierId: null });
  vi.mocked(toast.error).mockClear();
  vi.mocked(toast.success).mockClear();
});
afterEach(() => vi.unstubAllGlobals());

const REF = "UPE-2026-0001";
const BASE = `/logistics/bookings/${REF}`;

const DETAIL = bookingDto({
  ref: REF,
  status: "CONFIRMED",
  stage_label: "Payment Received",
  payment_status: "paid",
  carrier_submission_stage: 1,
  markup_amount: "300.00",
  total: "2805.00",
  ...({
    ubuntu_earns: "300.00",
    carrier_receives: "2000.00",
    stage_history: [
      {
        stage: 4,
        stage_label: "Payment Received",
        note: "Payment recorded",
        at: "2026-11-16T10:05:00Z",
        by: "buyer@test.com",
      },
    ],
  } as object),
});

const HUB = {
  booking_ref: REF,
  unlocked: true,
  sequence: ["VGM", "SI", "HBL", "EIR"],
  documents: [
    {
      doc_type: "VGM",
      doc_number: "VGM-1",
      status: "complete",
      pdf_url: "/media/x.pdf",
      version: 1,
    },
    {
      doc_type: "SI",
      doc_number: null,
      status: "locked",
      pdf_url: null,
      version: 2,
    },
    { doc_type: "HBL", status: "missing" },
  ],
};

function api(extra: Record<string, Handler | Handler[]> = {}) {
  return mockApi({
    [`GET ${BASE}/`]: { body: DETAIL },
    [`GET ${BASE}/documents/`]: { body: HUB },
    [`GET ${BASE}/submission-route/`]: { body: { route: "inttra" } },
    ...extra,
  });
}

const render = () => renderCarrier(<AdminBookingDetail bookingRef={REF} />);
const dialog = () => screen.findByRole("dialog");

describe("booking detail renders server state", () => {
  it("shows the server's status, stage, amounts and history", async () => {
    api();
    render();
    expect(await screen.findByText(REF)).toBeInTheDocument();
    expect(screen.getByText("CONFIRMED")).toBeInTheDocument();
    expect(screen.getAllByText(/Payment Received/).length).toBeGreaterThan(0);
    expect(screen.getByText("$2,805.00")).toBeInTheDocument();
    // Markup is the server's markup_amount (300), not base 4000 × 12.5% = 500
    // recomputed here.
    const markupRow = screen.getByText("Markup (12.5%)").parentElement!;
    expect(markupRow).toHaveTextContent("$300.00");
    expect(screen.queryByText("$500.00")).not.toBeInTheDocument();
    expect(screen.getByText("$2,000.00")).toBeInTheDocument();
    expect(screen.getByText("Payment recorded")).toBeInTheDocument();
  });

  it("shows a load failure with retry, not a fake booking", async () => {
    api({ [`GET ${BASE}/`]: { status: 404, body: { detail: "Not found." } } });
    render();
    expect(await screen.findByRole("alert")).toHaveTextContent("Not found.");
    expect(
      screen.queryByRole("button", { name: /accept/i })
    ).not.toBeInTheDocument();
  });

  it("never offers a stage control", async () => {
    const m = api();
    render();
    await screen.findByText(REF);
    expect(screen.queryByText(/advance|next stage/i)).not.toBeInTheDocument();
    expect(m.callsTo("POST", `${BASE}/advance-stage`)).toHaveLength(0);
  });
});

describe("ADM-12 named actions", () => {
  it("accepts with a tracking number and renders the server's answer", async () => {
    const accepted = {
      ...DETAIL,
      status: "LOADED",
      stage_label: "Carrier Accepted",
      carrier_submission_stage: 2,
      tracking_id: "MSCU123",
    };
    const m = api({
      [`POST ${BASE}/accept/`]: { body: accepted },
      [`GET ${BASE}/`]: [{ body: DETAIL }, { body: accepted }],
    });
    render();
    await userEvent.click(
      await screen.findByRole("button", { name: "Accept" })
    );
    const d = within(await dialog());
    await userEvent.type(d.getByRole("textbox"), "  MSCU123 ");
    await userEvent.click(d.getByRole("button", { name: "Accept booking" }));

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    );
    expect(m.callsTo("POST", `${BASE}/accept/`)[0].body).toEqual({
      tracking_number: "MSCU123",
    });
    expect(await screen.findByText("LOADED")).toBeInTheDocument();
    expect(screen.getByText("MSCU123")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Accept" })).toBeDisabled();
  });

  it("accepts with no body when no tracking number is typed", async () => {
    const m = api({ [`POST ${BASE}/accept/`]: { body: DETAIL } });
    render();
    await userEvent.click(
      await screen.findByRole("button", { name: "Accept" })
    );
    await userEvent.click(
      within(await dialog()).getByRole("button", { name: "Accept booking" })
    );
    await waitFor(() =>
      expect(m.callsTo("POST", `${BASE}/accept/`)).toHaveLength(1)
    );
    expect(m.callsTo("POST", `${BASE}/accept/`)[0].body).toBeUndefined();
  });

  it("a refused reject keeps the dialog, the reason and the booking as it was", async () => {
    const m = api({
      [`POST ${BASE}/reject/`]: {
        status: 400,
        body: { detail: "Cannot reject a delivered booking." },
      },
    });
    render();
    await userEvent.click(
      await screen.findByRole("button", { name: "Reject" })
    );
    const d = within(await dialog());
    await userEvent.type(d.getByRole("textbox"), "No space");
    await userEvent.click(d.getByRole("button", { name: "Reject booking" }));

    expect(await d.findByRole("alert")).toHaveTextContent(
      "Cannot reject a delivered booking."
    );
    expect(d.getByRole("textbox")).toHaveValue("No space");
    expect(m.callsTo("POST", `${BASE}/reject/`)[0].body).toEqual({
      reason: "No space",
    });
    expect(screen.getByText("CONFIRMED")).toBeInTheDocument();
  });

  it("cancels with an optional reason", async () => {
    const cancelled = {
      ...DETAIL,
      status: "CANCELLED",
      cancellation_reason: "Duplicate",
    };
    const m = api({
      [`POST ${BASE}/cancel/`]: { body: cancelled },
      [`GET ${BASE}/`]: [{ body: DETAIL }, { body: cancelled }],
    });
    render();
    await userEvent.click(
      await screen.findByRole("button", { name: "Cancel" })
    );
    const d = within(await dialog());
    await userEvent.type(d.getByRole("textbox"), "Duplicate");
    await userEvent.click(d.getByRole("button", { name: "Cancel booking" }));
    await waitFor(() =>
      expect(m.callsTo("POST", `${BASE}/cancel/`)[0]?.body).toEqual({
        reason: "Duplicate",
      })
    );
    expect(await screen.findByText("Cancelled: Duplicate")).toBeInTheDocument();
    for (const name of ["Accept", "Reject", "Cancel"])
      expect(screen.getByRole("button", { name })).toBeDisabled();
  });

  it("offers no actions on a delivered booking", async () => {
    api({ [`GET ${BASE}/`]: { body: { ...DETAIL, status: "DELIVERED" } } });
    render();
    await screen.findByText("DELIVERED");
    for (const name of ["Accept", "Reject", "Cancel"])
      expect(screen.getByRole("button", { name })).toBeDisabled();
  });
});

describe("ADM-11 carrier submission", () => {
  it("is gated on payment: unpaid bookings can't be sent, and no route is looked up", async () => {
    const m = api({
      [`GET ${BASE}/`]: {
        body: {
          ...DETAIL,
          status: "AWAITING PAYMENT",
          payment_status: "unpaid",
        },
      },
    });
    render();
    expect(
      await screen.findByText("Available once the booking is paid.")
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /send/i })
    ).not.toBeInTheDocument();
    expect(m.callsTo("GET", `${BASE}/submission-route`)).toHaveLength(0);
  });

  it("shows the route and a successful outcome with the carrier reference", async () => {
    const m = api({
      [`POST ${BASE}/carrier-submission/`]: {
        body: { success: true, route: "inttra", carrier_reference: "INT-99" },
      },
    });
    render();
    expect(await screen.findByText(/Goes out via INTTRA/)).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Submission note"), "rush");
    await userEvent.click(screen.getByRole("button", { name: /send/i }));
    expect(
      await screen.findByText("Sent via INTTRA · carrier ref INT-99.")
    ).toBeInTheDocument();
    expect(m.callsTo("POST", `${BASE}/carrier-submission/`)[0].body).toEqual({
      route: "inttra",
      note: "rush",
    });
  });

  it("keeps a 200 failure visible, with needs_setup, and never retries", async () => {
    const m = api({
      [`POST ${BASE}/carrier-submission/`]: {
        body: {
          success: false,
          route: "api",
          needs_setup: true,
          error: "No API credentials",
        },
      },
    });
    render();
    await userEvent.click(await screen.findByRole("button", { name: /send/i }));
    const alert = await screen.findByText(/Not sent via Carrier API/);
    expect(alert).toHaveTextContent("No API credentials");
    expect(alert).toHaveTextContent(/integration needs setting up/);
    await new Promise(r => setTimeout(r, 100));
    expect(m.callsTo("POST", `${BASE}/carrier-submission/`)).toHaveLength(1);
  });

  it("keeps an HTTP failure visible and sends exactly once", async () => {
    const m = api({
      [`POST ${BASE}/carrier-submission/`]: {
        status: 502,
        body: { detail: "Carrier gateway down" },
      },
    });
    render();
    await userEvent.click(await screen.findByRole("button", { name: /send/i }));
    expect(await screen.findByText("Carrier gateway down")).toBeInTheDocument();
    await new Promise(r => setTimeout(r, 100));
    expect(m.callsTo("POST", `${BASE}/carrier-submission/`)).toHaveLength(1);
  });
});

describe("MBL", () => {
  it("records the MBL and shows a refusal inline", async () => {
    const m = api({
      [`POST ${BASE}/mbl/`]: [
        { status: 400, body: { mbl_number: ["Invalid format."] } },
        { body: { ...DETAIL, mbl_number: "MBL-1" } },
      ],
    });
    render();
    const field = await screen.findByLabelText("MBL number");
    await userEvent.type(field, "bad");
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText(/Invalid format/)).toBeInTheDocument();
    expect(field).toHaveValue("bad");
    expect(m.callsTo("POST", `${BASE}/mbl/`)[0].body).toEqual({
      mbl_number: "bad",
    });
  });
});

describe("ADM-13 documents", () => {
  it("offers download only for issued documents, via the PDF proxy", async () => {
    api();
    render();
    const vgm = within(
      (await screen.findByText("VGM-1", { exact: false })).closest(
        "div.rounded-2xl"
      )!
    );
    expect(vgm.getByRole("link", { name: /download/i })).toHaveAttribute(
      "href",
      `/api/logistics/bookings/${REF}/documents/vgm/pdf`
    );
    // Locked: release, no download. Missing: issue, no download.
    const si = within(
      screen
        .getByText("Shipping Instructions", { exact: false })
        .closest("div.rounded-2xl")!
    );
    expect(
      si.queryByRole("link", { name: /download/i })
    ).not.toBeInTheDocument();
    expect(si.getByRole("button", { name: /release/i })).toBeInTheDocument();
    const hbl = within(
      screen.getByText("House Bill of Lading").closest("div.rounded-2xl")!
    );
    expect(
      hbl.queryByRole("link", { name: /download/i })
    ).not.toBeInTheDocument();
    expect(hbl.getByRole("button", { name: "Issue" })).toBeInTheDocument();
  });

  it("releases through /release/ and refetches the hub", async () => {
    const released = {
      ...HUB,
      documents: [
        HUB.documents[0],
        { ...HUB.documents[1], status: "missing" },
        HUB.documents[2],
      ],
    };
    const m = api({
      [`POST ${BASE}/documents/si/release/`]: {
        body: { doc_type: "SI", status: "missing" },
      },
      [`GET ${BASE}/documents/`]: [{ body: HUB }, { body: released }],
    });
    render();
    await userEvent.click(
      await screen.findByRole("button", { name: /release/i })
    );
    await waitFor(() =>
      expect(m.callsTo("POST", `${BASE}/documents/si/release/`)).toHaveLength(1)
    );
    await waitFor(() =>
      expect(
        screen.queryByRole("button", { name: /release/i })
      ).not.toBeInTheDocument()
    );
  });

  it("surfaces an order refusal verbatim and leaves the document unchanged", async () => {
    api({
      [`POST ${BASE}/documents/hbl/`]: {
        status: 400,
        body: {
          detail:
            "SI must be completed before HBL (order: VGM -> SI -> HBL -> EIR).",
        },
      },
    });
    render();
    await userEvent.click(await screen.findByRole("button", { name: "Issue" }));
    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        expect.stringContaining("SI must be completed before HBL")
      )
    );
    expect(screen.getByRole("button", { name: "Issue" })).toBeInTheDocument();
  });

  it("shows the server's payment lock", async () => {
    api({ [`GET ${BASE}/documents/`]: { body: { ...HUB, unlocked: false } } });
    render();
    expect(
      await screen.findByText(
        /unlock for the customer once the booking is paid/
      )
    ).toBeInTheDocument();
  });
});
