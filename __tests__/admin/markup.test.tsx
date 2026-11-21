import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { mockApi, rateDto, renderCarrier } from "@/test-utils/carrier";
import { setCarrierSession } from "@/test-utils/next-auth-mock";
import AdminMarkup from "@/components/logistics/admin/AdminMarkup";

// ADM-05: approve → apply markup → publish. A rate is never shown as live, and
// no sell price is shown as final, until the server says so.

vi.mock("next-auth/react", () => import("@/test-utils/next-auth-mock"));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

beforeEach(() => {
  setCarrierSession({ role: "admin", carrierId: null });
  vi.mocked(toast.success).mockClear();
});
afterEach(() => vi.unstubAllGlobals());

const Q = rateDto({
  id: "R-Q",
  status: "approved",
  effective_status: "approved",
  base_rate: "2000.00",
  markup_applied: false,
  markup_pct: null,
  sell_rate: undefined,
  published: false,
});
const DONE = {
  ...Q,
  markup_applied: true,
  markup_pct: "15.00",
  markup_amount: "300.00",
  sell_rate: "2300.00",
};

const routes = (over: Record<string, unknown> = {}) => ({
  "GET /logistics/rates/": { body: [Q] },
  "GET /logistics/rates/R-Q/": { body: Q },
  ...(over as Record<string, never>),
});

const openDialog = async () => {
  await userEvent.click(
    await screen.findByRole("button", { name: "Apply markup R-Q" })
  );
  return screen.findByRole("dialog");
};

describe("markup queue", () => {
  it("lists the server's approved rates still without markup", async () => {
    const api = mockApi(
      routes({
        "GET /logistics/rates/": {
          body: [
            Q,
            { ...DONE, id: "R-D" },
            { ...DONE, id: "R-L", published: true },
          ],
        },
      })
    );
    renderCarrier(<AdminMarkup />);
    expect(
      await screen.findByRole("button", { name: "Apply markup R-Q" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Publish R-D" })
    ).toBeInTheDocument();
    expect(screen.getByText("Live")).toBeInTheDocument();
    expect(api.callsTo("GET", "/logistics/rates/")[0].path).toBe(
      "/logistics/rates/?status=approved"
    );
  });

  it("bulk apply sends the queued rate ids", async () => {
    const api = mockApi(
      routes({
        "GET /logistics/rates/": { body: [Q, { ...Q, id: "R-Q2" }] },
        "POST /logistics/rates/apply-suggested-markup/": {
          body: { updated: 2 },
        },
      })
    );
    renderCarrier(<AdminMarkup />);
    await userEvent.click(
      await screen.findByRole("button", {
        name: /apply suggested to all \(2\)/i,
      })
    );
    await waitFor(() =>
      expect(
        api.callsTo("POST", "/logistics/rates/apply-suggested-markup/")[0]?.body
      ).toEqual({ ids: ["R-Q", "R-Q2"] })
    );
    expect(toast.success).toHaveBeenCalledWith(
      "Applied the suggested markup to 2 rates"
    );
  });

  it("a load failure is an alert, not an empty queue", async () => {
    mockApi(routes({ "GET /logistics/rates/": { status: 403, body: {} } }));
    renderCarrier(<AdminMarkup />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /access denied/i
    );
    expect(screen.queryByText(/no approved rates/i)).not.toBeInTheDocument();
  });
});

describe("markup dialog", () => {
  it("loads the fresh rate record and caps the slider at 25%", async () => {
    const api = mockApi(routes());
    renderCarrier(<AdminMarkup />);
    const d = await openDialog();
    await within(d).findByText(/carrier net \$2,000/i);
    expect(within(d).getByLabelText("Markup %")).toHaveAttribute("max", "25");
    expect(api.callsTo("GET", "/logistics/rates/R-Q/")).toHaveLength(1);
    expect(
      within(d).getByText(/preview — the server sets the final figures/i)
    ).toBeInTheDocument();
  });

  it("'Apply N%' sends that percentage, then shows the server's figures", async () => {
    const api = mockApi(
      routes({ "POST /logistics/rates/R-Q/markup/": { body: DONE } })
    );
    renderCarrier(<AdminMarkup />);
    const d = await openDialog();
    const slider = await within(d).findByLabelText("Markup %");
    fireEvent.change(slider, { target: { value: "15" } });
    await userEvent.click(within(d).getByRole("button", { name: "Apply 15%" }));
    await waitFor(() =>
      expect(
        api.callsTo("POST", "/logistics/rates/R-Q/markup/")[0]?.body
      ).toEqual({
        pct: "15.00",
      })
    );
    // The server's answer replaces the preview.
    expect(await within(d).findByText("$2,300")).toBeInTheDocument();
    expect(within(d).getByText("$300")).toBeInTheDocument();
    expect(within(d).queryByText(/preview/i)).not.toBeInTheDocument();
    // Still not live: publishing is its own step.
    expect(
      within(d).getByRole("button", { name: /publish to customers/i })
    ).toBeInTheDocument();
  });

  it("'Use platform suggestion' sends {} so the server applies its saved suggestion", async () => {
    const api = mockApi(
      routes({ "POST /logistics/rates/R-Q/markup/": { body: DONE } })
    );
    renderCarrier(<AdminMarkup />);
    const d = await openDialog();
    await userEvent.click(
      await within(d).findByRole("button", { name: /use platform suggestion/i })
    );
    await waitFor(() =>
      expect(
        api.callsTo("POST", "/logistics/rates/R-Q/markup/")[0]?.body
      ).toEqual({})
    );
  });

  it("a markup over the server's cap is refused and nothing changes", async () => {
    mockApi(
      routes({
        "POST /logistics/rates/R-Q/markup/": {
          status: 400,
          body: { pct: ["Markup cannot exceed 25%."] },
        },
      })
    );
    renderCarrier(<AdminMarkup />);
    const d = await openDialog();
    await userEvent.click(
      await within(d).findByRole("button", { name: /^apply/i })
    );
    expect(await within(d).findByRole("alert")).toHaveTextContent(
      "Markup cannot exceed 25%."
    );
    expect(
      within(d).queryByRole("button", { name: /publish/i })
    ).not.toBeInTheDocument();
  });

  it("publish is a separate call; success closes and says it is live", async () => {
    const api = mockApi(
      routes({
        "POST /logistics/rates/R-Q/markup/": { body: DONE },
        "POST /logistics/rates/R-Q/publish/": {
          body: { ...DONE, published: true },
        },
      })
    );
    renderCarrier(<AdminMarkup />);
    const d = await openDialog();
    await userEvent.click(
      await within(d).findByRole("button", { name: /^apply/i })
    );
    await userEvent.click(
      await within(d).findByRole("button", { name: /publish to customers/i })
    );
    await waitFor(() =>
      expect(api.callsTo("POST", "/logistics/rates/R-Q/publish/")).toHaveLength(
        1
      )
    );
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    );
    expect(toast.success).toHaveBeenCalledWith("R-Q is live for customers");
  });

  it("a refused publish keeps the dialog open with the reason; never 'live'", async () => {
    mockApi(
      routes({
        "GET /logistics/rates/R-Q/": { body: DONE },
        "POST /logistics/rates/R-Q/publish/": {
          status: 400,
          body: { detail: "Cannot publish: rate dates are invalid." },
        },
      })
    );
    renderCarrier(<AdminMarkup />);
    await userEvent.click(
      await screen.findByRole("button", { name: "Apply markup R-Q" })
    );
    const d = await screen.findByRole("dialog");
    await userEvent.click(
      await within(d).findByRole("button", { name: /publish to customers/i })
    );
    expect(await within(d).findByRole("alert")).toHaveTextContent(
      "Cannot publish: rate dates are invalid."
    );
    expect(toast.success).not.toHaveBeenCalled();
    expect(
      within(d).queryByText(/live for customers/i)
    ).not.toBeInTheDocument();
  });
});
