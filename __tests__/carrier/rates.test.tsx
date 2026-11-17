import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  CARRIER_ID,
  mockApi,
  rateDto,
  renderCarrier,
} from "@/test-utils/carrier";
import { setCarrierSession } from "@/test-utils/next-auth-mock";
import CarrierRates from "@/components/logistics/carrier/CarrierRates";

// FE-04 (load own rates) and FE-05 (submit a manual rate).

vi.mock("next-auth/react", () => import("@/test-utils/next-auth-mock"));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const PROFILE = { id: CARRIER_ID, name: "MSC", stage: "live" };

beforeEach(() => setCarrierSession());
afterEach(() => vi.unstubAllGlobals());

const table = () => screen.getByRole("table");

describe("loading the carrier's rates (FE-04)", () => {
  it("renders the server's rows: lane, equipment, own base rate, transit, status", async () => {
    mockApi({
      "GET /logistics/rates/": { body: [rateDto()] },
      "GET /logistics/carriers/": { body: [PROFILE] },
    });
    renderCarrier(<CarrierRates />);

    const row = (await screen.findByText("Apapa (Lagos) → Rotterdam")).closest(
      "tr"
    )!;
    const cells = within(row);
    expect(cells.getByText("NGAPP → NLRTM")).toBeInTheDocument();
    expect(cells.getByText("40HC")).toBeInTheDocument();
    expect(cells.getByText("$2,000")).toBeInTheDocument();
    expect(cells.getByText("28d")).toBeInTheDocument();
    expect(cells.getByText("pending")).toBeInTheDocument();
  });

  it("never renders Ubuntu's margin or the customer price", async () => {
    mockApi({
      "GET /logistics/rates/": {
        body: [
          rateDto({
            sell_rate: "7777.00",
            price: "7777.00",
            markup_pct: "12.5",
          }),
        ],
      },
      "GET /logistics/carriers/": { body: [PROFILE] },
    });
    const { container } = renderCarrier(<CarrierRates />);
    await screen.findByText("Apapa (Lagos) → Rotterdam");

    expect(container.textContent).not.toMatch(/7,?777/);
    expect(container.textContent).not.toMatch(/12\.5/);
  });

  it("does not filter in the browser — every row the server returns is shown", async () => {
    mockApi({
      "GET /logistics/rates/": {
        body: [
          rateDto({ id: "A" }),
          // A different carrier id must still render: scoping is the server's job.
          rateDto({
            id: "B",
            carrier: "someone-else",
            pod: "Antwerp",
            pod_code: "BEANR",
          }),
        ],
      },
      "GET /logistics/carriers/": { body: [PROFILE] },
    });
    renderCarrier(<CarrierRates />);
    expect(
      await screen.findByText("Apapa (Lagos) → Antwerp")
    ).toBeInTheDocument();
    expect(within(table()).getAllByRole("row")).toHaveLength(3); // header + 2
  });

  it("shows the server's status, and 'approved' is not shown as published", async () => {
    mockApi({
      "GET /logistics/rates/": {
        body: [
          rateDto({
            id: "A",
            status: "approved",
            effective_status: "approved",
            published: false,
            is_bookable: false,
          }),
          rateDto({
            id: "B",
            pod: "Antwerp",
            status: "approved",
            effective_status: "approved",
            published: true,
            is_bookable: true,
          }),
          rateDto({
            id: "C",
            pod: "Hamburg",
            status: "pending",
            effective_status: "expired",
          }),
        ],
      },
      "GET /logistics/carriers/": { body: [PROFILE] },
    });
    renderCarrier(<CarrierRates />);

    const approvedOnly = (
      await screen.findByText("Apapa (Lagos) → Rotterdam")
    ).closest("tr")!;
    expect(within(approvedOnly).getByText("approved")).toBeInTheDocument();
    expect(
      within(approvedOnly).queryByText("published")
    ).not.toBeInTheDocument();

    const live = screen.getByText("Apapa (Lagos) → Antwerp").closest("tr")!;
    expect(within(live).getByText("published")).toBeInTheDocument();

    // effective_status wins over the stored column.
    const expired = screen.getByText("Apapa (Lagos) → Hamburg").closest("tr")!;
    expect(within(expired).getByText("expired")).toBeInTheDocument();

    // Stat cards: 1 published, 0 pending, 1 rejected/expired.
    // The label text also appears on the filter button; take the stat card's.
    const stat = (label: RegExp) =>
      screen
        .getAllByText(label)
        .find(el => !el.closest("button"))!
        .closest("div")!.parentElement!.textContent;
    expect(stat(/^Published$/)).toContain("1");
    expect(stat(/^Pending review$/)).toContain("0");
    expect(stat(/^Rejected \/ expired$/)).toContain("1");
  });

  it("the pending filter asks the server with ?status=pending", async () => {
    const api = mockApi({
      "GET /logistics/rates/": { body: [rateDto()] },
      "GET /logistics/rates/?status=pending": { body: [] },
      "GET /logistics/carriers/": { body: [PROFILE] },
    });
    renderCarrier(<CarrierRates />);
    await screen.findByText("Apapa (Lagos) → Rotterdam");

    await userEvent.click(
      screen.getByRole("button", { name: "Pending review" })
    );

    expect(
      await screen.findByText(/no rates are waiting for review/i)
    ).toBeInTheDocument();
    expect(api.callsTo("GET", "/logistics/rates/?status=pending")).toHaveLength(
      1
    );
  });

  it("loading, empty and error are distinct states", async () => {
    let release!: () => void;
    mockApi({
      "GET /logistics/rates/": [
        () => new Promise(r => (release = () => r({ body: [] }))),
      ],
      "GET /logistics/carriers/": { body: [PROFILE] },
    });
    renderCarrier(<CarrierRates />);
    expect(await screen.findByRole("status")).toHaveTextContent(
      /loading your rates/i
    );

    release();
    expect(
      await screen.findByText(/haven't submitted any rates/i)
    ).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("a server error is shown with a working retry, not as an empty list", async () => {
    // A 5xx is retried once automatically before the error is shown.
    const api = mockApi({
      "GET /logistics/rates/": [
        { status: 500, body: { detail: "Rates service unavailable" } },
        { status: 500, body: { detail: "Rates service unavailable" } },
        { body: [rateDto()] },
      ],
      "GET /logistics/carriers/": { body: [PROFILE] },
    });
    renderCarrier(<CarrierRates />);

    const alert = await screen.findByRole("alert", {}, { timeout: 5000 });
    expect(alert).toHaveTextContent("Rates service unavailable");
    expect(screen.queryByText(/haven't submitted/i)).not.toBeInTheDocument();

    await userEvent.click(
      within(alert).getByRole("button", { name: /retry/i })
    );
    expect(
      await screen.findByText("Apapa (Lagos) → Rotterdam")
    ).toBeInTheDocument();
    expect(api.callsTo("GET", "/logistics/rates/")).toHaveLength(3);
  });

  it("a 403 shows an access error without a retry button", async () => {
    mockApi({
      "GET /logistics/rates/": { status: 403, body: { detail: "Forbidden" } },
      "GET /logistics/carriers/": { body: [PROFILE] },
    });
    renderCarrier(<CarrierRates />);
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/access denied/i);
    expect(
      within(alert).queryByRole("button", { name: /retry/i })
    ).not.toBeInTheDocument();
  });
});

describe("submitting a manual rate (FE-05)", () => {
  async function openForm() {
    await userEvent.click(
      await screen.findByRole("button", { name: /submit rate/i })
    );
    return screen.getByRole("dialog");
  }

  it("posts the form with carrier taken from the session, then shows the server's row", async () => {
    const created = rateDto({
      id: "NEW",
      base_rate: "2400.00",
      status: "pending",
    });
    const api = mockApi({
      "GET /logistics/rates/": [{ body: [] }, { body: [created] }],
      "GET /logistics/carriers/": { body: [PROFILE] },
      "POST /logistics/rates/": { status: 201, body: created },
    });
    renderCarrier(<CarrierRates />);
    await screen.findByText(/haven't submitted any rates/i);

    const dialog = await openForm();
    await userEvent.type(
      within(dialog).getByPlaceholderText("e.g. 2400"),
      "2400"
    );
    await userEvent.click(
      within(dialog).getByRole("button", { name: /submit for review/i })
    );

    await waitFor(() =>
      expect(api.callsTo("POST", "/logistics/rates/")).toHaveLength(1)
    );
    const body = api.callsTo("POST", "/logistics/rates/")[0].body as Record<
      string,
      unknown
    >;
    expect(body).toMatchObject({
      carrier: CARRIER_ID,
      mode: "Sea",
      pol_code: "NGAPP",
      pod_code: "NLRTM",
      container_type: "40HC",
      base_rate: "2400",
      transit_days: 28,
    });
    expect(body.pol).toEqual(expect.any(String));
    expect(body.pod).toEqual(expect.any(String));
    expect(body.valid_from).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(body.valid_until).toMatch(/^\d{4}-\d{2}-\d{2}$/);

    // The new row comes from a refetch, with the server's status.
    const row = (await screen.findByText("$2,400")).closest("tr")!;
    expect(within(row).getByText("pending")).toBeInTheDocument();
    expect(api.callsTo("GET", "/logistics/rates/")).toHaveLength(2);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("maps server validation errors onto the matching fields and keeps the form open", async () => {
    const api = mockApi({
      "GET /logistics/rates/": { body: [] },
      "GET /logistics/carriers/": { body: [PROFILE] },
      "POST /logistics/rates/": {
        status: 400,
        body: {
          base_rate: ["Ensure this value is greater than 0."],
          valid_until: ["Must be after valid_from."],
        },
      },
    });
    renderCarrier(<CarrierRates />);
    const dialog = await openForm();
    await userEvent.type(within(dialog).getByPlaceholderText("e.g. 2400"), "0");
    await userEvent.click(
      within(dialog).getByRole("button", { name: /submit for review/i })
    );

    const rateField = within(dialog)
      .getByText(/^your net rate \(usd\)$/i)
      .closest("label")!;
    expect(
      await within(rateField).findByText("Ensure this value is greater than 0.")
    ).toBeInTheDocument();
    const untilField = within(dialog)
      .getByText(/valid until/i)
      .closest("label")!;
    expect(
      within(untilField).getByText("Must be after valid_from.")
    ).toBeInTheDocument();

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(within(dialog).getByPlaceholderText("e.g. 2400")).toHaveValue("0");
    // A rejected write does not refetch or add anything.
    expect(api.callsTo("GET", "/logistics/rates/")).toHaveLength(1);
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("shows a non-field error (e.g. detail) at form level", async () => {
    mockApi({
      "GET /logistics/rates/": { body: [] },
      "GET /logistics/carriers/": { body: [PROFILE] },
      "POST /logistics/rates/": {
        status: 403,
        body: { detail: "Carriers may only submit rates for themselves." },
      },
    });
    renderCarrier(<CarrierRates />);
    const dialog = await openForm();
    await userEvent.type(
      within(dialog).getByPlaceholderText("e.g. 2400"),
      "2400"
    );
    await userEvent.click(
      within(dialog).getByRole("button", { name: /submit for review/i })
    );

    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      /access/i
    );
  });

  it("the submit button is disabled until a rate is entered", async () => {
    mockApi({
      "GET /logistics/rates/": { body: [] },
      "GET /logistics/carriers/": { body: [PROFILE] },
    });
    renderCarrier(<CarrierRates />);
    const dialog = await openForm();
    expect(
      within(dialog).getByRole("button", { name: /submit for review/i })
    ).toBeDisabled();
  });

  it("hides manual entry when the backend marks the carrier API-connected", async () => {
    mockApi({
      "GET /logistics/rates/": { body: [rateDto()] },
      "GET /logistics/carriers/": {
        body: [{ ...PROFILE, api_connected: true }],
      },
    });
    renderCarrier(<CarrierRates />);
    expect(
      await screen.findByText(/manual entry is turned off/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /submit rate/i })
    ).not.toBeInTheDocument();
    // The list stays visible, read-only.
    expect(screen.getByText("Apapa (Lagos) → Rotterdam")).toBeInTheDocument();
  });

  it("keeps manual entry when the capability field is absent (open contract item)", async () => {
    mockApi({
      "GET /logistics/rates/": { body: [] },
      "GET /logistics/carriers/": { body: [PROFILE] },
    });
    renderCarrier(<CarrierRates />);
    expect(
      await screen.findByRole("button", { name: /submit rate/i })
    ).toBeInTheDocument();
  });

  it("the capability comes from the carrier record, never the company name", async () => {
    mockApi({
      "GET /logistics/rates/": { body: [] },
      // A name that sounds like a big API carrier, without the flag.
      "GET /logistics/carriers/": {
        body: [{ ...PROFILE, name: "Maersk API Line" }],
      },
    });
    renderCarrier(<CarrierRates />);
    expect(
      await screen.findByRole("button", { name: /submit rate/i })
    ).toBeInTheDocument();
  });
});
