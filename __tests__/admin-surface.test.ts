import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { bookingFromDto } from "../lib/logistics/adapters";
import type { BookingDto } from "../lib/logistics/adapters";

// The admin surface's two invariants.
//
// 1. The stage is advanced by the platform, never the browser. The legacy admin
//    screen let an operator pick any stage and wrote it to the local store,
//    which the platform never saw. That control is gone; this guards it from
//    coming back, the same way `no-invented-pricing.test.ts` guards pricing.
// 2. Every link in the admin sidebar points at a page that exists. The layout
//    had `/admin/settings` and `/admin/help-center` hrefs with no pages behind
//    them — a dead link a reviewer only finds by clicking.

const dto: BookingDto = {
  ref: "LOG-ADMIN-1",
  stage: 3,
  created_at: "2026-10-15T10:30:00Z",
  payment_status: "paid",
  carrier_name: "Maersk",
  carrier: "maersk",
  mode: "Sea",
  commodity: "General Cargo",
  pol_code: "NGAPP",
  pod_code: "NLRTM",
  containers: 1,
  container_type: "40HC",
  base_freight: "2000.00",
  surcharges: "200.00",
  markup_pct: "10.0",
  total: "2420.00",
  currency: "USD",
  status: "IN TRANSIT",
  pol: "Apapa (Lagos)",
  pod: "Rotterdam",
  documents: {},
  stage_label: "In Transit",
  eta: "2026-11-12T00:00:00Z",
  etd: "2026-10-15T00:00:00Z",
  tracking_id: "TRK-ADMIN-1",
};

describe("bookingFromDto carrier submission", () => {
  it("maps carrier_submission_stage, defaulting to 0 when absent", () => {
    expect(bookingFromDto(dto).carrierSubmissionStage).toBe(0);
  });

  it("carries the platform's stage value", () => {
    expect(
      bookingFromDto({ ...dto, carrier_submission_stage: 2 })
        .carrierSubmissionStage
    ).toBe(2);
  });

  it("clamps an out-of-range stage into 0..2", () => {
    expect(
      bookingFromDto({ ...dto, carrier_submission_stage: 9 })
        .carrierSubmissionStage
    ).toBe(2);
    expect(
      bookingFromDto({ ...dto, carrier_submission_stage: -4 })
        .carrierSubmissionStage
    ).toBe(0);
  });

  it("maps the MBL number when the platform supplies one", () => {
    expect(bookingFromDto({ ...dto, mbl_number: "MBL-1" }).mblNumber).toBe(
      "MBL-1"
    );
  });
});

const LOGISTICS_ROOT = join(process.cwd(), "components", "logistics");
const ADMIN_ROOT = join(LOGISTICS_ROOT, "admin");
const BOOKING_DETAIL = join(LOGISTICS_ROOT, "bookings", "BookingDetail.tsx");

const walkTs = (dir: string): string[] =>
  readdirSync(dir).flatMap(entry => {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) return walkTs(full);
    return full.endsWith(".tsx") || full.endsWith(".ts") ? [full] : [];
  });

/** Match against code only, so prose naming the removed control is allowed. */
const codeOf = (file: string) =>
  readFileSync(file, "utf-8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*$/gm, "");

describe("no browser-side stage control", () => {
  // The operability screens: every admin component, plus the booking detail the
  // admin shares with bco/ff. PaymentDetail is deliberately out of scope — its
  // `advanceStage` runs only on the offline sample-payment path, after
  // `markPaid`, not as an operator control.
  const files = [...walkTs(ADMIN_ROOT), BOOKING_DETAIL];

  it("finds the operability screens to check", () => {
    expect(files.length).toBeGreaterThan(4);
  });

  it("never calls advanceStage or updateCarrierSubmission", () => {
    const offenders = files.filter(file =>
      /\b(?:advanceStage|updateCarrierSubmission)\b/.test(codeOf(file))
    );
    expect(offenders).toEqual([]);
  });
});

const ADMIN_DIR = join(process.cwd(), "app", "(dashboard)", "admin");
const ADMIN_LAYOUT = join(ADMIN_DIR, "layout.tsx");

describe("admin sidebar links resolve to real pages", () => {
  const layout = readFileSync(ADMIN_LAYOUT, "utf-8");
  const hrefs = [...layout.matchAll(/href:\s*"(\/admin[^"]*)"/g)].map(
    m => m[1]
  );

  it("extracts the sidebar hrefs", () => {
    expect(hrefs.length).toBeGreaterThan(5);
  });

  it("every href has a page.tsx behind it", () => {
    const missing = hrefs.filter(href => {
      const rel = href.replace(/^\/admin\/?/, "");
      const page = rel
        ? join(ADMIN_DIR, rel, "page.tsx")
        : join(ADMIN_DIR, "page.tsx");
      return !existsSync(page);
    });
    expect(missing).toEqual([]);
  });
});
