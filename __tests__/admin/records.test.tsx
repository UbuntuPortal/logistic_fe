import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { mockApi, renderCarrier } from "@/test-utils/carrier";
import { setCarrierSession } from "@/test-utils/next-auth-mock";
import AdminAuditLogs from "@/components/logistics/admin/AdminAuditLogs";
import AdminInvoices from "@/components/logistics/admin/AdminInvoices";
import {
  auditQuery,
  invoicePdfHref,
  invoiceStatus,
  toPage,
} from "@/lib/logistics/admin/records";

// Admin read-only records: the audit trail and invoices, on server state.

vi.mock("next-auth/react", () => import("@/test-utils/next-auth-mock"));

beforeEach(() => setCarrierSession({ role: "admin", carrierId: null }));
afterEach(() => vi.unstubAllGlobals());

const LOG = {
  id: "L-1",
  actor: "ops@ubuntu.africa",
  action: "approved",
  target: "rate:R-9",
  before: { status: "pending" },
  after: { status: "approved" },
  created_at: "2026-11-20T10:00:00Z",
};
const LOG2 = {
  id: "L-2",
  actor: "carrier@msc.com",
  action: "created",
  target: "schedule:S-1",
  before: null,
  after: null,
  created_at: "2026-11-20T11:00:00Z",
};

const INV = {
  ref: "INV-2026-0001",
  booking_ref: "UPE-2026-0001",
  amount: "2805.00",
  currency: "USD",
  status: "pending" as const,
  effective_status: "overdue" as const,
  issued_at: "2026-11-01T09:00:00Z",
  due_at: "2026-11-15T09:00:00Z",
  paid_at: null,
  pdf_url: "/media/inv.pdf",
};

describe("record helpers", () => {
  it("reads a bare array as complete and an envelope with more as partial", () => {
    expect(toPage([1, 2])).toEqual({ rows: [1, 2], total: 2, partial: false });
    expect(toPage({ results: [1], count: 40, next: "?page=2" })).toEqual({
      rows: [1],
      total: 40,
      partial: true,
    });
    expect(toPage({ results: [1], count: 1, next: null }).partial).toBe(false);
    expect(toPage(null)).toEqual({ rows: [], total: null, partial: false });
  });

  it("sends audit search to the server and leaves blanks off", () => {
    expect(auditQuery({})).toBe("");
    expect(auditQuery({ q: "  " })).toBe("");
    expect(auditQuery({ q: " rate ", action: "approved" })).toBe(
      "?q=rate&action=approved"
    );
  });

  it("takes overdue from the server, never from dates", () => {
    expect(
      invoiceStatus({ status: "pending", effective_status: "overdue" })
    ).toBe("overdue");
    // Due date long past, but the server says pending: show pending.
    expect(invoiceStatus({ status: "pending" })).toBe("pending");
    expect(invoicePdfHref("INV 1")).toBe("/api/logistics/invoices/INV%201/pdf");
  });
});

describe("audit trail", () => {
  it("renders the server's entries with before/after on demand", async () => {
    mockApi({ "GET /logistics/audit-logs/": { body: [LOG, LOG2] } });
    renderCarrier(<AdminAuditLogs />);
    expect(await screen.findByText("ops@ubuntu.africa")).toBeInTheDocument();
    expect(screen.getByText("rate:R-9")).toBeInTheDocument();
    // An entry with no snapshots can't be expanded.
    expect(
      screen.getByText("carrier@msc.com").closest("button")
    ).toBeDisabled();
    await userEvent.click(screen.getByText("ops@ubuntu.africa"));
    expect(screen.getByText(/"status": "pending"/)).toBeInTheDocument();
    expect(screen.getByText(/"status": "approved"/)).toBeInTheDocument();
  });

  it("searches on the server, debounced", async () => {
    const api = mockApi({
      "GET /logistics/audit-logs/": { body: [LOG, LOG2] },
      "GET /logistics/audit-logs/?q=msc": { body: [LOG2] },
    });
    renderCarrier(<AdminAuditLogs />);
    await screen.findByText("ops@ubuntu.africa");
    await userEvent.type(
      screen.getByLabelText("Search the audit trail"),
      "msc"
    );
    await waitFor(() =>
      expect(screen.queryByText("ops@ubuntu.africa")).not.toBeInTheDocument()
    );
    expect(screen.getByText("carrier@msc.com")).toBeInTheDocument();
    const searches = api
      .callsTo("GET", "/logistics/audit-logs/?")
      .map(c => c.path);
    expect(searches).toEqual(["/logistics/audit-logs/?q=msc"]);
  });

  it("says when the server returned only part of the trail", async () => {
    mockApi({
      "GET /logistics/audit-logs/": {
        body: { results: [LOG], count: 250, next: "?page=2" },
      },
    });
    renderCarrier(<AdminAuditLogs />);
    expect(
      await screen.findByText(/Showing the 1 most recent entries of 250/)
    ).toBeInTheDocument();
  });

  it("shows a failure as an error, not sample entries", async () => {
    mockApi({
      "GET /logistics/audit-logs/": { status: 403, body: { detail: "Nope" } },
    });
    renderCarrier(<AdminAuditLogs />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /access denied/i
    );
  });

  it("distinguishes an empty trail from an empty search", async () => {
    mockApi({
      "GET /logistics/audit-logs/": { body: [] },
      "GET /logistics/audit-logs/?q=zzz": { body: [] },
    });
    renderCarrier(<AdminAuditLogs />);
    expect(
      await screen.findByText("No audit entries yet.")
    ).toBeInTheDocument();
    await userEvent.type(
      screen.getByLabelText("Search the audit trail"),
      "zzz"
    );
    expect(
      await screen.findByText("No audit entries match this search.")
    ).toBeInTheDocument();
  });
});

describe("invoices", () => {
  it("renders the server's invoices with the server's status and the PDF proxy", async () => {
    mockApi({ "GET /logistics/invoices/": { body: [INV] } });
    renderCarrier(<AdminInvoices />);
    const row = within(
      (await screen.findByText("INV-2026-0001")).closest("tr")!
    );
    expect(row.getByText("$2,805.00")).toBeInTheDocument();
    expect(row.getByText("overdue")).toBeInTheDocument();
    expect(row.getByRole("link", { name: "UPE-2026-0001" })).toHaveAttribute(
      "href",
      "/admin/bookings/UPE-2026-0001"
    );
    // The platform PDF through the proxy, never the raw media URL.
    expect(
      row.getByRole("link", { name: "Download INV-2026-0001" })
    ).toHaveAttribute("href", "/api/logistics/invoices/INV-2026-0001/pdf");
  });

  it("shows empty and error states distinctly", async () => {
    mockApi({ "GET /logistics/invoices/": { body: [] } });
    const { unmount } = renderCarrier(<AdminInvoices />);
    expect(
      await screen.findByText("No invoices have been issued yet.")
    ).toBeInTheDocument();
    unmount();
    mockApi({
      "GET /logistics/invoices/": { status: 400, body: { detail: "Broken" } },
    });
    renderCarrier(<AdminInvoices />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Broken");
  });

  it("does not load for a non-admin session", async () => {
    setCarrierSession({ role: "carrier" });
    const api = mockApi({ "GET /logistics/invoices/": { body: [INV] } });
    renderCarrier(<AdminInvoices />);
    await new Promise(r => setTimeout(r, 50));
    expect(api.calls).toHaveLength(0);
  });
});
