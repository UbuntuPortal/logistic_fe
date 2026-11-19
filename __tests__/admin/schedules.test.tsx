import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import {
  CARRIER_ID,
  mockApi,
  PORTS,
  renderCarrier,
  scheduleDto,
  SeedPorts,
  vesselDto,
} from "@/test-utils/carrier";
import { setCarrierSession } from "@/test-utils/next-auth-mock";
import AdminSchedules from "@/components/logistics/admin/AdminSchedules";

// ADM-08: review, approve, reject and publish schedules via decision/.

vi.mock("next-auth/react", () => import("@/test-utils/next-auth-mock"));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

beforeEach(() => {
  setCarrierSession({ role: "admin", carrierId: null });
  vi.mocked(toast.error).mockClear();
});
afterEach(() => vi.unstubAllGlobals());

const SUB = scheduleDto({
  id: "S-1",
  vessel_name: "Sub Star",
  status: "submitted",
});
const APP = scheduleDto({
  id: "S-2",
  vessel_name: "App Star",
  status: "approved",
});
const PUB = scheduleDto({
  id: "S-3",
  vessel_name: "Pub Star",
  status: "published",
  published: true,
});
const REJ = scheduleDto({
  id: "S-4",
  vessel_name: "Rej Star",
  status: "rejected",
  rejection_reason: "Cutoff after departure.",
});

const rowOf = async (vessel: string) =>
  within((await screen.findByText(vessel)).closest("tr")!);

describe("schedule desk", () => {
  it("shows API statuses with the actions each allows", async () => {
    mockApi({ "GET /logistics/schedules/": { body: [SUB, APP, PUB, REJ] } });
    renderCarrier(<AdminSchedules />);
    const sub = await rowOf("Sub Star");
    expect(
      sub.getByRole("button", { name: "Approve Sub Star" })
    ).toBeInTheDocument();
    expect(
      sub.getByRole("button", { name: "Reject Sub Star" })
    ).toBeInTheDocument();
    expect(
      sub.queryByRole("button", { name: /publish/i })
    ).not.toBeInTheDocument();
    const app = await rowOf("App Star");
    expect(
      app.getByRole("button", { name: "Publish App Star" })
    ).toBeInTheDocument();
    expect(
      (await rowOf("Pub Star")).queryByRole("button")
    ).not.toBeInTheDocument();
    const rej = await rowOf("Rej Star");
    expect(rej.getByText("Cutoff after departure.")).toBeInTheDocument();
    expect(rej.queryByRole("button")).not.toBeInTheDocument();
  });

  it("offers no edit or delete (the API has neither)", async () => {
    mockApi({ "GET /logistics/schedules/": { body: [SUB] } });
    renderCarrier(<AdminSchedules />);
    await screen.findByText("Sub Star");
    expect(
      screen.queryByRole("button", { name: /edit|delete/i })
    ).not.toBeInTheDocument();
  });

  it("approve posts a lowercase decision and the row follows the refetch", async () => {
    const api = mockApi({
      "GET /logistics/schedules/": [
        { body: [SUB] },
        { body: [{ ...SUB, status: "approved" }] },
      ],
      "POST /logistics/schedules/S-1/decision/": {
        body: { ...SUB, status: "approved" },
      },
    });
    renderCarrier(<AdminSchedules />);
    await userEvent.click(
      (await rowOf("Sub Star")).getByRole("button", {
        name: "Approve Sub Star",
      })
    );
    await waitFor(() =>
      expect(
        api.callsTo("POST", "/logistics/schedules/S-1/decision/")[0]?.body
      ).toEqual({
        status: "approved",
      })
    );
    expect(
      await (await rowOf("Sub Star")).findByText("approved")
    ).toBeInTheDocument();
  });

  it("publishing an unapproved schedule is refused and the row is unchanged", async () => {
    mockApi({
      "GET /logistics/schedules/": { body: [APP] },
      "POST /logistics/schedules/S-2/decision/": {
        status: 400,
        body: { detail: "Schedule must be approved before publishing." },
      },
    });
    renderCarrier(<AdminSchedules />);
    await userEvent.click(
      (await rowOf("App Star")).getByRole("button", {
        name: "Publish App Star",
      })
    );
    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        "Schedule must be approved before publishing."
      )
    );
    expect((await rowOf("App Star")).getByText("approved")).toBeInTheDocument();
  });

  it("reject sends the optional reason", async () => {
    const api = mockApi({
      "GET /logistics/schedules/": { body: [SUB] },
      "POST /logistics/schedules/S-1/decision/": {
        body: { ...SUB, status: "rejected" },
      },
    });
    renderCarrier(<AdminSchedules />);
    await userEvent.click(
      (await rowOf("Sub Star")).getByRole("button", { name: "Reject Sub Star" })
    );
    const d = await screen.findByRole("dialog");
    await userEvent.type(within(d).getByRole("textbox"), "Port congestion");
    await userEvent.click(
      within(d).getByRole("button", { name: /reject schedule/i })
    );
    await waitFor(() =>
      expect(
        api.callsTo("POST", "/logistics/schedules/S-1/decision/")[0]?.body
      ).toEqual({
        status: "rejected",
        reason: "Port congestion",
      })
    );
  });

  it("status tabs filter on the server's status", async () => {
    mockApi({ "GET /logistics/schedules/": { body: [SUB, APP] } });
    renderCarrier(<AdminSchedules />);
    await screen.findByText("Sub Star");
    await userEvent.click(screen.getByRole("tab", { name: "approved" }));
    expect(screen.queryByText("Sub Star")).not.toBeInTheDocument();
    expect(screen.getByText("App Star")).toBeInTheDocument();
  });

  it("a load failure is an alert, not an empty desk", async () => {
    mockApi({ "GET /logistics/schedules/": { status: 403, body: {} } });
    renderCarrier(<AdminSchedules />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /access denied/i
    );
  });
});

describe("admin-created schedule", () => {
  const VESSELS = [
    vesselDto({ id: "V-1", name: "Mine", carrier: CARRIER_ID }),
    vesselDto({
      id: "V-2",
      name: "Retired",
      carrier: CARRIER_ID,
      is_active: false,
    }),
    vesselDto({ id: "V-3", name: "Someone Else's", carrier: "c-other" }),
  ];
  const setup = (over: Record<string, unknown> = {}) =>
    mockApi({
      "GET /logistics/schedules/": { body: [] },
      "GET /logistics/carriers/": {
        body: [{ id: CARRIER_ID, name: "MSC", stage: "live" }],
      },
      "GET /logistics/vessels/": { body: VESSELS },
      ...(over as Record<string, never>),
    });

  const open = async () => {
    renderCarrier(
      <>
        <SeedPorts ports={PORTS} />
        <AdminSchedules />
      </>
    );
    await userEvent.click(
      await screen.findByRole("button", { name: /add vessel schedule/i })
    );
    return screen.findByRole("dialog");
  };

  it("has no VGM cutoff and no status picker, and says why", async () => {
    setup();
    const d = await open();
    expect(within(d).queryByLabelText(/vgm/i)).not.toBeInTheDocument();
    expect(within(d).queryByLabelText(/status/i)).not.toBeInTheDocument();
    expect(d).toHaveTextContent(/saved as approved/i);
    expect(d).toHaveTextContent(/vgm cutoff isn't supported/i);
  });

  it("offers only the chosen carrier's active vessel records", async () => {
    setup();
    const d = await open();
    await within(d).findByRole("option", { name: "MSC" });
    await userEvent.selectOptions(
      within(d).getByLabelText("Carrier"),
      CARRIER_ID
    );
    const vessel = within(d).getByLabelText("Vessel");
    await within(vessel).findByRole("option", { name: "Mine" });
    expect(
      within(vessel).queryByRole("option", { name: "Retired" })
    ).not.toBeInTheDocument();
    expect(
      within(vessel).queryByRole("option", { name: "Someone Else's" })
    ).not.toBeInTheDocument();
  });

  it("posts the vessel id, carrier and mapped fields", async () => {
    const api = setup({
      "POST /logistics/schedules/": {
        status: 201,
        body: scheduleDto({ status: "approved" }),
      },
    });
    const d = await open();
    await within(d).findByRole("option", { name: "MSC" });
    await userEvent.selectOptions(
      within(d).getByLabelText("Carrier"),
      CARRIER_ID
    );
    await within(within(d).getByLabelText("Vessel")).findByRole("option", {
      name: "Mine",
    });
    await userEvent.selectOptions(within(d).getByLabelText("Vessel"), "V-1");
    await userEvent.selectOptions(
      within(d).getByLabelText("Port of Loading"),
      "NGLOS"
    );
    await userEvent.selectOptions(
      within(d).getByLabelText("Port of Discharge"),
      "NLRTM"
    );
    await userEvent.type(within(d).getByLabelText("ETD"), "2027-01-10");
    await userEvent.type(within(d).getByLabelText("ETA"), "2027-02-05");
    await userEvent.type(
      within(d).getByLabelText("Cargo Cutoff"),
      "2027-01-05"
    );
    await userEvent.click(
      within(d).getByRole("button", { name: /add schedule/i })
    );
    await waitFor(() =>
      expect(api.callsTo("POST", "/logistics/schedules/")[0]?.body).toEqual({
        vessel: "V-1",
        carrier: CARRIER_ID,
        pol: "Lagos",
        pol_code: "NGLOS",
        pod: "Rotterdam",
        pod_code: "NLRTM",
        departure_date: "2027-01-10",
        arrival_date: "2027-02-05",
        cutoff_date: "2027-01-05",
      })
    );
  });

  it("when vessel records cannot load (e.g. endpoint not deployed), says so", async () => {
    setup({
      "GET /logistics/vessels/": {
        status: 404,
        body: { detail: "Not found." },
      },
    });
    const d = await open();
    expect(await within(d).findByRole("alert")).toHaveTextContent(
      /could not load vessel records/i
    );
  });
});
