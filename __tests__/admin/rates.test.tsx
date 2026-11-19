import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import {
  CARRIER_ID,
  mockApi,
  PORTS,
  rateDto,
  renderCarrier,
  SeedPorts,
} from "@/test-utils/carrier";
import { setCarrierSession } from "@/test-utils/next-auth-mock";
import AdminRates from "@/components/logistics/admin/AdminRates";

// ADM-03 review records, ADM-04 approve/reject, ADM-05 publish/unpublish,
// ADM-06 Hub sync. Nothing changes on screen until the server confirms.

vi.mock("next-auth/react", () => import("@/test-utils/next-auth-mock"));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

beforeEach(() => {
  setCarrierSession({ role: "admin", carrierId: null });
  vi.mocked(toast.success).mockClear();
  vi.mocked(toast.error).mockClear();
});
afterEach(() => vi.unstubAllGlobals());

const COUNTS = {
  all: 4,
  pending: 1,
  approved: 2,
  published: 1,
  rejected: 0,
  expired: 1,
};
const PENDING = rateDto({
  id: "R-P",
  status: "pending",
  effective_status: "pending",
});
const APPROVED = rateDto({
  id: "R-A",
  status: "approved",
  effective_status: "approved",
  markup_applied: false,
  published: false,
  sell_rate: undefined,
});
const MARKED = rateDto({
  id: "R-M",
  status: "approved",
  effective_status: "approved",
  markup_applied: true,
  markup_pct: "12.50",
  sell_rate: "2250.00",
  published: false,
});
const LIVE = { ...MARKED, id: "R-L", published: true, is_bookable: true };

const rowOf = async (id: string) =>
  within((await screen.findByText(id)).closest("tr")!);

const base = (over: Record<string, unknown> = {}) => ({
  "GET /logistics/rates/counts/": { body: COUNTS },
  "GET /logistics/rates/": { body: [PENDING, APPROVED, MARKED, LIVE] },
  ...(over as Record<string, never>),
});

describe("rate list and queue counts (ADM-03)", () => {
  it("tab numbers come from /rates/counts/", async () => {
    mockApi(base());
    renderCarrier(<AdminRates />);
    expect(
      await screen.findByRole("tab", { name: "pending (1)" })
    ).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "all (4)" })).toBeInTheDocument();
    expect(
      screen.getByRole("tab", { name: "published (1)" })
    ).toBeInTheDocument();
  });

  it("a tab filters on the server with ?status=", async () => {
    const api = mockApi(base());
    renderCarrier(<AdminRates />);
    await screen.findByText("R-P");
    await userEvent.click(screen.getByRole("tab", { name: /^pending/ }));
    await waitFor(() =>
      expect(
        api.calls.some(c => c.path === "/logistics/rates/?status=pending")
      ).toBe(true)
    );
  });

  it("the published tab shows only rows the server marks published", async () => {
    const api = mockApi({
      ...base(),
      "GET /logistics/rates/?status=approved": {
        body: [APPROVED, MARKED, LIVE],
      },
    });
    renderCarrier(<AdminRates />);
    await screen.findByText("R-P");
    await userEvent.click(screen.getByRole("tab", { name: /^published/ }));
    expect(await screen.findByText("R-L")).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByText("R-A")).not.toBeInTheDocument()
    );
    expect(screen.queryByText("R-M")).not.toBeInTheDocument();
    expect(
      api.calls.some(c => c.path === "/logistics/rates/?status=approved")
    ).toBe(true);
  });

  it("search is sent to the server as ?q= (debounced)", async () => {
    const api = mockApi(base());
    renderCarrier(<AdminRates />);
    await screen.findByText("R-P");
    await userEvent.type(screen.getByLabelText("Search rates"), "NLRTM");
    await waitFor(() =>
      expect(api.calls.some(c => c.path === "/logistics/rates/?q=NLRTM")).toBe(
        true
      )
    );
    // Not one request per keystroke.
    expect(api.calls.filter(c => c.path.includes("q=N")).length).toBe(1);
  });

  it("shows server net / markup / sell; no sell price before markup", async () => {
    mockApi(base());
    renderCarrier(<AdminRates />);
    const marked = await rowOf("R-M");
    expect(marked.getByText("$2,000")).toBeInTheDocument();
    expect(marked.getByText("12.5%")).toBeInTheDocument();
    expect(marked.getByText("$2,250")).toBeInTheDocument();
    const approved = await rowOf("R-A");
    expect(approved.getAllByText("—").length).toBeGreaterThanOrEqual(2);
  });

  it("a failed load is an alert with retry, never sample rows", async () => {
    mockApi(
      base({
        "GET /logistics/rates/": [
          { status: 500, body: {} },
          { status: 500, body: {} },
        ],
      })
    );
    renderCarrier(<AdminRates />);
    expect(
      await screen.findByRole("button", { name: /retry/i }, { timeout: 5000 })
    ).toBeInTheDocument();
    expect(screen.queryByText("MSC")).not.toBeInTheDocument();
  });

  it("failed counts show '—' rather than local tallies", async () => {
    mockApi(
      base({ "GET /logistics/rates/counts/": { status: 403, body: {} } })
    );
    renderCarrier(<AdminRates />);
    expect(
      await screen.findByRole("tab", { name: "all (—)" })
    ).toBeInTheDocument();
  });
});

describe("actions follow the guide's order and wait for the server", () => {
  it("offers approve on pending, markup on approved, publish only after markup, unpublish when live", async () => {
    mockApi(base());
    renderCarrier(<AdminRates />);
    const p = await rowOf("R-P");
    expect(p.getByRole("button", { name: "Approve" })).toBeInTheDocument();
    expect(
      p.queryByRole("button", { name: "Publish" })
    ).not.toBeInTheDocument();
    const a = await rowOf("R-A");
    expect(a.getByRole("link", { name: "Markup" })).toHaveAttribute(
      "href",
      "/admin/markup"
    );
    expect(
      a.queryByRole("button", { name: "Publish" })
    ).not.toBeInTheDocument();
    const m = await rowOf("R-M");
    expect(m.getByRole("button", { name: "Publish" })).toBeInTheDocument();
    const l = await rowOf("R-L");
    expect(l.getByText("live")).toBeInTheDocument();
    expect(l.getByRole("button", { name: "Unpublish" })).toBeInTheDocument();
    expect(l.queryByRole("button", { name: "Reject" })).not.toBeInTheDocument();
  });

  it("approve POSTs, then the row shows the refetched server status", async () => {
    const api = mockApi(
      base({
        "GET /logistics/rates/": [
          { body: [PENDING] },
          {
            body: [
              { ...PENDING, status: "approved", effective_status: "approved" },
            ],
          },
        ],
        "POST /logistics/rates/R-P/approve/": {
          body: { ...PENDING, status: "approved" },
        },
      })
    );
    renderCarrier(<AdminRates />);
    await userEvent.click(
      (await rowOf("R-P")).getByRole("button", { name: "Approve" })
    );
    await waitFor(() =>
      expect(api.callsTo("POST", "/logistics/rates/R-P/approve/")).toHaveLength(
        1
      )
    );
    expect(
      await (await rowOf("R-P")).findByText("approved")
    ).toBeInTheDocument();
    // Counts and metrics were refreshed too.
    await waitFor(() =>
      expect(
        api.callsTo("GET", "/logistics/rates/counts/").length
      ).toBeGreaterThan(1)
    );
  });

  it("a refused publish (e.g. invalid dates) leaves the row as it was and says why", async () => {
    mockApi(
      base({
        "POST /logistics/rates/R-M/publish/": {
          status: 400,
          body: { detail: "Rate validity has expired." },
        },
      })
    );
    renderCarrier(<AdminRates />);
    await userEvent.click(
      (await rowOf("R-M")).getByRole("button", { name: "Publish" })
    );
    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith("Rate validity has expired.")
    );
    const row = await rowOf("R-M");
    expect(row.queryByText("live")).not.toBeInTheDocument();
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("unpublish withdraws through the API", async () => {
    const api = mockApi(
      base({ "POST /logistics/rates/R-L/unpublish/": { body: MARKED } })
    );
    renderCarrier(<AdminRates />);
    await userEvent.click(
      (await rowOf("R-L")).getByRole("button", { name: "Unpublish" })
    );
    await waitFor(() =>
      expect(
        api.callsTo("POST", "/logistics/rates/R-L/unpublish/")
      ).toHaveLength(1)
    );
  });

  it("reject asks for an optional reason and sends it (no canned reason)", async () => {
    const api = mockApi(
      base({ "POST /logistics/rates/R-P/reject/": { body: PENDING } })
    );
    renderCarrier(<AdminRates />);
    await userEvent.click(
      (await rowOf("R-P")).getByRole("button", { name: "Reject" })
    );
    const dialog = await screen.findByRole("dialog");
    await userEvent.type(
      within(dialog).getByRole("textbox"),
      "Above market for lane"
    );
    await userEvent.click(
      within(dialog).getByRole("button", { name: /reject rate/i })
    );
    await waitFor(() =>
      expect(
        api.callsTo("POST", "/logistics/rates/R-P/reject/")[0]?.body
      ).toEqual({
        reason: "Above market for lane",
      })
    );
  });

  it("reject without a reason sends an empty body, not a made-up one", async () => {
    const api = mockApi(
      base({ "POST /logistics/rates/R-P/reject/": { body: PENDING } })
    );
    renderCarrier(<AdminRates />);
    await userEvent.click(
      (await rowOf("R-P")).getByRole("button", { name: "Reject" })
    );
    await userEvent.click(
      within(await screen.findByRole("dialog")).getByRole("button", {
        name: /reject rate/i,
      })
    );
    await waitFor(() =>
      expect(
        api.callsTo("POST", "/logistics/rates/R-P/reject/")[0]?.body
      ).toEqual({})
    );
  });

  it("a failed reject keeps the dialog open with the server's reason", async () => {
    mockApi(
      base({
        "POST /logistics/rates/R-P/reject/": {
          status: 400,
          body: { detail: "Rate already rejected." },
        },
      })
    );
    renderCarrier(<AdminRates />);
    await userEvent.click(
      (await rowOf("R-P")).getByRole("button", { name: "Reject" })
    );
    const dialog = await screen.findByRole("dialog");
    await userEvent.click(
      within(dialog).getByRole("button", { name: /reject rate/i })
    );
    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      "Rate already rejected."
    );
  });
});

describe("submitting a rate on a carrier's behalf", () => {
  it("chooses the carrier by registry id and sends the API body", async () => {
    const api = mockApi(
      base({
        "GET /logistics/carriers/": {
          body: [{ id: CARRIER_ID, name: "MSC", stage: "live" }],
        },
        "POST /logistics/rates/": { status: 201, body: PENDING },
      })
    );
    renderCarrier(
      <>
        <SeedPorts ports={PORTS} />
        <AdminRates />
      </>
    );
    await userEvent.click(
      await screen.findByRole("button", { name: /submit rate/i })
    );
    const d = await screen.findByRole("dialog");
    await within(d).findByRole("option", { name: "MSC" });
    await userEvent.selectOptions(
      within(d).getByLabelText("Carrier"),
      CARRIER_ID
    );
    await userEvent.selectOptions(
      within(d).getByLabelText("Port of loading"),
      "NGLOS"
    );
    await userEvent.selectOptions(
      within(d).getByLabelText("Port of discharge"),
      "NLRTM"
    );
    await userEvent.type(
      within(d).getByLabelText("Carrier net rate (USD)"),
      "2400"
    );
    await userEvent.click(
      within(d).getByRole("button", { name: /submit for review/i })
    );
    await waitFor(() =>
      expect(api.callsTo("POST", "/logistics/rates/")).toHaveLength(1)
    );
    expect(api.callsTo("POST", "/logistics/rates/")[0].body).toMatchObject({
      carrier: CARRIER_ID,
      pol: "Lagos",
      pol_code: "NGLOS",
      pod: "Rotterdam",
      pod_code: "NLRTM",
      base_rate: "2400",
    });
  });

  it("server field errors appear in the form, which stays open", async () => {
    mockApi(
      base({
        "GET /logistics/carriers/": {
          body: [{ id: CARRIER_ID, name: "MSC", stage: "live" }],
        },
        "POST /logistics/rates/": {
          status: 400,
          body: { valid_until: ["Must be after valid_from."] },
        },
      })
    );
    renderCarrier(
      <>
        <SeedPorts ports={PORTS} />
        <AdminRates />
      </>
    );
    await userEvent.click(
      await screen.findByRole("button", { name: /submit rate/i })
    );
    const d = await screen.findByRole("dialog");
    await within(d).findByRole("option", { name: "MSC" });
    await userEvent.selectOptions(
      within(d).getByLabelText("Carrier"),
      CARRIER_ID
    );
    await userEvent.selectOptions(
      within(d).getByLabelText("Port of loading"),
      "NGLOS"
    );
    await userEvent.selectOptions(
      within(d).getByLabelText("Port of discharge"),
      "NLRTM"
    );
    await userEvent.type(
      within(d).getByLabelText("Carrier net rate (USD)"),
      "1"
    );
    await userEvent.click(
      within(d).getByRole("button", { name: /submit for review/i })
    );
    expect(
      await within(d).findByText("Must be after valid_from.")
    ).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});

describe("Carrier Hub sync (ADM-06)", () => {
  const openSync = async () => {
    await userEvent.click(
      await screen.findByRole("button", { name: /sync from hub/i })
    );
    return screen.findByRole("dialog");
  };

  it("requires lane codes and sends them upper-cased with the optional carrier", async () => {
    const api = mockApi(
      base({
        "POST /logistics/rates/sync-from-hub/": {
          body: { created: 3, skipped_published: 1, no_carrier: ["CMA"] },
        },
      })
    );
    renderCarrier(<AdminRates />);
    const d = await openSync();
    const go = within(d).getByRole("button", { name: /sync lane/i });
    expect(go).toBeDisabled();
    await userEvent.type(within(d).getByLabelText("POL code"), "ngapp");
    await userEvent.type(within(d).getByLabelText("POD code"), "nlrtm");
    await userEvent.type(
      within(d).getByLabelText("Carrier code (optional)"),
      "MSC"
    );
    await userEvent.click(go);
    const result = await within(d).findByRole("status");
    expect(result).toHaveTextContent("3 rates created (pending review)");
    expect(result).toHaveTextContent("1 skipped");
    expect(result).toHaveTextContent("No credentials configured for: CMA");
    expect(
      api.callsTo("POST", "/logistics/rates/sync-from-hub/")[0].body
    ).toEqual({
      pol_code: "NGAPP",
      pod_code: "NLRTM",
      carrier: "MSC",
    });
  });

  it("an upstream failure is shown once and not retried", async () => {
    const api = mockApi(
      base({
        "POST /logistics/rates/sync-from-hub/": {
          status: 502,
          body: { detail: "Carrier Hub timed out." },
        },
      })
    );
    renderCarrier(<AdminRates />);
    const d = await openSync();
    await userEvent.type(within(d).getByLabelText("POL code"), "NGAPP");
    await userEvent.type(within(d).getByLabelText("POD code"), "NLRTM");
    await userEvent.click(
      within(d).getByRole("button", { name: /sync lane/i })
    );
    expect(await within(d).findByRole("alert")).toHaveTextContent(
      "Carrier Hub timed out."
    );
    expect(api.callsTo("POST", "/logistics/rates/sync-from-hub/")).toHaveLength(
      1
    );
  });
});
