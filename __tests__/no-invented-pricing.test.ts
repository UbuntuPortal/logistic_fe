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

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap(entry => {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) return walk(full);
    return full.endsWith(".tsx") ? [full] : [];
  });

const components = walk(COMPONENT_ROOT);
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
    // A `carriers` state or prop name is fine; importing a fabricated *list* is
    // the tell. The guard is broader than the deleted file names so that
    // re-adding one under a new name still trips it.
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
