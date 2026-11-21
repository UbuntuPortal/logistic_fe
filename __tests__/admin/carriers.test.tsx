import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { mockApi, renderCarrier } from "@/test-utils/carrier";
import { setCarrierSession } from "@/test-utils/next-auth-mock";
import AdminCarriers from "@/components/logistics/admin/AdminCarriers";

// ADM-07: the carrier registry and onboarding stage, on server state.

vi.mock("next-auth/react", () => import("@/test-utils/next-auth-mock"));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

beforeEach(() => {
  setCarrierSession({ role: "admin", carrierId: null });
  vi.mocked(toast.success).mockClear();
  vi.mocked(toast.error).mockClear();
});
afterEach(() => vi.unstubAllGlobals());

const MSC = {
  id: "c-msc",
  name: "MSC",
  legal_name: "Mediterranean Shipping Company S.A.",
  code: "MSC-01",
  scac: "MSCU",
  region: "Global",
  hq: "Geneva",
  stage: "contacted",
  api_connected: false,
};
const LIVE = { ...MSC, id: "c-live", name: "Live Line", stage: "live" };
const GONE = { ...MSC, id: "c-gone", name: "Gone Line", is_active: false };

const rowOf = async (name: string) =>
  within((await screen.findByText(name)).closest("tr")!);

describe("registry list", () => {
  it("renders server records with stage, API mode and inactive state", async () => {
    mockApi({ "GET /logistics/carriers/": { body: [MSC, LIVE, GONE] } });
    renderCarrier(<AdminCarriers />);
    const msc = await rowOf("MSC");
    expect(msc.getByText("Contacted")).toBeInTheDocument();
    expect(msc.getByText("Manual")).toBeInTheDocument();
    const gone = await rowOf("Gone Line");
    expect(gone.getByText("Inactive")).toBeInTheDocument();
    expect(gone.queryByRole("button")).not.toBeInTheDocument();
    expect(
      (await rowOf("Live Line")).getByRole("button", {
        name: "Live Line is live",
      })
    ).toBeDisabled();
  });

  it("search and stage filter are server-side", async () => {
    const api = mockApi({ "GET /logistics/carriers/": { body: [MSC] } });
    renderCarrier(<AdminCarriers />);
    await screen.findByText("MSC");
    await userEvent.click(screen.getByRole("tab", { name: "SBA Signed" }));
    await waitFor(() =>
      expect(
        api.calls.some(c => c.path === "/logistics/carriers/?stage=sba_signed")
      ).toBe(true)
    );
    await userEvent.type(screen.getByLabelText("Search carriers"), "geneva");
    await waitFor(() =>
      expect(
        api.calls.some(
          c => c.path === "/logistics/carriers/?q=geneva&stage=sba_signed"
        )
      ).toBe(true)
    );
  });

  it("offers no 'Invite' (there is no invitation API)", async () => {
    mockApi({ "GET /logistics/carriers/": { body: [MSC] } });
    const { container } = renderCarrier(<AdminCarriers />);
    await screen.findByText("MSC");
    expect(container.textContent).not.toMatch(/invite|invitation sent/i);
  });

  it("a failed load is an alert, not 'no carriers'", async () => {
    mockApi({ "GET /logistics/carriers/": { status: 403, body: {} } });
    renderCarrier(<AdminCarriers />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /access denied/i
    );
    expect(screen.queryByText(/no carriers match/i)).not.toBeInTheDocument();
  });
});

describe("onboarding stage", () => {
  it("advance posts once and announces the stage the server returned", async () => {
    const api = mockApi({
      "GET /logistics/carriers/": [
        { body: [MSC] },
        { body: [{ ...MSC, stage: "sba_signed" }] },
      ],
      "POST /logistics/carriers/c-msc/advance-stage/": {
        body: { ...MSC, stage: "sba_signed" },
      },
    });
    renderCarrier(<AdminCarriers />);
    await userEvent.click(
      (await rowOf("MSC")).getByRole("button", { name: "Advance MSC" })
    );
    await waitFor(() =>
      expect(
        api.callsTo("POST", "/logistics/carriers/c-msc/advance-stage/")
      ).toHaveLength(1)
    );
    expect(toast.success).toHaveBeenCalledWith("MSC → SBA Signed");
    expect(
      await (await rowOf("MSC")).findByText("SBA Signed")
    ).toBeInTheDocument();
  });

  it("a refused skip leaves the stage and shows the server's reason", async () => {
    mockApi({
      "GET /logistics/carriers/": { body: [MSC] },
      "POST /logistics/carriers/c-msc/advance-stage/": {
        status: 400,
        body: { detail: "Stages advance one at a time." },
      },
    });
    renderCarrier(<AdminCarriers />);
    await userEvent.click(
      (await rowOf("MSC")).getByRole("button", { name: "Advance MSC" })
    );
    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith("Stages advance one at a time.")
    );
    expect((await rowOf("MSC")).getByText("Contacted")).toBeInTheDocument();
  });
});

describe("create, edit, deactivate", () => {
  it("adds a carrier through POST and lists the server's record", async () => {
    const api = mockApi({
      "GET /logistics/carriers/": [
        { body: [] },
        { body: [{ ...MSC, id: "c-new", name: "Arkas", stage: "prospect" }] },
      ],
      "POST /logistics/carriers/": {
        status: 201,
        body: { ...MSC, id: "c-new", name: "Arkas", stage: "prospect" },
      },
    });
    renderCarrier(<AdminCarriers />);
    await screen.findByText(/no carriers match/i);
    await userEvent.click(screen.getByRole("button", { name: /add carrier/i }));
    const d = await screen.findByRole("dialog");
    expect(d).toHaveTextContent(/does not create or invite a carrier user/i);
    await userEvent.type(within(d).getByLabelText("Short Name"), "Arkas");
    await userEvent.type(within(d).getByLabelText("SCAC Code"), "arkk");
    await userEvent.click(
      within(d).getByRole("button", { name: /add carrier/i })
    );
    await waitFor(() =>
      expect(api.callsTo("POST", "/logistics/carriers/")[0]?.body).toEqual({
        name: "Arkas",
        scac: "ARKK",
      })
    );
    expect(toast.success).toHaveBeenCalledWith("Arkas added at stage Prospect");
    expect(await screen.findByText("Arkas")).toBeInTheDocument();
  });

  it("edit PATCHes, clearing a field with null; errors keep the dialog open", async () => {
    const api = mockApi({
      "GET /logistics/carriers/": { body: [MSC] },
      "PATCH /logistics/carriers/c-msc/": [
        { status: 400, body: { scac: ["SCAC must be 4 letters."] } },
        { body: { ...MSC, hq: null } },
      ],
    });
    renderCarrier(<AdminCarriers />);
    await userEvent.click(
      (await rowOf("MSC")).getByRole("button", { name: "Edit MSC" })
    );
    const d = await screen.findByRole("dialog");
    await userEvent.clear(within(d).getByLabelText("HQ"));
    await userEvent.click(
      within(d).getByRole("button", { name: /save changes/i })
    );
    expect(
      await within(d).findByText("SCAC must be 4 letters.")
    ).toBeInTheDocument();
    expect(
      api.callsTo("PATCH", "/logistics/carriers/c-msc/")[0].body
    ).toMatchObject({
      hq: null,
      name: "MSC",
    });
    await userEvent.click(
      within(d).getByRole("button", { name: /save changes/i })
    );
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    );
  });

  it("deactivate asks, sends DELETE, and the row turns inactive from the refetch", async () => {
    const api = mockApi({
      "GET /logistics/carriers/": [
        { body: [MSC] },
        { body: [{ ...MSC, is_active: false }] },
      ],
      "DELETE /logistics/carriers/c-msc/": { status: 204 },
    });
    renderCarrier(<AdminCarriers />);
    await userEvent.click(
      (await rowOf("MSC")).getByRole("button", { name: "Deactivate MSC" })
    );
    const d = await screen.findByRole("dialog");
    expect(api.callsTo("DELETE", "/logistics/carriers/")).toHaveLength(0);
    await userEvent.click(
      within(d).getByRole("button", { name: /^deactivate$/i })
    );
    expect(
      await (await rowOf("MSC")).findByText("Inactive")
    ).toBeInTheDocument();
    expect(api.callsTo("DELETE", "/logistics/carriers/c-msc/")).toHaveLength(1);
  });
});
