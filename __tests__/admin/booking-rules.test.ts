import { describe, expect, it } from "vitest";
import {
  adminBookingActions,
  BOOKING_STATUSES,
  bookingDocuments,
  bookingQuery,
  documentActions,
  documentPdfHref,
  submissionOutcome,
} from "@/lib/logistics/admin/bookings";

// ADM-10 … ADM-13 rules that don't need a screen.

describe("bookingQuery (server filters)", () => {
  it("sends q, status and mode, and leaves blanks off", () => {
    expect(bookingQuery({})).toBe("");
    expect(bookingQuery({ q: "  ", status: "", mode: "" })).toBe("");
    expect(bookingQuery({ q: " maersk " })).toBe("?q=maersk");
    expect(
      bookingQuery({ q: "lagos", status: "AWAITING PAYMENT", mode: "Sea" })
    ).toBe("?q=lagos&status=AWAITING+PAYMENT&mode=Sea");
  });

  it("keeps the status's case and spaces (the filter is case-sensitive)", () => {
    const p = new URLSearchParams(bookingQuery({ status: "IN TRANSIT" }));
    expect(p.get("status")).toBe("IN TRANSIT");
  });
});

describe("BOOKING_STATUSES", () => {
  it("is the guide's complete list of 11, with no invented statuses", () => {
    expect(BOOKING_STATUSES).toHaveLength(11);
    expect(BOOKING_STATUSES).toContain("PENDING QUOTATION");
    expect(BOOKING_STATUSES).not.toContain("PENDING" as never);
  });
});

describe("adminBookingActions", () => {
  const b = (
    status: string,
    payment_status: "paid" | "unpaid" = "paid",
    carrier_submission_stage: number | null = 1
  ) =>
    adminBookingActions({ status, payment_status, carrier_submission_stage });

  it("offers everything on an open, paid, not-yet-accepted booking", () => {
    expect(b("CONFIRMED")).toEqual({
      accept: true,
      reject: true,
      cancel: true,
      submit: true,
    });
  });

  it("gates sending to the carrier on the server's payment status", () => {
    expect(b("AWAITING PAYMENT", "unpaid").submit).toBe(false);
    expect(b("AWAITING PAYMENT", "unpaid").accept).toBe(true);
  });

  it("stops accept, reject and submit once the carrier has accepted", () => {
    const a = b("LOADED", "paid", 2);
    expect(a).toEqual({
      accept: false,
      reject: false,
      cancel: true,
      submit: false,
    });
  });

  it("offers nothing on a terminal booking", () => {
    for (const s of ["DELIVERED", "CANCELLED"]) {
      expect(Object.values(b(s)).some(Boolean), s).toBe(false);
    }
  });

  it("treats a missing handover stage as not handed over", () => {
    expect(b("CONFIRMED", "paid", null).accept).toBe(true);
  });
});

describe("documentActions (the UI enforces the lock)", () => {
  it("never offers download for a locked or missing document", () => {
    expect(documentActions({ status: "locked" })).toEqual({
      download: false,
      issue: false,
      release: true,
    });
    expect(documentActions({ status: "missing" })).toEqual({
      download: false,
      issue: true,
      release: false,
    });
  });

  it("offers download for issued documents", () => {
    expect(documentActions({ status: "complete" }).download).toBe(true);
    expect(documentActions({ status: "pending" }).download).toBe(true);
  });

  it("lists documents in the server's order, not the constant sea sequence", () => {
    const hub = {
      booking_ref: "R",
      unlocked: true,
      sequence: ["VGM", "SI", "HBL", "EIR"],
      documents: [
        { doc_type: "AWB", status: "missing" },
        { doc_type: "Invoice", status: "missing" },
      ],
    } as never;
    expect(bookingDocuments(hub).map(d => d.doc_type)).toEqual([
      "AWB",
      "Invoice",
    ]);
    expect(bookingDocuments(undefined)).toEqual([]);
  });

  it("downloads through the same-origin PDF proxy", () => {
    expect(documentPdfHref("UPE-1", "VGM")).toBe(
      "/api/logistics/bookings/UPE-1/documents/vgm/pdf"
    );
  });
});

describe("submissionOutcome", () => {
  it("reads a successful outcome with the carrier reference", () => {
    expect(
      submissionOutcome({
        success: true,
        route: "api",
        carrier_reference: "MSC1",
      })
    ).toEqual({
      ok: true,
      route: "api",
      reference: "MSC1",
      needsSetup: false,
      error: null,
    });
  });

  it("treats success:false or an error as a failure even on HTTP 200", () => {
    expect(submissionOutcome({ success: false, error: "Timeout" }).ok).toBe(
      false
    );
    expect(submissionOutcome({ error: "Rejected by INTTRA" })).toMatchObject({
      ok: false,
      error: "Rejected by INTTRA",
    });
    expect(
      submissionOutcome({ success: false, needs_setup: true, detail: "No key" })
    ).toMatchObject({ ok: false, needsSetup: true, error: "No key" });
  });

  it("counts a plain booking reply as recorded", () => {
    expect(submissionOutcome({ ref: "UPE-1", status: "CONFIRMED" }).ok).toBe(
      true
    );
  });
});
