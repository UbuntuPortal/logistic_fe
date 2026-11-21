import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

// Invariant 1: the server owns pricing.
//
// These are source-level guards rather than render tests. The failure mode this
// prevents is quiet and easy to reintroduce — a component importing a local
// carrier list and pairing it with a locally invented price renders perfectly,
// type-checks, and ships wrong numbers to customers.

// Two of these checks are structural and stay precise. A check on
// `rate?.x ?? something` fallbacks was written and dropped: a legitimate chain
// like `rate?.netRate ?? rate?.baseRate ?? 0` is all platform data, and no regex
// separated it from the `?? c.price` bug. The stronger guard is the file
// existence check — the fabricated lists are deleted, not merely unused.

const COMPONENT_ROOT = join(process.cwd(), "components", "logistics");
const LOGISTICS_LIB = join(process.cwd(), "lib", "logistics");

/** Modules that once held fabricated carriers, airlines, ports and prices. */
const FABRICATED_MODULES = [
  join(LOGISTICS_LIB, "mock-data.ts"),
  join(LOGISTICS_LIB, "data", "carriers.ts"),
  join(LOGISTICS_LIB, "data", "ports.ts"),
  join(LOGISTICS_LIB, "data", "commodities.ts"),
];

const exists = (path: string) => existsSync(path);

const walk = (dir: string, exts = [".tsx", ".ts"]): string[] =>
  readdirSync(dir).flatMap(entry => {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) return walk(full, exts);
    return exts.some(e => full.endsWith(e)) ? [full] : [];
  });

const components = walk(COMPONENT_ROOT, [".tsx"]);
const libFiles = walk(LOGISTICS_LIB, [".ts", ".tsx"]);
const sourceOf = (file: string) => readFileSync(file, "utf-8");

describe("no invented carrier or airline pricing in the UI", () => {
  it("finds the components it is meant to be checking", () => {
    expect(components.length).toBeGreaterThan(10);
  });

  it("the fabricated data modules stay deleted", () => {
    // These held invented carrier legal names, partner email addresses, base
    // prices and per-kg air rates. They have no remaining consumer, so they are
    // removed rather than left as a trap for the next import.
    expect(FABRICATED_MODULES.filter(exists)).toEqual([]);
  });

  it("no component imports a local carrier or airline list", () => {
    // A `carriers` state or prop name is fine; importing a fabricated *list* from
    // the deleted module paths is the tell. This is deliberately narrow — it
    // matches those paths, not any file exporting a `carriers` array, so the
    // existence check above is what stops a re-introduction under a new name.
    const offenders = components.filter(file =>
      /import\s*\{[^}]*\b(?:carriers|airlines)\b[^}]*\}\s*from\s*"@\/lib\/logistics\/(?:mock-data|data\/)/.test(
        sourceOf(file)
      )
    );
    expect(offenders).toEqual([]);
  });

  it("no component multiplies a per-unit price by a weight locally", () => {
    // The air flow used to render `rate * weight`. Any surviving `rate *
    // weight`-shaped expression in a component is client-side pricing.
    const offenders = components.filter(file =>
      /(?:rate|price|baseRate|unitPrice)\s*\*\s*(?:weight|cargo\.weight|kg)\b/i.test(
        sourceOf(file)
      )
    );
    expect(offenders).toEqual([]);
  });

  it("no component falls back to a hardcoded price when a rate is missing", () => {
    // `rate?.baseRate ?? 4000` invents a price the platform never issued. A `?? 0`
    // null guard is fine: zero means "no price", it is not a quote.
    const offenders = components.filter(file =>
      /(?:rate|price|baseRate)\s*(?:\?\.|&&)[^;?]*\?\?\s*[1-9]\d*/.test(
        sourceOf(file)
      )
    );
    expect(offenders).toEqual([]);
  });
});

// The guards above match syntax, which is easy to satisfy without changing
// behaviour. The failure that actually shipped is a data-flow one, so these
// couple the fallback to the flag that is supposed to reveal it.

describe("the offline fallback cannot be presented as platform data", () => {
  /**
   * Store-backed surfaces that can put a money figure on screen. Surfaces that
   * read through the carrier or admin query layer are excluded: they use
   * `fetchStrict`, which throws instead of serving seed data, so there is no
   * fallback to disclose (guarded below).
   */
  const QUERY_BACKED =
    /@\/lib\/logistics\/(carrier|admin)\/(queries|bookings|records)/;
  const priceSurfaces = components.filter(file => {
    const src = sourceOf(file);
    return (
      !QUERY_BACKED.test(src) &&
      /\brates\b/.test(src) &&
      /\busd\(|\bbaseRate\b|\bprice\b/.test(src)
    );
  });

  it("finds the price surfaces it is meant to be checking", () => {
    // The customer rate finder, schedules explorer and booking wizard still
    // read the store. Carrier and admin screens moved to fetchStrict query
    // layers and are guarded separately below.
    expect(priceSurfaces.length).toBeGreaterThanOrEqual(3);
  });

  it("every store-backed price surface discloses that it may be a fallback", () => {
    // `sample.rates` starts true and is only cleared by a successful
    // `searchRates`, so a surface that says nothing about it can render the
    // invented seedRates with no indication they are invented. ShippingFlow did
    // exactly this: no `LiveDataBanner`, no `sample`, four seeded quotes
    // rendered as approved selections on the lane the wizard defaults to.
    //
    // Three disclosure mechanisms count, because they are all honest ones: read
    // the flag, delegate to `LiveDataBanner` (which reads it), or carry a
    // permanent inline fixture notice the way the schedules explorer does.
    // What is rejected is a price surface with none of them.
    const discloses = /\bsample\b|LiveDataBanner|fixture/i;
    const offenders = priceSurfaces.filter(
      file => !discloses.test(sourceOf(file))
    );
    expect(offenders).toEqual([]);
  });

  it("a surface that can book a rate must actually gate on it", () => {
    // Stronger than reading `sample`: the booking wizard turns a selected rate
    // into a real booking, so it must both show the notice and withhold the
    // selection while the list is the fallback.
    const bookingWizard = join(COMPONENT_ROOT, "booking", "ShippingFlow.tsx");
    const src = sourceOf(bookingWizard);
    expect(src).toMatch(/LiveDataBanner/);
    expect(src).toMatch(/sample\.rates|ratesAreSample/);
  });

  it("seeded rate tables stay confined to the store", () => {
    // `seedRates` is the one invented price list still in the tree, kept for the
    // rates browser and gated by `sample.rates`. A second one anywhere else in
    // lib/ would have no such gate by construction.
    const offenders = libFiles.filter(
      file =>
        file !== join(LOGISTICS_LIB, "store.tsx") &&
        /\b(?:baseRate|price):\s*\d/.test(sourceOf(file))
    );
    expect(offenders).toEqual([]);
  });

  it("seed rates cannot be reached without the sample flag being set", () => {
    // The store seeds `rates` and `sample.rates` together. If the seed initialiser
    // survives, `initialSample()` must claim rates, or the invented figures would
    // be on screen with `sample.rates === false` and nothing would disclose it.
    const src = sourceOf(join(LOGISTICS_LIB, "store.tsx"));
    const seeded = /useState<Rate\[\]>\(\s*seed/.test(src);
    if (!seeded) return; // No seeded rates: nothing to couple.
    expect(src).toMatch(/initialSample[\s\S]{0,400}?rates:\s*true/);
  });
});

describe("the carrier workspace reads server state only (FE-02)", () => {
  const queries = sourceOf(join(LOGISTICS_LIB, "carrier", "queries.ts"));
  const carrierDir = join(COMPONENT_ROOT, "carrier");
  const carrierComponents = walk(carrierDir, [".tsx"]);

  it("the carrier query layer never degrades to seed data", () => {
    // `fetchRemote` swaps a failure for fallback data; carrier reads must throw.
    expect(queries).not.toMatch(/\bfetchRemote\b/);
    expect(queries).toMatch(/\bfetchStrict\b/);
  });

  it("carrier rates are stripped of margin on the way in", () => {
    expect(queries).toMatch(/carrierRatesFromDtos\(/);
  });

  it("no carrier screen reads rates, bookings, schedules or notifications from the store", () => {
    const storeRead =
      /const\s*\{[^}]*\b(rates|bookings|notifications|schedules|addRate|setBookings|setSchedules|addNotification)\b[^}]*\}\s*=\s*useStore\(\)/;
    const offenders = carrierComponents.filter(file =>
      storeRead.test(sourceOf(file))
    );
    expect(offenders).toEqual([]);
  });

  it("integration stays unsimulated (FE-10)", () => {
    expect(exists(join(carrierDir, "CarrierIntegration.tsx"))).toBe(false);
    for (const file of carrierComponents) {
      expect(sourceOf(file)).not.toMatch(/carrierIntegration\(/);
    }
  });

  it("vessels and schedules come from their own endpoints, never derived or seeded", () => {
    // Before the vessels endpoint existed a "fleet" was guessed from schedule
    // rows. That helper is gone, and the screens read through the query layer.
    expect(sourceOf(join(LOGISTICS_LIB, "adapters.ts"))).not.toMatch(
      /vesselsFromSchedules/
    );
    expect(queries).toMatch(/"\/logistics\/vessels\/"/);
    expect(queries).toMatch(/"\/logistics\/schedules\/"/);
    for (const name of ["CarrierVessels.tsx", "CarrierSchedules.tsx"]) {
      const src = sourceOf(join(carrierDir, name));
      expect(src).toMatch(/@\/lib\/logistics\/carrier\/queries/);
      expect(src).not.toMatch(
        /\blistSchedules\(|\bfetchRemote\b|Date\.now\(\)/
      );
    }
  });
});

describe("the admin rate workflow reads server state only (ADM-01…06)", () => {
  const adminQueries = sourceOf(join(LOGISTICS_LIB, "admin", "queries.ts"));
  const adminDir = join(COMPONENT_ROOT, "admin");
  const phase2 = [
    "AdminOverview.tsx",
    "AdminNotifications.tsx",
    "AdminRates.tsx",
    "AdminMarkup.tsx",
    "AdminMarkupPolicies.tsx",
  ].map(f => ({ f, src: sourceOf(join(adminDir, f)) }));

  it("the admin query layer never degrades to seed data", () => {
    expect(adminQueries).not.toMatch(/\bfetchRemote\b/);
    expect(adminQueries).toMatch(/\bfetchStrict\b/);
  });

  it("no rate, markup or notification screen reads or writes the local store", () => {
    for (const { f, src } of phase2) {
      expect(
        src,
        `${f} reads rates/notifications/policies from the store`
      ).not.toMatch(
        /const\s*\{[^}]*\b(rates|notifications|markupPolicies|bookings|carriers)\b[^}]*\}\s*=\s*useStore\(\)/
      );
      expect(src, `${f} writes the store`).not.toMatch(
        /\b(updateRate|addRate|markRead|markAllRead|setMarkupPolicies)\(/
      );
    }
  });

  it("no screen gates a server call on a 'live' flag (the old fake-success path)", () => {
    for (const { f, src } of phase2)
      expect(src, f).not.toMatch(/\b(rate|r|policy|p)\.live\b/);
  });

  it("revenue and totals are not summed in the browser", () => {
    const overview = phase2.find(p => p.f === "AdminOverview.tsx")!.src;
    expect(overview).toMatch(/useAdminMetrics/);
    expect(overview).not.toMatch(/\.reduce\(/);
  });

  it("the markup slider cannot exceed the platform's 25% cap", () => {
    const markup = phase2.find(p => p.f === "AdminMarkup.tsx")!.src;
    expect(adminQueries).toMatch(/MARKUP_CAP_PCT = 25/);
    expect(markup).toMatch(/max=\{MARKUP_CAP_PCT\}/);
  });

  it("the admin rate routes do not hydrate the store", () => {
    for (const r of [
      "",
      "rates",
      "markup",
      "notifications",
      "markup-policies",
    ]) {
      const page = sourceOf(
        join(process.cwd(), "app", "(dashboard)", "admin", r, "page.tsx")
      );
      expect(page, r || "overview").not.toMatch(/useLogisticsHydrate/);
    }
  });
});

describe("carrier registry, schedules and vessels read server state only (ADM-07…09)", () => {
  const adminDir = join(COMPONENT_ROOT, "admin");
  const carriers = sourceOf(join(adminDir, "AdminCarriers.tsx"));
  const schedules = sourceOf(join(adminDir, "AdminSchedules.tsx"));
  const vessels = sourceOf(
    join(COMPONENT_ROOT, "carrier", "CarrierVessels.tsx")
  );

  it("no registry or schedule screen reads or writes the store's copies", () => {
    for (const src of [carriers, schedules, vessels]) {
      expect(src).not.toMatch(
        /\b(adminCarriers|setAdminCarriers|setSchedules|addCarrier)\b/
      );
      expect(src).not.toMatch(
        /const\s*\{[^}]*\bschedules\b[^}]*\}\s*=\s*useStore\(\)/
      );
    }
  });

  it("no fake invitation: there is no invitation API", () => {
    expect(carriers).not.toMatch(/invitation sent|onClick=\{\(\) => invite/i);
  });

  it("no VGM cutoff is sent: the Schedule API has no such field", () => {
    expect(schedules).not.toMatch(/cutoffVgm|vgm_cutoff|cutoff_vgm/i);
  });

  it("schedules link real vessel records, never typed names or generated ids", () => {
    expect(schedules).toMatch(/useAdminVessels/);
    expect(schedules).not.toMatch(/Date\.now\(\)|vesselName:/);
  });

  it("the carrier, schedule and vessel admin routes do not hydrate the store", () => {
    for (const r of ["carriers", "schedules", "vessels"]) {
      const page = sourceOf(
        join(process.cwd(), "app", "(dashboard)", "admin", r, "page.tsx")
      );
      expect(page, r).not.toMatch(/useLogisticsHydrate/);
    }
  });
});

describe("admin booking oversight reads server state only (ADM-10…13)", () => {
  const adminDir = join(COMPONENT_ROOT, "admin");
  const layer = sourceOf(join(LOGISTICS_LIB, "admin", "bookings.ts"));
  const list = sourceOf(join(adminDir, "AdminBookings.tsx"));
  const detail = sourceOf(join(adminDir, "AdminBookingDetail.tsx"));

  it("the booking layer never degrades to seed data", () => {
    expect(layer).not.toMatch(/\bfetchRemote\b/);
    expect(layer).toMatch(/\bfetchStrict\b/);
  });

  it("no admin booking screen reads the store or draws PDFs locally", () => {
    for (const src of [list, detail]) {
      expect(src).not.toMatch(/\buseStore\b|updateDocStatus|setBookings/);
      expect(src).not.toMatch(/lib\/logistics\/pdf\//);
    }
  });

  it("filters on the server, not in the browser", () => {
    expect(list).toMatch(/useAdminBookings\(\{ q, status, mode \}\)/);
    expect(list).not.toMatch(/\.filter\(/);
  });

  it("never recomputes markup or totals", () => {
    expect(detail).not.toMatch(/markup_pct\)?\s*\/\s*100|\* *Number\(/);
  });

  it("no screen calls the operator-only advance-stage endpoint", () => {
    for (const src of [layer, list, detail])
      expect(src).not.toMatch(/advance-stage/);
  });

  it("the admin booking routes do not hydrate the store", () => {
    for (const r of [["bookings"], ["bookings", "[ref]"]]) {
      const page = sourceOf(
        join(process.cwd(), "app", "(dashboard)", "admin", ...r, "page.tsx")
      );
      expect(page, r.join("/")).not.toMatch(/useLogisticsHydrate/);
    }
  });
});

describe("admin audit trail and invoices read server state only", () => {
  const adminDir = join(COMPONENT_ROOT, "admin");
  const layer = sourceOf(join(LOGISTICS_LIB, "admin", "records.ts"));
  const audit = sourceOf(join(adminDir, "AdminAuditLogs.tsx"));
  const invoices = sourceOf(join(adminDir, "AdminInvoices.tsx"));

  it("the records layer never degrades to seed data and never writes", () => {
    expect(layer).not.toMatch(/\bfetchRemote\b|\bfetchMutation\b|useMutation/);
    expect(layer).toMatch(/\bfetchStrict\b/);
  });

  it("neither screen reads the store or filters in the browser", () => {
    for (const src of [audit, invoices]) {
      expect(src).not.toMatch(/\buseStore\b|LiveDataBanner/);
      expect(src).not.toMatch(/\.filter\(/);
    }
  });

  it("the audit and invoice routes do not hydrate the store", () => {
    for (const r of ["audit-logs", "invoices"]) {
      const page = sourceOf(
        join(process.cwd(), "app", "(dashboard)", "admin", r, "page.tsx")
      );
      expect(page, r).not.toMatch(/useLogisticsHydrate/);
    }
  });
});

describe("admin screens with no platform API stay honest (phase 5)", () => {
  const page = (r: string) =>
    sourceOf(join(process.cwd(), "app", "(dashboard)", "admin", r, "page.tsx"));

  it("users and support are 'coming soon', with no seeded people or fake invites", () => {
    for (const r of ["users", "support"]) {
      const src = page(r);
      expect(src, r).toMatch(/ComingSoon/);
      expect(src, r).not.toMatch(
        /useState|Date\.now\(\)|invit(e|ation) sent|@company\.com/i
      );
      expect(src, r).not.toMatch(/fetch|useMutation|services/);
    }
  });
});
