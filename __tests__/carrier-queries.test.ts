import { describe, expect, it, vi } from "vitest";

vi.mock("next-auth/react", () => ({
  getSession: vi.fn(async () => null),
  signOut: vi.fn(),
  useSession: vi.fn(() => ({ data: null, status: "unauthenticated" })),
}));

import { LogisticsApiError } from "@/lib/logistics/api/client";
import {
  canCarrierAct,
  describeError,
  type BookingDto,
} from "@/lib/logistics/carrier/queries";

const booking = (over: Partial<BookingDto> = {}): BookingDto =>
  ({
    ref: "UPE-2026-0001",
    mode: "Sea",
    status: "CONFIRMED",
    stage: 3,
    stage_label: "Confirmed",
    containers: 1,
    ...over,
  }) as BookingDto;

describe("canCarrierAct (FE-06)", () => {
  it("offers actions on a booking not yet handed over", () => {
    expect(canCarrierAct(booking({ carrier_submission_stage: 0 }))).toBe(true);
    expect(canCarrierAct(booking({ carrier_submission_stage: 1 }))).toBe(true);
    // Absent on some list rows; the server still validates the call.
    expect(canCarrierAct(booking())).toBe(true);
  });

  it("hides actions once the server records acceptance", () => {
    expect(
      canCarrierAct(booking({ status: "LOADED", carrier_submission_stage: 2 }))
    ).toBe(false);
  });

  it("hides actions on terminal statuses", () => {
    expect(canCarrierAct(booking({ status: "CANCELLED" }))).toBe(false);
    expect(canCarrierAct(booking({ status: "DELIVERED" }))).toBe(false);
  });
});

describe("describeError (FE-02)", () => {
  it("calls out a 403 as an access problem, not empty data", () => {
    const msg = describeError(
      new LogisticsApiError(403, { detail: "Forbidden" }, "x")
    );
    expect(msg).toMatch(/access/i);
  });

  it("passes server validation through verbatim", () => {
    const err = new LogisticsApiError(
      400,
      { base_rate: ["Ensure this value is greater than 0."] },
      "Could not submit the rate"
    );
    expect(err.fields.base_rate).toEqual([
      "Ensure this value is greater than 0.",
    ]);
    expect(describeError(err)).toContain("greater than 0");
  });
});
