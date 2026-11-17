import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import {
  carrierRateFromDto,
  carrierRatesFromDtos,
  rateFromDto,
  schedulesFromDtos,
  vesselsFromSchedules,
  carriersFromDtos,
  markupPoliciesFromDtos,
  auditLogsFromDtos,
} from "../lib/logistics/adapters";
import type { RateDto } from "../lib/logistics/adapters";

// The carrier margin invariant.
//
// `GET /logistics/rates/` answers a carrier with its own rates — and those rows
// carry `sell_rate` and `markup_pct`, which are Ubuntu's margin. The server
// should never return them, but the adapter is the last line of defence: if a
// mis-scoped token leaks the fields, this is what keeps them out of the store
// and off the DOM. The failure mode is silent (a number renders fine whether or
// not it is a secret), so it is tested rather than eyeballed.

const dtoWithMargin = (overrides: Partial<RateDto> = {}): RateDto => ({
  id: "R-CARRIER-1",
  mode: "Sea",
  pol: "Apapa (Lagos)",
  pol_code: "NGAPP",
  pod: "Rotterdam",
  pod_code: "NLRTM",
  carrier: "maersk",
  carrier_name: "Maersk",
  container_type: "40HC",
  base_rate: "2000.00",
  status: "approved",
  effective_status: "approved",
  markup_pct: "12.5",
  markup_applied: true,
  markup_amount: "250.00",
  sell_rate: "2250.00",
  published: true,
  valid_from: "2026-10-01",
  valid_until: "2026-12-01",
  transit_days: 28,
  days_until_expiry: 40,
  is_bookable: true,
  price: "2000.00",
  currency: "USD",
  ...overrides,
});

describe("carrierRateFromDto", () => {
  it("strips sell_rate — the gross price that encodes the margin", () => {
    const rate = carrierRateFromDto(dtoWithMargin());
    expect(rate.sellRate).toBeUndefined();
  });

  it("strips markup_pct and never zeroes it", () => {
    const rate = carrierRateFromDto(dtoWithMargin());
    // `undefined`, not `0`: a 0% markup is a legitimate value and would render
    // as a truthful-looking lie on a carrier screen.
    expect(rate.markupPct).toBeUndefined();
  });

  it("keeps the carrier's own net base_rate", () => {
    const rate = carrierRateFromDto(dtoWithMargin());
    expect(rate.baseRate).toBe(2000);
    // The carrier's own net rate is not secret and is useful to them.
    expect(rate.netRate).toBe(2000);
  });

  it("carries effective_status and is_bookable for rendering", () => {
    const rate = carrierRateFromDto(
      dtoWithMargin({ effective_status: "expired", is_bookable: false })
    );
    expect(rate.effectiveStatus).toBe("expired");
    expect(rate.isBookable).toBe(false);
  });

  it("the admin view by contrast keeps the margin", () => {
    const admin = rateFromDto(dtoWithMargin(), { adminView: true });
    expect(admin.sellRate).toBe(2250);
    expect(admin.markupPct).toBe(12.5);

    const carrier = carrierRateFromDto(dtoWithMargin());
    expect(carrier.sellRate).not.toBe(admin.sellRate);
    expect(carrier.markupPct).not.toBe(admin.markupPct);
  });

  it("no key on the carrier rate serialises to a margin value", () => {
    const carrier = carrierRateFromDto(dtoWithMargin());
    const json = JSON.stringify(carrier);
    // The raw numbers from the wire must not appear anywhere in the object.
    expect(json).not.toContain("2250");
    expect(json).not.toContain("12.5");
    expect(json).not.toContain("250.00");
  });
});

describe("carrierRatesFromDtos", () => {
  it("strips every row", () => {
    const rates = carrierRatesFromDtos([
      dtoWithMargin({ id: "A" }),
      dtoWithMargin({ id: "B", sell_rate: "9999.00", markup_pct: "50" }),
    ]);
    expect(rates).toHaveLength(2);
    for (const r of rates) {
      expect(r.sellRate).toBeUndefined();
      expect(r.markupPct).toBeUndefined();
    }
  });
});

describe("schedulesFromDtos", () => {
  it("maps a schedule row and derives vessels from it", () => {
    const schedules = schedulesFromDtos([
      {
        id: "s1",
        carrier: "maersk",
        carrier_name: "Maersk",
        vessel: "v1",
        vessel_name: "MV Atlantic Pearl",
        route: "NGAPP-NLRTM",
        pol: "Apapa (Lagos)",
        pol_code: "NGAPP",
        pod: "Rotterdam",
        pod_code: "NLRTM",
        departure_date: "2026-10-01",
        arrival_date: "2026-10-29",
        transit_days: 28,
        status: "published",
        published: true,
      },
      {
        id: "s2",
        carrier: "maersk",
        carrier_name: "Maersk",
        vessel: "v1",
        vessel_name: "MV Atlantic Pearl",
        route: "NGAPP-NLRTM",
        pol: "Apapa (Lagos)",
        pol_code: "NGAPP",
        pod: "Rotterdam",
        pod_code: "NLRTM",
        departure_date: "2026-11-01",
        arrival_date: "2026-11-29",
        transit_days: 28,
        status: "published",
        published: true,
      },
    ]);

    expect(schedules[0].vesselName).toBe("MV Atlantic Pearl");
    expect(schedules[0].departureDate).toBe("2026-10-01");

    // The platform has no vessels endpoint (probe: 404), so vessels are a
    // de-duplicated view of the schedules and nothing else.
    const vessels = vesselsFromSchedules(schedules);
    expect(vessels).toHaveLength(1);
    expect(vessels[0].name).toBe("MV Atlantic Pearl");
    expect(vessels[0].departures).toBe(2);
  });

  it("never invents a vessel when schedules are empty", () => {
    expect(vesselsFromSchedules([])).toEqual([]);
  });
});

describe("carriersFromDtos", () => {
  it("maps an onboarding stage through untouched", () => {
    const carriers = carriersFromDtos([
      {
        id: "c1",
        name: "Maersk",
        stage: "sba_signed",
        code: "maersk",
        email: "ops@maersk.com",
      },
    ]);
    expect(carriers[0].stage).toBe("sba_signed");
    expect(carriers[0].code).toBe("maersk");
  });

  it("falls back to the id when no code is given", () => {
    const carriers = carriersFromDtos([
      { id: "c2", name: "ZIM", stage: "prospect" },
    ]);
    expect(carriers[0].code).toBe("c2");
  });
});

describe("markupPoliciesFromDtos", () => {
  it("coerces the pct string to a number", () => {
    const policies = markupPoliciesFromDtos([
      { id: "p1", pct: "12.5", carrier: "maersk", pol_code: "NGAPP" },
    ]);
    expect(policies[0].pct).toBe(12.5);
    expect(policies[0].polCode).toBe("NGAPP");
  });
});

describe("auditLogsFromDtos", () => {
  it("maps actor, action and before/after", () => {
    const logs = auditLogsFromDtos([
      {
        id: "a1",
        actor: "admin@ubuntu.com",
        action: "rate.publish",
        target: "R-1",
        before: { published: false },
        after: { published: true },
        created_at: "2026-10-15T09:00:00Z",
      },
    ]);
    expect(logs[0].action).toBe("rate.publish");
    expect(logs[0].after).toEqual({ published: true });
  });
});

// The runtime adapters strip the margin, but a carrier component could still
// reach for it by name — reading `rate.markupPct` off a value whose type no
// longer promises it, or importing a wire field. This is the source-level guard
// the same way `no-invented-pricing.test.ts` guards pricing: the type is not
// enough, because `markupPct?` is optional and reads as `undefined` rather than
// failing to compile.

const CARRIER_COMPONENT_ROOT = join(
  process.cwd(),
  "components",
  "logistics",
  "carrier"
);

const walkTsx = (dir: string): string[] =>
  readdirSync(dir).flatMap(entry => {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) return walkTsx(full);
    return full.endsWith(".tsx") ? [full] : [];
  });

/**
 * Match against code only. The prose in these components names the fields it is
 * deliberately not using ("strips `sellRate` / `markupPct`"), and a guard that
 * cannot tell a warning from a violation would force those warnings out.
 */
const codeOf = (file: string) =>
  readFileSync(file, "utf-8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*$/gm, "");

describe("carrier UI never renders the margin", () => {
  const files = walkTsx(CARRIER_COMPONENT_ROOT);

  it("finds the carrier components it is meant to be checking", () => {
    expect(files.length).toBeGreaterThan(3);
  });

  it("no carrier component references a margin field", () => {
    // `markupPct` / `sellRate` are the model names; the snake_case forms are the
    // wire names a component could import from contracts by mistake.
    const offenders = files.filter(file =>
      /\b(?:markupPct|sellRate|markup_pct|sell_rate|markupAmount|markup_amount)\b/.test(
        codeOf(file)
      )
    );
    expect(offenders).toEqual([]);
  });

  it("no carrier component renders a booking total (the customer's price)", () => {
    // `booking.total` is what the customer pays and therefore encodes the
    // margin. A carrier sees routes and cargo, never this figure.
    const offenders = files.filter(file =>
      /\b(?:b|booking)\.total\b/.test(codeOf(file))
    );
    expect(offenders).toEqual([]);
  });
});
