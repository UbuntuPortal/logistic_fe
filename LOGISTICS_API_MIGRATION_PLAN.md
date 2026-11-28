# Ubuntu Logistics API Migration — Status

**All eight items (P0–P7) are resolved.** P0–P4 and P7 are complete. P5 was a
real regression, but in a duplicate formatter rather than in `usd()`; P6 was a
generated-file artifact, though chasing it turned up a type check and lint that
CI never ran, and a test suite whose failures could not fail it (P6b, since
fixed). P0's first cut and the test harness were committed earlier (`433f15a`,
`0023cfd`) — this pass corrects and completes them, and its own deltas are
listed per item.

Two things are deliberately left as open product questions rather than migration
work: the schedules fixture and the offline demo mode. They are listed at the
end.

Scope: `logistic_fe` (Next.js App Router frontend) against the Ubuntu Logistics
booking platform at `https://rootapi.ubuntuport.com/api`.

Authoritative contract reference:
`logistics-navigator/BOOKING_INTEGRATION_GUIDE.md` (1819 lines) plus the OpenAPI
schema the frontend's contracts mirror.

Authentication is **already complete** and is not part of this migration.

---

## How this status was verified

**Baseline is `HEAD` = `0e870c4` ("ci: install image deps with pnpm").** An
earlier draft of this document cited `de0af1c`, which is real but 9 commits
behind, and it credited work to this pass that was already committed. Corrected
below.

Two commits before this pass had already landed parts of what follows, so they
are _not_ this pass's work and are attributed to them:

- `0023cfd` "test: add vitest suite for logistics adapters and formatters" —
  Vitest, jsdom setup, the `adapters` / `bco-request` / `format` / `utils`
  suites (52 tests), and the `BookingDto` / `RateDto` type exports.
- `433f15a` — the first cut of `lib/logistics/reference.ts` (362 lines) and the
  store wiring for it.

Baseline at `0e870c4` (this pass's parent), measured in a scratch worktree:

- `tsc`: **11 errors** — 5 missing-`*.svg` declarations in
  `app/(dashboard)/lsp/shipments/page.tsx` (P6), 2 in `AdminOverview.tsx` from
  `433f15a` replacing `Carrier` with `ReferenceCarrier`, and 4 in `Tracking.tsx`
  from the `TrackingView` re-export. None are caused by this pass; all 11 are
  gone by the final commit.
- `next build`: passes, because it generates `next-env.d.ts` first.

Baseline at `de0af1c`, 9 commits earlier, before either commit above:

- `tsc`: the same 5 SVG errors and no others.
- Tests: no test runner configured.

Current state, on top of `0e870c4`:

```
npx tsc --noEmit     # clean, 0 errors (down from 11)
npx vitest run       # 93 tests, 6 files (up from 52)
npx next lint        # clean
npx next build       # compiles, 88/88 pages
```

Landed as commits, plus a review pass that corrected two of them:

| Commit    | Item                                                                               |
| --------- | ---------------------------------------------------------------------------------- |
| `9d319cb` | P0 — correct and complete reference data                                           |
| `ff13eb2` | P1 — stop presenting prices the platform never issued                              |
| `ae0e9a7` | P4 — delete the fabricated local data files                                        |
| `c0b0bdd` | P3 — admin carrier count from the platform (also clears the `TrackingView` errors) |
| `7397922` | P7 — dead seed state                                                               |
| `ad8f1c8` | P6b — lint and tests as real gates (its typecheck step is wrong, see P6b)          |
| review    | The booking wizard's seed-rate exposure, the guard test, and the schedules fixture |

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
`useLogisticsHydrate({ bookings | rates | payments | notifications | bookingRef | documentRef })`,
plus a `reference` option hydrated once per dashboard session at the layout
level (see P0):

- BCO: `book`, `bookings`, `bookings/[id]`, `documents`, `payments`,
  `payments/[bookingId]`
- FF: same six pages
- Admin: `rates`, `markup`, `page` (overview), `bookings`, `bookings/[ref]`,
  `notifications`

One-off resource hooks: `useDocuments`, `useTracking`, `useCheckout`, consumed
by `components/logistics/tracking/Tracking.tsx` and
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
resolved; `tsc` is back to the `HEAD` baseline (5 unrelated SVG errors), 85
tests pass, `next lint` clean, and `next build` compiles.
`__tests__/no-invented-pricing.test.ts` adds source-level guards for
invariant 1.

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

### P0 — Reference data — **DONE** (first cut in `433f15a`; completed here)

`getReferenceData` is now called. Reference data is hydrated once per dashboard
session by `components/logistics/LogisticsReferenceHydrator.tsx`, mounted in the
`bco`, `ff` and `admin` layouts, so all six consumers share one fetch.

`lib/logistics/reference.ts` holds the normalized store-facing model. It merges
the platform's `{ code, name }` payload with the agreed local supplements and
exposes `referenceFromDto` plus lookup helpers. All six consumers were migrated:

| File                                            | Now reads                                             |
| ----------------------------------------------- | ----------------------------------------------------- |
| `components/logistics/rates/RateFinder.tsx`     | `reference` ports + carriers                          |
| `components/logistics/admin/AdminRates.tsx`     | `reference` ports + container types                   |
| `components/logistics/booking/ShippingFlow.tsx` | `reference` ports, containers, incoterms, commodities |
| `components/logistics/booking/AirlineFlow.tsx`  | `reference` airports                                  |
| `components/logistics/schedules/Schedules.tsx`  | `reference` ports + carriers                          |
| `lib/logistics/store.tsx`                       | `reference` + `setReference`                          |

`lib/logistics/pdf/vgm.ts` now sources container weights from the module's
`containerByCode`, with `findContainerType` preferring the hydrated entry.

**Two corrections to the first cut, both real bugs:**

- `flagFromCode` derived a flag from the first two characters of _any_ code.
  That is only valid for a UN/LOCODE. Applied to an IATA code it rendered Lagos
  `LOS` as the Laos flag, and to a carrier BIC `MSCU` as Malaysia. Split into
  `flagFromLocode` (ports, and only for a recognised country prefix),
  `flagForCountry` (airports, from the platform's `country` field) and
  `carrierFlag` (a 21-code local overlay).
- An unrecognised country prefix fell back to the `"Europe"` region, which
  misfiled Mauritius, Seychelles, Zimbabwe, Congo and others. There is now an
  `"Other"` bucket and the map covers the port countries it had missed.

**Decided approach: API for identity, local supplements for presentation.**
`GET /logistics/reference-data` returns ports, airports, carriers,
`container_types`, `incoterms`, and commodities. It does **not** return:

- flags
- container tare / max payload weights
- a port region taxonomy

So a straight swap would have silently broken flag rendering and VGM weights.

**Flag derivation is per-entity, and this is a correction worth keeping.** Only
a UN/LOCODE port code encodes its country, so `flagFromLocode` derives port
flags from the code — but only when the prefix is a country the app recognises.
IATA and carrier BIC/SCAC codes carry no country, so deriving from them yields
confident nonsense (`LOS` is Lagos while `LO` is Laos; `MSCU` begins `MS`).
Airport flags therefore come from the platform's `country` field via
`flagForCountry`, and carrier flags from a local `carrierFlag` overlay. Tests
guard each path.

Residual, carried into P4/P7: the local `data/*.ts` and `mock-data.ts` files are
still on disk and still feed `ShippingFlow`'s fake carrier pricing (P1).

### P1 — Fake per-carrier pricing — **DONE**

`ShippingFlow` no longer reads the local carrier list. Step 2 renders the
published `laneRates` and nothing else, so every price, transit time and
validity date on screen is a figure the platform issued. A carrier with no
published rate is simply not offered, and the "Other carriers (no rate on this
lane)" section — whose only purpose was to attach an invented price — is gone.
The card no longer shows the fabricated `score` stars, `api` badge or CRM
`status`; the region filter is gone because a rate carries no region. Selection
state is now a local `QuotedCarrier` type built from a rate, so the wizard
cannot hold a price the platform did not issue. `toBooking` no longer falls back
to a `4000` placeholder or a `"MSCU"` carrier for the PDF generators.

`AirlineFlow` was the same violation in the air path, and worse: it fabricated a
`rate * weight` total, a transit time, a `Balance $48,209` wallet, a "Confirm &
Pay" button that called no API, and an AWB number (`071-24580193`) on a "Booking
Confirmed" screen. The platform does have a server-priced air endpoint —
`createAirBooking` posts to `/logistics/bookings/air` and is priced on the
greater of actual and volumetric weight — but nothing called it and no
`mode: "Air"` rates are seeded, so how air rates are keyed could not be
verified.

**Decided: air becomes an enquiry flow, not a booking flow.** `AirlineFlow` lost
its price, transit, total, payment and confirmation steps and now collects the
cargo, then submits through the real `submitEnquiry` endpoint
(`POST /logistics/enquiries`). The review screen says plainly that no price is
shown because air freight is quoted per shipment. The success screen reports an
enquiry, not a booking, and issues no tracking number. Airport pickers still
come from the hydrated reference data.

`__tests__/no-invented-pricing.test.ts` guards the invariant at the source
level: no component may import the local carrier or airline lists, and none may
multiply a per-unit price by a weight.

### P2 — Remove the unsupported rating sort — **DONE**

`RateFinder.tsx` offered `Sort: Rating ↓` and derived `score` by looking up the
carrier in the local 211-record file. The platform's `searchRates` supports
`price | transit | expiry` only, so rating could never work against live data.
The option, the `score` lookup and the star display are gone; the carrier filter
now lists the platform's carriers from hydrated reference data.

### P3 — `AdminOverview.tsx` active-carrier count — **DONE**

`useAdminMetrics` in `useLogisticsHydrate.ts` reads `active_carriers` from
`GET /logistics/admin/metrics`, and `AdminOverview.tsx` renders that, falling
back to the length of the hydrated reference carrier list only if the platform
metric is absent. The count no longer comes from locally invented records.

### P4 — Local data files and their fabricated content — **DONE**

`data/carriers.ts` generated 211 `CarrierRecord`s including **fabricated legal
names, partner email addresses (`a.cohen@zim.com`, `ops@msc.com`, …), and base
prices**, padded programmatically to hit 211, and `Schedules.tsx` marketed
"across 211 carriers" to match.

Once P0 and P1 landed, nothing imported these files. **Deleted:**

- `lib/logistics/data/carriers.ts` — 211 fabricated records
- `lib/logistics/data/ports.ts` — superseded by the hydrated port list
- `lib/logistics/data/commodities.ts` — superseded by the hydrated list
- `lib/logistics/mock-data.ts` — fabricated carriers, airlines, ports, container
  types, commodities, incoterms and per-kg air rates

The only export of `mock-data.ts` still in use was `fmt`, a money formatter
duplicating `usd()` in `format.ts` and disagreeing with it on decimals. The two
components using it now call `usd`, so the sea rate surfaces and `RateFinder`
format identically, and the file is gone.

The presentation supplements those files used to carry — flag emojis, the port
region taxonomy, container tare and payload — now live in
`lib/logistics/reference.ts`, which is where they belong, next to the API merge
that consumes them. `__tests__/no-invented-pricing.test.ts` asserts the four
modules stay deleted.

### P5 — Price formatting regression — **NOT IN `usd()`; found in a duplicate**

`lib/logistics/format.ts` is not the cause. `usd()` has always grouped, and
`__tests__/format.test.ts` asserts the grouped form, so the report that it was
switched to `useGrouping: false` is not reproducible against the current code.

The regression is real but lives in the formatter that was about to be deleted:
`fmt` in `lib/logistics/mock-data.ts`, which the booking flows used for prices.
It grouped, but had no `maximumFractionDigits: 0`, so the two disagreed on
decimals for non-integral amounts and only ever looked like a formatting
problem. Both remaining call sites now call `usd`, so every rate surface formats
identically and there is one money formatter in the app.

### P6 — Pre-existing SVG type errors (unrelated to logistics API) — **NOT A CODE DEFECT**

`app/(dashboard)/lsp/shipments/page.tsx` imports five SVG assets, and `tsc`
reports `TS2307` for all five. The cause is `next-env.d.ts`: that file is
generated and gitignored, and
`/// <reference types="next/image-types/global" />` in it is what supplies the
`*.svg` module declarations. Any checkout where it has not been generated yet —
a fresh clone, a scratch worktree, or a machine where `tsc` runs before any
`next build` — shows the five errors; running `next build` generates the file
and they disappear.

No hand-written `*.svg` declaration was added. It would silence the symptom and
mask the cause, and Next.js rewrites the file anyway.

### P6b — Lint and tests could not fail CI — **DONE**

`.github/workflows/logistics-fe-build-push-image.yaml` ran neither `next lint`
nor anything that gated on the test suite passing:

```yaml
- name: Unit Tests
  run: pnpm test
  continue-on-error: true
- name: Code Coverage
  run: pnpm test:coverage
  continue-on-error: true
```

So a red suite could not fail anything, and lint was never run at all.

- `continue-on-error: true` removed from both test steps.
- A `Lint` step running `pnpm lint` added ahead of them.

**A correction to the earlier version of this section.** It claimed the pipeline
was green while `HEAD` sat on 11 type errors, and added a
`RUN npm run typecheck` step to the Dockerfile on the theory that no type error
was reachable from CI. Both were wrong. `next build` already type-checks —
`next/dist/build/type-check.js` gates on `config.typescript.ignoreBuildErrors`,
which `next.config.mjs` does not set — and it regenerates `next-env.d.ts` first,
so the five SVG errors never appear in the build either. Verified both ways:
building `0e870c4` fails with
`Type error: Property 'stage' does not exist on type 'ReferenceCarrier'`, and a
deliberate type error still fails `next build` with the extra step removed.

So CI was not green, it was failing to build, and the typecheck step was a
second full `tsc` pass over a tree already type-checked. It has been removed
rather than kept as defence in depth, because the honest version of this finding
is that the gate already existed and the build was simply red.

What remains true from the original P6 investigation, and is the reason a
standalone typecheck step is the wrong shape: `next-env.d.ts` is generated and
gitignored, so `tsc` run before any build reports five phantom `TS2307` errors
for the `*.svg` imports in `app/(dashboard)/lsp/shipments/page.tsx`. That is a
developer-experience problem, not a pipeline one, and it is why P6 is not a code
defect.

The `Tracking.tsx` errors went with the reference-data work rather than being
fixed deliberately: `useLogisticsHydrate` was asked for a `TrackingView` type it
only re-exported further down the file.

### P7 — Store seed data — **DONE, with one deliberate exception**

Investigated rather than assumed. The seeds are not accidental: the store has a
`sample` flag per domain, documented as "True while the matching domain is
showing seed data because the platform was unreachable", and `LiveDataBanner`
renders "Showing sample rates — the booking platform did not respond, so seed
data is on screen instead" whenever it is set. `RateFinder`, `AdminRates`,
`AdminMarkup`, `AdminOverview`, `AdminNotifications`, `AdminBookings` and
`PaymentsList` all render it. So the fallback is a labelled demo mode, not a
misleading default.

**Deleted as genuinely dead:**

- `seedVessels`, `seedSchedules` — no consumer. `Schedules.tsx` holds its own
  local `sailings` fixture and carries its own permanent notice.
- The `Vessel` and `Schedule` types, referenced nowhere.
- `vessels` / `setVessels` / `schedules` / `setSchedules` context state.
- `sample.schedules` — no reader, since `LiveDataBanner` is never called with
  `domain="schedules"`.

> **Correction (carrier/admin integration pass).** The claim above that "the
> platform has no schedules endpoint at all" was wrong. An unauthenticated probe
> on 2026-10-15 returns `403` (route exists) for `GET /logistics/schedules/`.
> Schedules are now hydrated from the platform and rendered on the carrier and
> admin sides, and `sample.schedules` and the `Schedule` type were reinstated.
> Vessels remain derived from schedule rows — the platform has no `/vessels/`
> route (`404`). Still outstanding: the shared customer `Schedules.tsx`
> continues to use its local `sailings` fixture and its "no sailings endpoint"
> notice, both now stale and wireable in a follow-up.

**Kept: `seedRates`, on purpose.** These back the offline demo, and they are the
one place fabricated _platform-shaped_ records remain, including an invented AI
"lane median". The risk is real, so it is now constrained rather than removed:
`seedRates` carries a comment stating the figures are invented and that
`sample.rates` must stay true while they are on screen, and `sample`'s doc
comment now says every price-rendering surface has to gate on it.

**Open product question, deliberately not decided here:** whether the shared
customer `Schedules.tsx` surface should be switched to the (now confirmed)
`GET /logistics/schedules/` endpoint, or removed. The underlying premise of the
question — "the platform exposes no sailings endpoint" — is no longer true; what
remains is the wiring work, tracked as a follow-up rather than a migration step.

---

## Blockers and unknowns

- **The platform contract cannot be verified locally.** No logistics backend
  source is present in this workspace, and no live credentials are available, so
  `reference-data`'s exact field set — particularly whether `ports[].region` and
  `country` are populated — is unconfirmed. P0 should be validated against a
  real response before the six consumers are switched over.
- **Carrier/LSP surfaces are not wired.** `useLogisticsBasePath` covers `bco`,
  `ff`, `admin`, and now `carrier` (added in the carrier/admin integration
  pass). The carrier surfaces — dashboard, rates, bookings, schedules, vessels,
  integration — are API-backed; the `Integration` page is an honest "coming
  soon" stub and carrier key minting is not live. The `lsp/shipments` page is
  still not API-backed.
- **Stage model mismatch.** `store.tsx` models 7 stages (`STAGE_LABELS`) and
  `clampStage` caps at 6, while the guide describes a longer platform stage
  list. Booking stages rendered by the ported UI may under-report progress.
  Needs confirming against a live booking before the StageBar is trusted.
