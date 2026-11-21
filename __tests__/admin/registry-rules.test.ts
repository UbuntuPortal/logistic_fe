import { describe, expect, it } from "vitest";
import {
  carrierBody,
  scheduleDecisionBody,
  scheduleDecisions,
} from "@/lib/logistics/admin/queries";

// ADM-07 / ADM-08 rules that do not need a screen.

describe("scheduleDecisions (lowercase API statuses)", () => {
  it("submitted → approve or reject", () => {
    expect(scheduleDecisions("submitted")).toEqual(["approved", "rejected"]);
  });
  it("approved → publish or reject (approval comes before publishing)", () => {
    expect(scheduleDecisions("approved")).toEqual(["published", "rejected"]);
  });
  it("published, rejected, draft and unknown → nothing", () => {
    for (const s of ["published", "rejected", "draft", "on_hold", ""])
      expect(scheduleDecisions(s)).toEqual([]);
  });
  it("tolerates title-case from older data without changing the API value", () => {
    expect(scheduleDecisions("Submitted")).toEqual(["approved", "rejected"]);
  });
});

describe("scheduleDecisionBody", () => {
  it("sends the lowercase target status", () => {
    expect(scheduleDecisionBody("approved")).toEqual({ status: "approved" });
    expect(scheduleDecisionBody("published")).toEqual({ status: "published" });
  });
  it("adds a trimmed reason only to a rejection", () => {
    expect(scheduleDecisionBody("rejected", "  Port closed  ")).toEqual({
      status: "rejected",
      reason: "Port closed",
    });
    expect(scheduleDecisionBody("rejected", "   ")).toEqual({
      status: "rejected",
    });
    expect(scheduleDecisionBody("approved", "ignored")).toEqual({
      status: "approved",
    });
  });
});

describe("carrierBody", () => {
  const form = {
    name: " MSC ",
    legal_name: "Mediterranean Shipping Company S.A.",
    code: "msc",
    scac: "mscu",
    hq: "",
    region: "Global",
    email: "",
  };

  it("create: trims, upper-cases codes, drops blanks", () => {
    expect(carrierBody(form, false)).toEqual({
      name: "MSC",
      legal_name: "Mediterranean Shipping Company S.A.",
      code: "MSC",
      scac: "MSCU",
      region: "Global",
    });
  });

  it("edit: a cleared optional field is sent as null; the name never is", () => {
    const body = carrierBody({ ...form, name: "" }, true) as Record<
      string,
      unknown
    >;
    expect(body.hq).toBeNull();
    expect(body.email).toBeNull();
    expect(body).not.toHaveProperty("name");
  });
});
