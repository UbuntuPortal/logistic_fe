# Ubuntu Logistics API Migration — Status and Remaining Work

Scope: `logistic_fe` (Next.js App Router frontend) against the Ubuntu Logistics
booking platform at `https://rootapi.ubuntuport.com/api`.

Authoritative contract reference:
`logistics-navigator/BOOKING_INTEGRATION_GUIDE.md` (1819 lines) plus the OpenAPI
schema the frontend's contracts mirror.

Authentication is **already complete** and is not part of this migration.

---

## How this status was verified

Baseline established by comparing `HEAD` against the working tree in a scratch
worktree, so "pre-existing" claims are checked rather than assumed:

```
git worktree add /tmp/fe-head HEAD
npx tsc --noEmit
npx vitest run
npx next lint
```

Baseline at `HEAD` (`de0af1c`, "Modularize booking into bco/ff dashboard"):

- `tsc`: **5 errors**, all in `app/(dashboard)/lsp/shipments/page.tsx` — missing
  SVG module declarations. Unrelated to the logistics API.
- Tests: no test runner configured at `HEAD`.

---

## Core invariants (do not regress)

1. **The server owns pricing.** Never compute or send money fields from the
   client. The client displays what the platform returns.
2. **The server owns visibility and status.** Do not filter by email, and never
   advance a stage locally.
3. **Never send `carrier` on rate submission.** The backend derives it from the
   authenticated token.

Platform quirks that the UI must respect:

- Checkout returns `invoice_ref`, `amount_due`, `invoice_status` — there is no
  due date on the checkout response.
- Carrier acceptance yields status `LOADED`, not `CONFIRMED`.
- `searchRates` supports `sort=price|transit|expiry` only. There is no rating
  sort.
- Copy endpoint trailing slashes exactly.
- Money crosses the wire as decimal strings; parse it to a number exactly once,
  in `adapters.ts`.

---

## Completed

### Authentication (out of scope, verified done)

- `auth.ts` — NextAuth credentials provider against
  `${NEXT_PUBLIC_AUTH_API_URL}/auth/login/`.
- `app/(auth)/login/page.tsx` — `signIn("credentials")`.
- `app/providers.tsx` — `SessionProvider`, `QueryClientProvider`,
  `NotificationWebSocketProvider`.
- `lib/api/client.ts` — Axios clients attach
  `Authorization: Bearer <accessToken>` from the session on both request and 401
  handling.

### API transport layer — `lib/logistics/api/client.ts`

- `fetchRemote` — GET that degrades to seed data with `sample: true` instead of
  throwing, so a page always renders and `SampleDataBanner` can explain why.
- `fetchMutation` — throws `LogisticsApiError` carrying per-field validation
  messages for the UI to surface.
- `fetchUpload` — multipart, deliberately leaves `Content-Type` unset.
- `logisticsApiBase` exported.

### Wire contracts — `lib/logistics/api/contracts.ts`

Mirrors the platform's `schema.yaml`. All shapes snake_case as serialized.
`BookingDto` / `RateDto` aliases are re-exported from `adapters.ts`.

### Adapters — `lib/logistics/adapters.ts`

Wire → store model conversion: `bookingFromDto`, `rateFromDto`,
`documentHubFromDto`, `paymentsFromInvoices`, `trackingFromDto`, plus `money`,
`num`, `isoDate`, `clampStage`. Money is parsed to a number exactly once here.

### Domain services — `lib/logistics/services.ts`

~30 wrappers covering rates (search/list/submit/approve/markup/publish/reject),
bookings (list/get/create/air-create/cancel/accept), invoices and checkout,
documents and PDF fetch, tracking, notifications, reference data, admin metrics,
enquiries. Read paths degrade; write paths throw.

### Read hydration wired into 19 pages

Via
`useLogisticsHydrate({ bookings | rates | payments | notifications | bookingRef | documentRef })`:

- BCO: `book`, `bookings`, `bookings/[id]`, `documents`, `payments`,
  `payments/[bookingId]`
- FF: same six pages
- Admin: `rates`, `markup`, `page` (overview), `bookings`, `bookings/[ref]`,
  `notifications`

One-off resource hooks: `useDocuments`, `useTracking`, `useInvoice`, consumed by
`components/logistics/tracking/Tracking.tsx` and
`components/logistics/payments/PaymentDetail.tsx`.

### Write paths wired in 8 components

- `rates/RateFinder.tsx` — rate search/submit
- `admin/AdminRates.tsx` — rate administration
- `admin/AdminMarkup.tsx` — `applyRateMarkup`
- `booking/ShippingFlow.tsx` — booking creation
- `bookings/BookingDetail.tsx` — `fetchDocumentPdf`
- `documents/DocumentsPage.tsx` — document operations
- `payments/PaymentsList.tsx`, `payments/PaymentDetail.tsx` — `payBooking`

### Test harness

`vitest.config.mts`, `vitest.setup.ts` (jsdom,
ResizeObserver/IntersectionObserver stubs, pointer-capture stubs for Radix), and
4 suites / **52 passing tests**: `adapters.test.ts`, `bco-request.test.ts`,
`format.test.ts`, `utils.test.ts`. `package.json` now has `test` and
`test:watch` scripts.

---

## Fixed in this pass

The in-flight test-harness work left the tree failing `tsc` with 8 errors. All
resolved; `tsc` is back to the `HEAD` baseline (5 unrelated SVG errors), 52
tests pass, `next lint` clean.

| File                         | Issue                                                                                                                                                                    | Fix                                                              |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| `lib/logistics/adapters.ts`  | **Real bug.** `markup_pct` read off the `RateDto \| PublishedRate` union, so customer-facing published rates crashed the type check and would have read `undefined`      | Read from the existing narrowed `full` alias                     |
| `lib/logistics/adapters.ts`  | `BookingDto` / `RateDto` aliases were local-only, so tests could not import them                                                                                         | Re-exported as a type export                                     |
| `__tests__/adapters.test.ts` | Imported `BookingDto`/`RateDto`/`DocType` from `contracts`, which exports neither                                                                                        | Import DTO aliases from `adapters`, `DocType` from `store`       |
| `__tests__/adapters.test.ts` | Fixtures did not match the contract: `containers` as string, `markup_applied` on bookings, `markup_pct` as number, `markup_amount: null`, missing `pol`/`pod`/`currency` | Fixtures corrected to the real contract                          |
| `__tests__/adapters.test.ts` | Untyped array literals widened `mode`/`status` to `string`                                                                                                               | Annotated `BookingDto[]` / `RateDto[]`                           |
| `tsconfig.json`              | `describe`/`it`/`expect` unresolved                                                                                                                                      | Added `"types": ["vitest/globals", "@testing-library/jest-dom"]` |
| `vitest.setup.ts`            | `!("X" in window)` narrowed `window` to `never`                                                                                                                          | Assign through a typed `globalThis` scope                        |
| `vitest.config.mts`          | `__dirname` deprecated under Vite's native config loader                                                                                                                 | `import.meta.dirname`                                            |
| `package.json`               | No test script                                                                                                                                                           | Added `test` / `test:watch`                                      |

`lib/logistics/format.ts` and `sync-repo.sh` changes from the in-flight work are
good: the latter fixes a stray shell prompt pasted into the file and makes push
failures non-fatal to the local commit.

---

## Remaining work

### P0 — Reference data (largest remaining item)

No page hydrates reference data; `getReferenceData` exists in `services.ts` but
**nothing calls it**. All dropdowns still read hardcoded local files.

Consumers to migrate:

| File                                            | Local source                           | Usage                                         |
| ----------------------------------------------- | -------------------------------------- | --------------------------------------------- |
| `components/logistics/rates/RateFinder.tsx`     | `data/ports.ts`, `data/carriers.ts`    | port pickers, region grouping, carrier filter |
| `components/logistics/admin/AdminRates.tsx`     | `data/ports.ts`, `data/commodities.ts` | port name lookups, port + container dropdowns |
| `components/logistics/booking/ShippingFlow.tsx` | `mock-data.ts`, `data/ports.ts`        | carriers, region-grouped ports                |
| `components/logistics/booking/AirlineFlow.tsx`  | `mock-data.ts`                         | airports, airlines                            |
| `components/logistics/schedules/Schedules.tsx`  | `mock-data.ts`                         | ports, carriers                               |
| `lib/logistics/store.tsx`                       | `data/carriers.ts`                     | `carriers` state, `addCarrier`                |

**Decided approach: API for identity, local supplements for presentation.**
`GET /logistics/reference-data` returns ports, airports, carriers,
`container_types`, `incoterms`, and commodities. It does **not** return:

- port flag emojis
- container tare / max payload weights

So a straight swap silently breaks the flag rendering in the port pickers and
`lib/logistics/pdf/vgm.ts`, which derives VGM weights from `containerByCode`.
Plan: introduce a normalized store-facing reference model that merges the API
payload with a small local map of country → flag and the container physical
constants, expose it through the store plus a `reference` option on
`useLogisticsHydrate`, then move the six consumers over.

### P1 — Fake per-carrier pricing in `ShippingFlow.tsx`

`ShippingFlow.tsx:415-424` filters mock carriers by lane and pairs each with a
locally invented `price`/`transit`, then renders "Other carriers (no rate on
this lane)". This contradicts invariant 1 — the client is presenting prices the
platform never issued. Should render only the published rates the search
endpoint returned.

### P2 — Remove the unsupported rating sort

`RateFinder.tsx` offers `Sort: Rating ↓` and derives `score` by looking up the
carrier in the local 211-record file (`RateFinder.tsx:104`). The platform's
`searchRates` supports `price | transit | expiry` only, so rating can never work
against live data. Removing the option also removes the `score` lookup.

### P3 — `AdminOverview.tsx` active-carrier count

`AdminOverview.tsx:32` filters the store's `carriers`, which are 211 locally
invented records, to show an "active carriers" metric. Should come from the
platform.

### P4 — Local data files and their fabricated content

`data/carriers.ts` generates 211 `CarrierRecord`s including **fabricated legal
names, partner email addresses (`a.cohen@zim.com`, `ops@msc.com`, …), and base
prices**, padded programmatically to hit 211. `Schedules.tsx:174` markets
"across 211 carriers" to match. None of this is platform data. These files
should be reduced to the presentation supplements agreed in P0 rather than
retained as carrier records.

### P5 — Price formatting regression

`lib/logistics/format.ts` was changed to `useGrouping: false`, so `usd()` now
renders `$1234568` instead of `$1,234,568` across the whole app.
`__tests__/format.test.ts` asserts the ungrouped form
(`expect(usd(1234567.89)).toBe("$1234568")`), so the test was written to match
the change rather than the intended display. Recommend restoring grouping and
correcting the assertion.

### P6 — Pre-existing SVG type errors (unrelated to logistics API)

`app/(dashboard)/lsp/shipments/page.tsx` imports six SVG assets with no module
declaration. Present at `HEAD`. Needs either a `*.svg` declaration or the
`next/image`-compatible typing.

### P7 — Store seed data

`store.tsx` still seeds `seedVessels`, `seedSchedules`, and `seedRates`, which
`useLogisticsHydrate` then overwrites. Harmless but misleading; the booking
platform has no vessel or schedule endpoints, so decide whether the schedules
surface is in scope at all before removing the seed.

---

## Blockers and unknowns

- **The platform contract cannot be verified locally.** No logistics backend
  source is present in this workspace, and no live credentials are available, so
  `reference-data`'s exact field set — particularly whether `ports[].region` and
  `country` are populated — is unconfirmed. P0 should be validated against a
  real response before the six consumers are switched over.
- **Carrier/LSP surfaces are not wired.** `useLogisticsBasePath` covers `bco`,
  `ff`, and `admin` only. If carrier-side rate submission is in scope, it needs
  its own work; the existing `lsp/shipments` page is not API-backed.
- **Stage model mismatch.** `store.tsx` models 7 stages (`STAGE_LABELS`) and
  `clampStage` caps at 6, while the guide describes a longer platform stage
  list. Booking stages rendered by the ported UI may under-report progress.
  Needs confirming against a live booking before the StageBar is trusted.
