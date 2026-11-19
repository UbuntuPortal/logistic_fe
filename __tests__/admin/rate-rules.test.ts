import { describe, expect, it } from "vitest";
import {
  isLive,
  policyBody,
  rateActions,
  rateStatus,
} from "@/lib/logistics/admin/queries";
import { rateDto } from "@/test-utils/carrier";

// ADM-04/05: which actions are offered follows the server's fields and the
// guide's order (approve → markup → publish). The server still validates.

const pending = rateDto({ status: "pending", effective_status: "pending" });
const approved = rateDto({
  status: "approved",
  effective_status: "approved",
  markup_applied: false,
  published: false,
});
const marked = { ...approved, markup_applied: true };
const live = { ...marked, published: true, is_bookable: true };

describe("rateActions", () => {
  it("pending: approve or reject only", () => {
    expect(rateActions(pending)).toEqual({
      approve: true,
      reject: true,
      markup: false,
      publish: false,
      unpublish: false,
    });
  });

  it("approved without markup: markup or reject, never publish", () => {
    const a = rateActions(approved);
    expect(a.markup).toBe(true);
    expect(a.publish).toBe(false);
    expect(a.approve).toBe(false);
  });

  it("approved with markup: publish becomes available", () => {
    expect(rateActions(marked).publish).toBe(true);
  });

  it("published: only unpublish (no reject, re-markup or re-publish)", () => {
    expect(rateActions(live)).toEqual({
      approve: false,
      reject: false,
      markup: false,
      publish: false,
      unpublish: true,
    });
  });

  it("an expired approved rate cannot be marked up or published", () => {
    const expired = { ...marked, effective_status: "expired" };
    expect(rateActions(expired).publish).toBe(false);
    expect(rateActions(expired).markup).toBe(false);
  });

  it("rejected: nothing to do", () => {
    const r = rateActions(
      rateDto({ status: "rejected", effective_status: "rejected" })
    );
    expect(Object.values(r).some(Boolean)).toBe(false);
  });
});

describe("rate state helpers", () => {
  it("rateStatus prefers effective_status and lower-cases", () => {
    expect(
      rateStatus(rateDto({ status: "approved", effective_status: "EXPIRED" }))
    ).toBe("expired");
    expect(
      rateStatus(rateDto({ status: "pending", effective_status: undefined }))
    ).toBe("pending");
  });

  it("isLive needs the server's published flag; approval alone is not live", () => {
    expect(isLive(approved)).toBe(false);
    expect(isLive(marked)).toBe(false);
    expect(isLive(live)).toBe(true);
    expect(isLive({ ...live, is_bookable: false })).toBe(false);
  });
});

describe("policyBody (markup rules)", () => {
  const base = {
    carrier: "",
    pol_code: "",
    pod_code: "",
    pct: " 12.5 ",
    priority: "3",
    active: true,
  };

  it("a new catch-all rule omits blank scope fields", () => {
    expect(policyBody(base)).toEqual({
      pct: "12.5",
      priority: 3,
      active: true,
    });
  });

  it("a new scoped rule sends its scope", () => {
    expect(
      policyBody({ ...base, carrier: "carrier-msc", pol_code: "NGAPP" })
    ).toEqual({
      pct: "12.5",
      priority: 3,
      active: true,
      carrier: "carrier-msc",
      pol_code: "NGAPP",
    });
  });

  it("an edit sends null for cleared scope so PATCH really clears it", () => {
    expect(policyBody({ ...base, id: "p1", pol_code: "NGAPP" })).toEqual({
      pct: "12.5",
      priority: 3,
      active: true,
      carrier: null,
      pol_code: "NGAPP",
      pod_code: null,
    });
  });

  it("a non-numeric priority becomes 0, not NaN", () => {
    expect(policyBody({ ...base, priority: "high" }).priority).toBe(0);
  });
});
