import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  CARRIER_ID,
  mockApi,
  renderCarrier,
  vesselDto,
} from "@/test-utils/carrier";
import { setCarrierSession } from "@/test-utils/next-auth-mock";
import CarrierVessels from "@/components/logistics/carrier/CarrierVessels";

// ADM-09: the admin's view of every carrier's vessel records.

vi.mock("next-auth/react", () => import("@/test-utils/next-auth-mock"));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

beforeEach(() => setCarrierSession({ role: "admin", carrierId: null }));
afterEach(() => vi.unstubAllGlobals());

describe("admin vessels", () => {
  it("lists every carrier's vessels with a carrier column", async () => {
    mockApi({
      "GET /logistics/vessels/": {
        body: [vesselDto({ carrier: CARRIER_ID, carrier_name: "MSC" })],
      },
    });
    renderCarrier(<CarrierVessels mode="admin" />);
    const row = within(
      (await screen.findByText("Ubuntu Mariner")).closest("tr")!
    );
    expect(row.getByText("MSC")).toBeInTheDocument();
    expect(
      screen.getByRole("columnheader", { name: "Carrier" })
    ).toBeInTheDocument();
    expect(screen.getByText("Admin / Vessels")).toBeInTheDocument();
  });

  it("loads for an admin without a carrier_id (the carrier screen would not)", async () => {
    const api = mockApi({ "GET /logistics/vessels/": { body: [] } });
    renderCarrier(<CarrierVessels mode="admin" />);
    expect(
      await screen.findByText("No vessel records yet.")
    ).toBeInTheDocument();
    expect(api.callsTo("GET", "/logistics/vessels/")).toHaveLength(1);
  });

  it("a new vessel needs a carrier chosen by id", async () => {
    const api = mockApi({
      "GET /logistics/vessels/": { body: [] },
      "GET /logistics/carriers/": {
        body: [{ id: CARRIER_ID, name: "MSC", stage: "live" }],
      },
      "POST /logistics/vessels/": { status: 201, body: vesselDto() },
    });
    renderCarrier(<CarrierVessels mode="admin" />);
    await userEvent.click(
      await screen.findByRole("button", { name: /add vessel/i })
    );
    const d = await screen.findByRole("dialog");
    await userEvent.type(
      within(d).getByLabelText(/vessel name/i),
      "Ubuntu Mariner"
    );
    const submit = within(d).getByRole("button", { name: /add vessel/i });
    expect(submit).toBeDisabled();
    await within(d).findByRole("option", { name: "MSC" });
    await userEvent.selectOptions(
      within(d).getByLabelText("Carrier"),
      CARRIER_ID
    );
    await userEvent.click(submit);
    await waitFor(() =>
      expect(api.callsTo("POST", "/logistics/vessels/")[0]?.body).toEqual({
        name: "Ubuntu Mariner",
        vessel_type: "Container",
        carrier: CARRIER_ID,
      })
    );
  });

  it("an undeployed vessels endpoint is reported as an error, not an empty fleet", async () => {
    mockApi({
      "GET /logistics/vessels/": {
        status: 404,
        body: { detail: "Not found." },
      },
    });
    renderCarrier(<CarrierVessels mode="admin" />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Not found.");
    expect(
      screen.queryByText("No vessel records yet.")
    ).not.toBeInTheDocument();
  });
});
