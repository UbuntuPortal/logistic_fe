import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CARRIER_ID, mockApi, renderCarrier } from "@/test-utils/carrier";
import { setCarrierSession } from "@/test-utils/next-auth-mock";
import AdminMarkupPolicies from "@/components/logistics/admin/AdminMarkupPolicies";

// ADM-06: CRUD /logistics/markup-policies/ on server state.

vi.mock("next-auth/react", () => import("@/test-utils/next-auth-mock"));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

beforeEach(() => setCarrierSession({ role: "admin", carrierId: null }));
afterEach(() => vi.unstubAllGlobals());

const POLICY = {
  id: "P-1",
  carrier: CARRIER_ID,
  carrier_name: "MSC",
  pol_code: "NGAPP",
  pod_code: null,
  pct: "12.5",
  priority: 5,
  active: true,
};
const CARRIERS = [{ id: CARRIER_ID, name: "MSC", stage: "live" }];

describe("markup rules", () => {
  it("lists the server's rules", async () => {
    mockApi({
      "GET /logistics/markup-policies/": { body: [POLICY] },
      "GET /logistics/carriers/": { body: CARRIERS },
    });
    renderCarrier(<AdminMarkupPolicies />);
    const row = within((await screen.findByText("MSC")).closest("tr")!);
    expect(row.getByText("12.5%")).toBeInTheDocument();
    expect(row.getByText("NGAPP → any")).toBeInTheDocument();
  });

  it("a load failure is an alert, not 'no rules yet'", async () => {
    mockApi({
      "GET /logistics/markup-policies/": { status: 403, body: {} },
      "GET /logistics/carriers/": { body: CARRIERS },
    });
    renderCarrier(<AdminMarkupPolicies />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /access denied/i
    );
    expect(screen.queryByText(/no markup rules yet/i)).not.toBeInTheDocument();
  });

  it("create picks the carrier by id, omits blank scope, then refetches", async () => {
    const api = mockApi({
      "GET /logistics/markup-policies/": [{ body: [] }, { body: [POLICY] }],
      "GET /logistics/carriers/": { body: CARRIERS },
      "POST /logistics/markup-policies/": { status: 201, body: POLICY },
    });
    renderCarrier(<AdminMarkupPolicies />);
    await screen.findByText(/no markup rules yet/i);
    await userEvent.click(screen.getByRole("button", { name: /new rule/i }));
    const d = await screen.findByRole("dialog");
    await userEvent.selectOptions(
      within(d).getByLabelText("Carrier"),
      CARRIER_ID
    );
    await userEvent.click(
      within(d).getByRole("button", { name: /create rule/i })
    );
    await waitFor(() =>
      expect(
        api.callsTo("POST", "/logistics/markup-policies/")[0]?.body
      ).toEqual({
        pct: "10",
        priority: 0,
        active: true,
        carrier: CARRIER_ID,
      })
    );
    expect(await screen.findByText("MSC")).toBeInTheDocument();
  });

  it("editing a rule to clear its carrier sends carrier: null", async () => {
    const api = mockApi({
      "GET /logistics/markup-policies/": { body: [POLICY] },
      "GET /logistics/carriers/": { body: CARRIERS },
      "PATCH /logistics/markup-policies/P-1/": {
        body: { ...POLICY, carrier: null },
      },
    });
    renderCarrier(<AdminMarkupPolicies />);
    await screen.findByText("MSC");
    await userEvent.click(screen.getByRole("button", { name: "Edit" }));
    const d = await screen.findByRole("dialog");
    await userEvent.selectOptions(within(d).getByLabelText("Carrier"), "");
    await userEvent.click(
      within(d).getByRole("button", { name: /save changes/i })
    );
    await waitFor(() =>
      expect(
        api.callsTo("PATCH", "/logistics/markup-policies/P-1/")[0]?.body
      ).toMatchObject({ carrier: null, pol_code: "NGAPP", pod_code: null })
    );
  });

  it("a rejected save keeps the dialog open with the field error", async () => {
    mockApi({
      "GET /logistics/markup-policies/": { body: [] },
      "GET /logistics/carriers/": { body: CARRIERS },
      "POST /logistics/markup-policies/": {
        status: 400,
        body: { pct: ["Ensure this value is less than or equal to 25."] },
      },
    });
    renderCarrier(<AdminMarkupPolicies />);
    await userEvent.click(
      await screen.findByRole("button", { name: /new rule/i })
    );
    const d = await screen.findByRole("dialog");
    await userEvent.click(
      within(d).getByRole("button", { name: /create rule/i })
    );
    expect(
      await within(d).findByText(
        "Ensure this value is less than or equal to 25."
      )
    ).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("delete asks first, then sends DELETE and refetches", async () => {
    const api = mockApi({
      "GET /logistics/markup-policies/": [{ body: [POLICY] }, { body: [] }],
      "GET /logistics/carriers/": { body: CARRIERS },
      "DELETE /logistics/markup-policies/P-1/": { status: 204 },
    });
    renderCarrier(<AdminMarkupPolicies />);
    await screen.findByText("MSC");
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    const d = await screen.findByRole("dialog");
    expect(api.callsTo("DELETE", "/logistics/markup-policies/")).toHaveLength(
      0
    );
    await userEvent.click(
      within(d).getByRole("button", { name: /delete rule/i })
    );
    await waitFor(() =>
      expect(
        api.callsTo("DELETE", "/logistics/markup-policies/P-1/")
      ).toHaveLength(1)
    );
    expect(await screen.findByText(/no markup rules yet/i)).toBeInTheDocument();
  });
});
