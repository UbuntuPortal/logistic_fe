import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  mockApi,
  PORTS,
  renderCarrier,
  scheduleDto,
  SeedPorts,
  vesselDto,
} from "@/test-utils/carrier";
import { setCarrierSession } from "@/test-utils/next-auth-mock";
import CarrierSchedules from "@/components/logistics/carrier/CarrierSchedules";

// Carrier schedules/vessels addendum §2 — submit and view sailing schedules.

vi.mock("next-auth/react", () => import("@/test-utils/next-auth-mock"));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

beforeEach(() => setCarrierSession());
afterEach(() => vi.unstubAllGlobals());

const withPorts = (
  <>
    <SeedPorts ports={PORTS} />
    <CarrierSchedules />
  </>
);

const VESSELS = [
  vesselDto({ id: "V-1", name: "Ubuntu Mariner" }),
  vesselDto({ id: "V-2", name: "Retired Star", is_active: false }),
];

const openForm = async () => {
  await userEvent.click(
    await screen.findByRole("button", { name: /submit schedule/i })
  );
  return screen.findByRole("dialog");
};

const field = (dialog: HTMLElement, label: RegExp) =>
  within(dialog).getByLabelText(label);

/** Fill the required fields plus the optional ones the addendum shows. */
const fillForm = async (dialog: HTMLElement) => {
  await waitFor(() =>
    expect(
      within(field(dialog, /^vessel/i)).getByRole("option", {
        name: "Ubuntu Mariner",
      })
    ).toBeInTheDocument()
  );
  await userEvent.selectOptions(field(dialog, /^vessel/i), "V-1");
  await userEvent.selectOptions(field(dialog, /port of loading/i), "NGLOS");
  await userEvent.selectOptions(field(dialog, /port of discharge/i), "NLRTM");
  await userEvent.type(field(dialog, /^etd/i), "2027-01-10");
  await userEvent.type(field(dialog, /^eta/i), "2027-02-05");
  await userEvent.type(field(dialog, /available teu/i), "120");
  await userEvent.type(field(dialog, /cutoff date/i), "2027-01-05");
  await userEvent.type(field(dialog, /rate per teu/i), "1500.00");
};

describe("schedule list", () => {
  it("renders the carrier's schedules with every field the API returns", async () => {
    mockApi({ "GET /logistics/schedules/": { body: [scheduleDto()] } });
    renderCarrier(<CarrierSchedules />);
    const row = within(
      (await screen.findByText("Ubuntu Mariner")).closest("tr")!
    );
    expect(row.getByText("Lagos → Rotterdam")).toBeInTheDocument();
    expect(row.getByText("NGLOS → NLRTM")).toBeInTheDocument();
    expect(row.getByText("26d")).toBeInTheDocument();
    expect(row.getByText("120")).toBeInTheDocument();
    expect(row.getByText("$1,500")).toBeInTheDocument();
    expect(row.getByText("submitted")).toBeInTheDocument();
  });

  it("renders every status and shows the rejection reason on rejected rows", async () => {
    mockApi({
      "GET /logistics/schedules/": {
        body: [
          scheduleDto({ id: "a", vessel_name: "A", status: "submitted" }),
          scheduleDto({ id: "b", vessel_name: "B", status: "approved" }),
          scheduleDto({
            id: "c",
            vessel_name: "C",
            status: "published",
            published: true,
          }),
          scheduleDto({
            id: "d",
            vessel_name: "D",
            status: "rejected",
            rejection_reason: "Cutoff conflicts with port closure.",
          }),
        ],
      },
    });
    renderCarrier(<CarrierSchedules />);
    for (const s of ["submitted", "approved", "published", "rejected"])
      expect(await screen.findByText(s)).toBeInTheDocument();
    const rejected = within(screen.getByText("D").closest("tr")!);
    expect(
      rejected.getByText("Cutoff conflicts with port closure.")
    ).toBeInTheDocument();
  });

  it("does not filter rows in the browser (the server scopes them)", async () => {
    mockApi({
      "GET /logistics/schedules/": {
        body: [
          scheduleDto({ id: "1", vessel_name: "Mine", carrier: "carrier-msc" }),
          scheduleDto({ id: "2", vessel_name: "Also sent", carrier: "other" }),
        ],
      },
    });
    renderCarrier(<CarrierSchedules />);
    expect(await screen.findByText("Mine")).toBeInTheDocument();
    expect(screen.getByText("Also sent")).toBeInTheDocument();
  });

  it("shows '—' for capacity, cutoff and rate when the server omits them", async () => {
    mockApi({
      "GET /logistics/schedules/": {
        body: [
          scheduleDto({
            available_teu: undefined,
            cutoff_date: null,
            rate: null,
          }),
        ],
      },
    });
    renderCarrier(<CarrierSchedules />);
    const row = within(
      (await screen.findByText("Ubuntu Mariner")).closest("tr")!
    );
    expect(row.getAllByText("—")).toHaveLength(3);
    expect(row.queryByText("$0")).not.toBeInTheDocument();
  });

  it("calls only the schedules endpoint until the form is opened", async () => {
    const api = mockApi({ "GET /logistics/schedules/": { body: [] } });
    renderCarrier(<CarrierSchedules />);
    await screen.findByText(/haven't submitted any schedules/i);
    expect(api.calls.map(c => `${c.method} ${c.path}`)).toEqual([
      "GET /logistics/schedules/",
    ]);
  });

  it("a 403 shows access denied rather than an empty list", async () => {
    mockApi({
      "GET /logistics/schedules/": {
        status: 403,
        body: { detail: "Forbidden" },
      },
    });
    renderCarrier(<CarrierSchedules />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /access denied/i
    );
    expect(
      screen.queryByText(/haven't submitted any schedules/i)
    ).not.toBeInTheDocument();
  });
});

describe("submit a schedule", () => {
  it("sends the addendum's request body and lists the server's row afterwards", async () => {
    const api = mockApi({
      "GET /logistics/schedules/": [
        { body: [] },
        { body: [scheduleDto({ id: "srv-9" })] },
      ],
      "GET /logistics/vessels/": { body: VESSELS },
      "POST /logistics/schedules/": {
        status: 201,
        body: scheduleDto({ id: "srv-9" }),
      },
    });
    renderCarrier(withPorts);
    const dialog = await openForm();
    await fillForm(dialog);
    await userEvent.click(
      within(dialog).getByRole("button", { name: /submit for approval/i })
    );

    await waitFor(() =>
      expect(api.callsTo("POST", "/logistics/schedules/")).toHaveLength(1)
    );
    expect(api.callsTo("POST", "/logistics/schedules/")[0].body).toEqual({
      vessel: "V-1",
      pol: "Lagos",
      pol_code: "NGLOS",
      pod: "Rotterdam",
      pod_code: "NLRTM",
      departure_date: "2027-01-10",
      arrival_date: "2027-02-05",
      available_teu: 120,
      cutoff_date: "2027-01-05",
      rate: "1500.00",
    });
    expect(await screen.findByText("submitted")).toBeInTheDocument();
    expect(api.callsTo("GET", "/logistics/schedules/")).toHaveLength(2);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("offers only active vessels", async () => {
    mockApi({
      "GET /logistics/schedules/": { body: [] },
      "GET /logistics/vessels/": { body: VESSELS },
    });
    renderCarrier(withPorts);
    const dialog = await openForm();
    const select = field(dialog, /^vessel/i);
    await within(select).findByRole("option", { name: "Ubuntu Mariner" });
    expect(
      within(select).queryByRole("option", { name: "Retired Star" })
    ).not.toBeInTheDocument();
  });

  it("with no active vessel, points to the vessels page and cannot submit", async () => {
    const api = mockApi({
      "GET /logistics/schedules/": { body: [] },
      "GET /logistics/vessels/": {
        body: [vesselDto({ is_active: false, name: "Retired Star" })],
      },
    });
    renderCarrier(withPorts);
    const dialog = await openForm();
    const link = await within(dialog).findByRole("link", {
      name: /add a vessel/i,
    });
    expect(link).toHaveAttribute("href", "/carrier/vessels");
    expect(
      within(dialog).getByRole("button", { name: /submit for approval/i })
    ).toBeDisabled();
    expect(api.callsTo("POST", "/logistics/schedules/")).toHaveLength(0);
  });

  it("stays disabled until every required field is filled", async () => {
    mockApi({
      "GET /logistics/schedules/": { body: [] },
      "GET /logistics/vessels/": { body: VESSELS },
    });
    renderCarrier(withPorts);
    const dialog = await openForm();
    const submit = within(dialog).getByRole("button", {
      name: /submit for approval/i,
    });
    await within(field(dialog, /^vessel/i)).findByRole("option", {
      name: "Ubuntu Mariner",
    });
    await userEvent.selectOptions(field(dialog, /^vessel/i), "V-1");
    await userEvent.selectOptions(field(dialog, /port of loading/i), "NGLOS");
    await userEvent.selectOptions(field(dialog, /port of discharge/i), "NLRTM");
    await userEvent.type(field(dialog, /^etd/i), "2027-01-10");
    expect(submit).toBeDisabled();
    await userEvent.type(field(dialog, /^eta/i), "2027-02-05");
    expect(submit).toBeEnabled();
  });

  it("leaves blank optional fields out of the request", async () => {
    const api = mockApi({
      "GET /logistics/schedules/": { body: [] },
      "GET /logistics/vessels/": { body: VESSELS },
      "POST /logistics/schedules/": { status: 201, body: scheduleDto() },
    });
    renderCarrier(withPorts);
    const dialog = await openForm();
    await within(field(dialog, /^vessel/i)).findByRole("option", {
      name: "Ubuntu Mariner",
    });
    await userEvent.selectOptions(field(dialog, /^vessel/i), "V-1");
    await userEvent.selectOptions(field(dialog, /port of loading/i), "NGLOS");
    await userEvent.selectOptions(field(dialog, /port of discharge/i), "NLRTM");
    await userEvent.type(field(dialog, /^etd/i), "2027-01-10");
    await userEvent.type(field(dialog, /^eta/i), "2027-02-05");
    await userEvent.click(
      within(dialog).getByRole("button", { name: /submit for approval/i })
    );
    await waitFor(() =>
      expect(api.callsTo("POST", "/logistics/schedules/")).toHaveLength(1)
    );
    const body = api.callsTo("POST", "/logistics/schedules/")[0].body as Record<
      string,
      unknown
    >;
    for (const k of [
      "available_teu",
      "cutoff_date",
      "rate",
      "route",
      "transit_days",
      "carrier",
    ])
      expect(body).not.toHaveProperty(k);
  });

  it("shows the server's date and ownership checks on the matching fields", async () => {
    const api = mockApi({
      "GET /logistics/schedules/": { body: [] },
      "GET /logistics/vessels/": { body: VESSELS },
      "POST /logistics/schedules/": {
        status: 400,
        body: {
          arrival_date: ["Arrival must be after departure."],
          cutoff_date: ["Cutoff cannot be after departure."],
          vessel: ["Vessel does not belong to your carrier."],
        },
      },
    });
    renderCarrier(withPorts);
    const dialog = await openForm();
    await fillForm(dialog);
    await userEvent.click(
      within(dialog).getByRole("button", { name: /submit for approval/i })
    );
    for (const msg of [
      "Arrival must be after departure.",
      "Cutoff cannot be after departure.",
      "Vessel does not belong to your carrier.",
    ])
      expect(await within(dialog).findByText(msg)).toBeInTheDocument();
    // Form stays open with the input intact; nothing added to the list.
    expect(field(dialog, /available teu/i)).toHaveValue(120);
    expect(api.callsTo("GET", "/logistics/schedules/")).toHaveLength(1);
  });

  it("an error with no matching field shows as a form-level alert", async () => {
    mockApi({
      "GET /logistics/schedules/": { body: [] },
      "GET /logistics/vessels/": { body: VESSELS },
      "POST /logistics/schedules/": {
        status: 400,
        body: { non_field_errors: ["Duplicate sailing for this vessel."] },
      },
    });
    renderCarrier(withPorts);
    const dialog = await openForm();
    await fillForm(dialog);
    await userEvent.click(
      within(dialog).getByRole("button", { name: /submit for approval/i })
    );
    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      "Duplicate sailing for this vessel."
    );
  });

  it("falls back to typed port codes when the port list has not loaded", async () => {
    const api = mockApi({
      "GET /logistics/schedules/": { body: [] },
      "GET /logistics/vessels/": { body: VESSELS },
      "POST /logistics/schedules/": { status: 201, body: scheduleDto() },
    });
    renderCarrier(<CarrierSchedules />);
    const dialog = await openForm();
    await within(field(dialog, /^vessel/i)).findByRole("option", {
      name: "Ubuntu Mariner",
    });
    await userEvent.selectOptions(field(dialog, /^vessel/i), "V-1");
    await userEvent.type(field(dialog, /port of loading/i), "nglos");
    await userEvent.type(field(dialog, /port of discharge/i), "nlrtm");
    await userEvent.type(field(dialog, /^etd/i), "2027-01-10");
    await userEvent.type(field(dialog, /^eta/i), "2027-02-05");
    await userEvent.click(
      within(dialog).getByRole("button", { name: /submit for approval/i })
    );
    await waitFor(() =>
      expect(
        api.callsTo("POST", "/logistics/schedules/")[0]?.body
      ).toMatchObject({
        pol_code: "NGLOS",
        pol: "NGLOS",
        pod_code: "NLRTM",
        pod: "NLRTM",
      })
    );
  });

  it("reports a failure to load vessels inside the form", async () => {
    mockApi({
      "GET /logistics/schedules/": { body: [] },
      "GET /logistics/vessels/": { status: 403, body: { detail: "Forbidden" } },
    });
    renderCarrier(withPorts);
    const dialog = await openForm();
    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      /could not load your vessels/i
    );
  });
});
