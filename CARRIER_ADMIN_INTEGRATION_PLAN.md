# Carrier & Admin Module Integration Plan

Working plan for modularising the **carrier** and **admin** facing pages in
`logistic_fe` and wiring them to the Ubuntu Logistics booking platform, copying
the booking module pattern already used by `bco` and `ff`.

Reference for the pattern: commit `40ee3af` — _"Modularize logistics booking
into BCO/FF dashboards"_. Authoritative endpoint contract:
`logistics-navigator/BOOKING_INTEGRATION_GUIDE.md`. Baseline for this work:
`hezekiahs` @ `f9526d1`.

---

## 1. Objective

Add carrier and admin surfaces that:

1. Use the **same modular pattern** as the booking module — shared components
   and shared domain/transport, mounted by thin role route wrappers.
2. Are backed by **real platform endpoints**, not local fixtures.
3. Respect the three core invariants from `LOGISTICS_API_MIGRATION_PLAN.md`:
   - the server owns pricing (never compute or send money from the client);
   - the server owns visibility and status (never filter by email, never advance
     a stage locally);
   - never send `carrier` on rate submission (the token supplies it).

## 2. The pattern we are copying (ff/bco)

| Layer                            | Where                                                                                                                                                              | Role                                                                                                          |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| Shared presentational components | `components/logistics/<domain>/*`                                                                                                                                  | Role-agnostic UI (booking, bookings, payments, documents, rates, admin, tracking, schedules, support, common) |
| Shared domain + transport        | `lib/logistics/*` (`api/client`, `api/contracts`, `services`, `adapters`, `store`, `reference`, `useLogisticsHydrate`, `useLogisticsBasePath`, `useLogisticsUser`) | One API surface, one store, one hydration mechanism                                                           |
| Thin role wrappers               | `app/(dashboard)/<role>/<page>/page.tsx`                                                                                                                           | `"use client"`; call `useLogisticsHydrate({...})` then render the shared component                            |
| Role shell                       | `app/(dashboard)/<role>/layout.tsx`                                                                                                                                | `UserProfileProvider` → `DataStoreProvider` → sidebar/header + `LogisticsReferenceHydrator`                   |
| Role gating                      | `middleware.ts`                                                                                                                                                    | Path → allowed backend role                                                                                   |
| Section scope                    | `useLogisticsBasePath`                                                                                                                                             | Returns the current section so shared components build correct links                                          |

Example wrapper that the plan reproduces for every new page:

```tsx
"use client";
import { useLogisticsHydrate } from "@/lib/logistics/useLogisticsHydrate";
import BookingsList from "@/components/logistics/bookings/BookingsList";

export default function Page() {
  useLogisticsHydrate({ bookings: true });
  return <BookingsList />;
}
```

## 3. Decisions locked (from review)

| #   | Decision                                                                                                                                 |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Carrier lives at **`/carrier`** (new route group + middleware role + base path).                                                         |
| 2   | Carrier pages: **dashboard, rates (list + submit), bookings (accept/reject), schedules, vessels, integration (stub)** — all.             |
| 3   | Admin pages: **carriers, users, schedules, support, markup policies, audit logs, sync-from-hub, bulk suggested markup** — all available. |
| 4   | Admin booking handling is **"ensure admin can manage bookings"** — full visibility + actions, not a reuse of the shared customer list.   |
| 5   | Integration is **full read + write**.                                                                                                    |
| 6   | Carrier margin secrecy via a **carrier-stripping adapter**.                                                                              |
| 7   | Carrier sign-up/login is **out of scope** (assume carrier users already exist and can authenticate).                                     |

### Security & performance stance (why this shape)

- **Security** — server-side enforcement first (middleware role gates; server
  scopes `GET /logistics/bookings/` and `GET /logistics/rates/` to the caller).
  The carrier-stripping adapter is a _defence in depth_ so `sell_rate` /
  `markup_pct` never reach carrier memory or DOM even if a token mis-scopes.
  Every mutation goes through the platform; no local-only state that pretends a
  write happened.
- **Performance** — one shared store and one reference hydration per dashboard;
  pages opt into only the domains they render (`useLogisticsHydrate` is keyed on
  the option set, so it does not refetch on navigation). Shared components mean
  one implementation per domain, not one per role.

---

## 4. Audit — what exists vs what is missing

### Already present

- `lib/logistics/services.ts`: rates search/list/submit/approve/markup/publish/
  reject; bookings list/get/create/air-create/cancel/accept/reject; checkout,
  invoices, pay; documents get/issue/pdf; tracking; notifications; reference;
  admin metrics; enquiries.
- `components/logistics/admin/*`: `AdminOverview`, `AdminRates`, `AdminMarkup`,
  `AdminBookings`, `AdminNotifications`.
- `app/(dashboard)/admin/*`: `page`, `rates`, `markup`, `bookings`,
  `bookings/[ref]`, `notifications`.
- `useLogisticsUser` already maps `carrier → carrier`.

### Missing / broken

| Gap                                                                       | Detail                                                                                                                                                                                                                                                  |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No `carrier` route group, layout, sidebar, or middleware role             | Everything carrier is new.                                                                                                                                                                                                                              |
| `useLogisticsBasePath` returns only `/bco｜/ff｜/admin`                   | Must include `/carrier`; the notification-href regex in `useLogisticsHref` must too.                                                                                                                                                                    |
| Admin/carrier rates hydrate through `searchRates` (published, gross only) | `AdminRates` needs `listRates` (net rate + `status` + pending review queue). Currently the review queue can never populate.                                                                                                                             |
| No carrier-safe rate shaping                                              | `rateFromDto` carries `sellRate` and `markupPct`; carrier must not see them.                                                                                                                                                                            |
| Missing services                                                          | `rates/counts`, `apply-suggested-markup`, `unpublish`, `sync-from-hub`, `markup-policies` CRUD, `carriers` list, `carriers/{id}/advance-stage`, `schedules`, `audit-logs`, `submission-route`, `carrier-submission`, `documents/{type}/release`, `mbl`. |
| Admin menu lacks carriers / users / schedules / support                   | Present in legacy navigator, absent here.                                                                                                                                                                                                               |

---

## 5. Phase 0 — Foundations

### 5.1 Wire contracts — `lib/logistics/api/contracts.ts`

Add DTOs mirroring the platform. **Mark unverified shapes** — there is no local
`schema.yaml` and no backend source, so shapes come from the guide and must be
confirmed against a live response before UI depends on them.

- `RateCounts` — review-queue tab counts (`GET /logistics/rates/counts/`).
- `Schedule` —
  `id, carrier, carrier_name, vessel, vessel_name, route, pol, pol_code, pod, pod_code, departure_date, arrival_date, transit_days, status, published`
  (guide step 25).
- `Carrier` — the operator/onboarding record (`GET /logistics/carriers/`),
  including onboarding `stage`.
- `MarkupPolicy` — scope fields (carrier, pol, pod, commodity, pct).
- `AuditLog` — actor, action, before/after, timestamp.
- `SubmissionRoute` — `api | inttra | manual`.

### 5.2 Services — `lib/logistics/services.ts`

Add wrappers, read → `fetchRemote` (degrades), write → `fetchMutation` (throws).
Copy trailing slashes exactly.

| Service                                                                                   | Endpoint                                                   |
| ----------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `getRateCounts`                                                                           | `GET /logistics/rates/counts/`                             |
| `applySuggestedMarkup`                                                                    | `POST /logistics/rates/apply-suggested-markup/`            |
| `unpublishRate`                                                                           | `POST /logistics/rates/{id}/unpublish/`                    |
| `syncRatesFromHub`                                                                        | `POST /logistics/rates/sync-from-hub/`                     |
| `listMarkupPolicies` / `createMarkupPolicy` / `updateMarkupPolicy` / `deleteMarkupPolicy` | `CRUD /logistics/markup-policies/`                         |
| `listCarriers`                                                                            | `GET /logistics/carriers/`                                 |
| `advanceCarrierStage`                                                                     | `POST /logistics/carriers/{id}/advance-stage/`             |
| `listSchedules`                                                                           | `GET /logistics/schedules/`                                |
| `listAuditLogs`                                                                           | `GET /logistics/audit-logs/`                               |
| `getSubmissionRoute`                                                                      | `GET /logistics/bookings/{ref}/submission-route`           |
| `recordCarrierSubmission`                                                                 | `POST /logistics/bookings/{ref}/carrier-submission/`       |
| `releaseDocument`                                                                         | `POST /logistics/bookings/{ref}/documents/{type}/release/` |
| `supplyMbl`                                                                               | `POST /logistics/bookings/{ref}/mbl/`                      |
| `carrierIntegration`                                                                      | `POST /logistics/carriers/integration` (stub — see §9)     |

`listRates` already exists and is the correct admin/carrier list call (add a
`mode` param if needed).

### 5.3 Adapters — `lib/logistics/adapters.ts`

- `rateFromDto` already supports `{ adminView }`. Add a **carrier view**:
  `carrierRateFromDto` / `ratesForCarrier()` that drops `sellRate` and
  `markupPct` (set to `0`/`undefined`) before the object can reach the store.
  Add a unit test asserting the margin fields never survive.
- Add `scheduleFromDto`, `carrierFromDto`, `markupPolicyFromDto`,
  `auditLogFromDto`, `rateCountsFromDto`.

> Security note: this is the one place carrier markup can leak. Keep it here,
> next to the other wire→model conversions, and test it.

### 5.4 Hydration — `lib/logistics/useLogisticsHydrate.ts`

Extend `HydrateOptions` and add the corresponding store setters:

- `rates: true` → keep as customer `searchRates` (unchanged).
- `adminRates: true` → `listRates([])` →
  `ratesFromDtos(data, { adminView: true })`.
- `carrierRates: true` → `listRates([])` → **carrier-sanitised** rates.
- `schedules: true` → `listSchedules([])`.
- `adminCarriers: true` → `listCarriers([])`.
- `auditLogs: true`, `markupPolicies: true` as needed.

Add matching `useLogisticsResource` one-offs where a page needs counts /
submission-route / audit logs without a store slice.

### 5.5 Store — `lib/logistics/store.tsx`

- Add slices: `adminRates` (or a view flag on the existing `rates`),
  `schedules`, `adminCarriers`, `markupPolicies`, `auditLogs`.
- Keep the per-domain `sample` flags so `LiveDataBanner` keeps working; carrier
  and admin price surfaces must gate on `sample`.
- Do **not** model carrier margin in the carrier slice at all.

### 5.6 Routing, auth, base path

- `middleware.ts`: add `{ path: "/carrier", roles: ["carrier"] }` to
  `protectedRoutes` and `/carrier/:path*` to `config.matcher`. `normalizeRole`
  already passes `carrier` through.
- `lib/logistics/useLogisticsBasePath.ts`: extend `LogisticsSection` with
  `"/carrier"`; add the branch; update the `useLogisticsHref` regex to
  `^\/(bco|ff|carrier|admin)(\/|$)`.
- Confirm the post-login redirect routes a `carrier` role to `/carrier` (check
  the login page / any role→dashboard map; if it does not exist, add it).

### 5.7 Shell

- New `app/(dashboard)/carrier/layout.tsx` mirroring `bco/layout.tsx`:
  `UserProfileProvider` → `DataStoreProvider` → `LayoutContent` (`Sidebar` with
  carrier `menuItems`, `Header role="carrier"`, `LogisticsReferenceHydrator`,
  children).
- Extend `app/(dashboard)/admin/layout.tsx` menu with Carriers, Users,
  Schedules, Support (+ the pricing/policy entries).

---

## 6. Phase 1 — Carrier module (`/carrier`)

Mirror the legacy `logistics-navigator/src/routes/carrier-portal.*` UI, ported
to shared components under `components/logistics/carrier/*` and wired to
endpoints. **No price is ever computed client-side, and no margin field is
rendered.**

| Page        | Route                  | Shared component             | Hydrate                                 | Endpoints / actions                                                                                                               |
| ----------- | ---------------------- | ---------------------------- | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Dashboard   | `/carrier`             | `carrier/CarrierOverview`    | `carrierRates`, `bookings`, `schedules` | reads store (own rates/bookings/schedules) — counts derived from API data only                                                    |
| Rates       | `/carrier/rates`       | `carrier/CarrierRates`       | `carrierRates`                          | `GET /logistics/rates/` (own, `effective_status`, `is_bookable`); submit via `POST /logistics/rates/` with **no `carrier` field** |
| Bookings    | `/carrier/bookings`    | `carrier/CarrierBookings`    | `bookings`                              | `GET /logistics/bookings/` (server-scoped); `POST …/accept/` (optional tracking number), `POST …/reject/` (reason)                |
| Schedules   | `/carrier/schedules`   | `carrier/CarrierSchedules`   | `schedules`                             | `GET /logistics/schedules/` (published rows, `vessel_name`)                                                                       |
| Vessels     | `/carrier/vessels`     | `carrier/CarrierVessels`     | `schedules`                             | derived from schedules' `vessel_name`; labelled "schedules data"                                                                  |
| Integration | `/carrier/integration` | `carrier/CarrierIntegration` | —                                       | "coming soon" (stub)                                                                                                              |

Carrier UI rules (from guide step 22/23/24/25):

- Render `effective_status`, not `status`; render `is_bookable`, not a local
  guess. Strip `sell_rate` and `markup_pct` before render (adapter).
- Rate submit: Door 1 only. Never send `carrier`. Do not fake a "synced" tab
  (`source` is not exposed).
- Accept moves the booking to `LOADED`; rejecting cancels with the recorded
  reason. **Remove any browser-side stage control** — the server runs the
  lifecycle. The carrier booking list is the same `GET /logistics/bookings/` the
  customer uses; the server scopes it.
- Schedules submit has no carrier-facing backend → do not ship the button.

---

## 7. Phase 2 — Admin expansion

Add to `app/(dashboard)/admin/*` + `components/logistics/admin/*`.

| Page                  | Route                    | Component                   | Endpoints / actions                                                                                                                                        |
| --------------------- | ------------------------ | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Carriers              | `/admin/carriers`        | `admin/AdminCarriers`       | `GET /logistics/carriers/`; `POST …/{id}/advance-stage/` (forward-only). No create-CRM form (no endpoint).                                                 |
| Schedules             | `/admin/schedules`       | `admin/AdminSchedules`      | `GET /logistics/schedules/` — **read-only**: the platform exposes a schedule detail route but no admin publish/approve/submit action (`…/publish/` → 404). |
| Markup policies       | `/admin/markup-policies` | `admin/AdminMarkupPolicies` | CRUD `/logistics/markup-policies/`. **Leave commodity blank** (inert, per §1.3).                                                                           |
| Audit logs            | `/admin/audit-logs`      | `admin/AdminAuditLogs`      | `GET /logistics/audit-logs/`                                                                                                                               |
| Sync from hub         | on `/admin/rates`        | action in `AdminRates`      | `POST /logistics/rates/sync-from-hub/` — label as stub until Hub credentials exist                                                                         |
| Bulk suggested markup | on `/admin/markup`       | action in `AdminMarkup`     | `POST /logistics/rates/apply-suggested-markup/`                                                                                                            |
| Support               | `/admin/support`         | reuse `support/SupportPage` | static/known content                                                                                                                                       |
| Users                 | `/admin/users`           | `admin/AdminUsers`          | **No backend** — see §9                                                                                                                                    |

Rate pipeline (the critical path): `AdminRates` must hydrate via
**`listRates`**, not `searchRates`, so `pending`/`approved`/`rejected`/expired
and the **net rate** appear. The pipeline is `approve → markup → publish`;
publish is refused without markup. Add the bulk suggested-markup and unpublish
actions to close the loop.

Admin booking management: keep `AdminBookings` / `AdminBookingsDetail` but
ensure the full action set exists — view, cancel, issue document, release lock,
supply MBL, record carrier submission, view submission route. Use
`issueDocument` (exists), `releaseDocument`, `supplyMbl`,
`recordCarrierSubmission`, `getSubmissionRoute` (all added in Phase 0). **Do not
expose `advance-stage`** to any operability screen (operator-only escape hatch).

> Fixed in this pass: hydration never set `live: true` on a booking (the rates
> branches did), so every `booking.live` gate — real payment, platform document
> fetch, and the new admin actions — was dead. The bookings list and detail
> branches now tag `live: true`, and the carrier/admin accept/reject merge paths
> preserve it. `seedBookings` is empty, so there is no sample record to confuse.

---

## 8. Phase 3 — Hardening, tests, docs

- **Tests (`vitest`)** — extend, do not invent:
  - carrier-stripping adapter: `sell_rate`/`markup_pct` never survive;
  - `listRates`→admin adapter keeps net rate + status; `searchRates`→customer
    does not expose net;
  - schedule/carrier/policy/audit adapters;
  - source-level guard (like `no-invented-pricing.test.ts`) that no carrier
    component imports a margin field or a local fixture.
- **Gates**: `pnpm test`, `pnpm lint`, `tsc --noEmit`, `next build` all clean.
- **Docs**: update `LOGISTICS_API_MIGRATION_PLAN.md` (carrier/LSP blocker in
  "Blockers and unknowns" is now partly resolved) and record verified vs
  unverified contract shapes.

---

## 9. Risks, fictions, and the do-not-build list

| Item                            | Finding                                                                                                                                        | Recommendation                                                                                                                                                                |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Admin Users**                 | Legacy `admin.users` is a hardcoded `SEED`; the guide's API table has **no user-management endpoints**.                                        | Either omit, or ship as an explicitly labelled demo (never as if live). Do not present as API-backed.                                                                         |
| **Carriers (CRM fields)**       | Only `GET /logistics/carriers/` and `advance-stage` are confirmed. Legacy create/CRM/region/priority fields have no endpoint.                  | Read + advance-stage only; drop the Add-Carrier form (use `/auth/carrier-registration/` if onboarding is wanted later).                                                       |
| **sync-from-hub**               | Guide Part 5: Hub credentials not configured; connections point at non-live hosts.                                                             | "Coming soon" / disabled with explanation.                                                                                                                                    |
| **Integration (carrier)**       | `POST /logistics/carriers/integration` mints a key that is never persisted.                                                                    | Stub — "coming soon".                                                                                                                                                         |
| **Schedules endpoint conflict** | Guide step 25 says `GET /logistics/schedules/` is live; `LOGISTICS_API_MIGRATION_PLAN.md` P7 says the platform has **no schedules endpoint**.  | **Resolved 2026-10-15**: the route exists (403, not 404, unauthenticated). The guide is right; P7 is stale. Build Schedules from the endpoint, do not re-introduce a fixture. |
| **No vessels endpoint**         | Vessels are a field on a schedule row.                                                                                                         | Derive from schedules; label as schedules data. Never invent a vessel.                                                                                                        |
| **Stage model mismatch**        | Guide appendix lists stages 0–10; `store.STAGE_LABELS` has 7 and `clampStage` caps at 6. Step 24 says accept → stage 4, appendix says stage 5. | Confirm against a live accepted booking before trusting `StageBar`. Consider widening the store stage model in this pass if carrier accept renders progress.                  |
| **No pagination**               | Every list returns everything.                                                                                                                 | Render as-is; note for production.                                                                                                                                            |
| **Carrier activation manual**   | New carriers 403 until an admin assigns `carrier_id`.                                                                                          | Expected; surface a clear empty/403 state.                                                                                                                                    |
| **No refresh token**            | 60-minute access token, no refresh endpoint.                                                                                                   | Existing 401 → sign-in handling is correct; reuse it.                                                                                                                         |
| **CORS**                        | Allowlist covers localhost:3000 + ubuntuport domains.                                                                                          | Dev must use an allowed origin.                                                                                                                                               |

---

## 10. Suggested commit sequence

1. `feat(logistics): contracts + services for carrier/admin endpoints`
2. `feat(logistics): carrier-safe rate adapter and admin rate hydration`
3. `feat(logistics): add /carrier route group, layout, base path, middleware`
4. `feat(logistics): port carrier dashboard, rates, bookings`
5. `feat(logistics): port carrier schedules and vessels (integration stub)`
6. `feat(logistics): expand admin with carriers, schedules, policies, audit, support`
7. `feat(logistics): wire admin rate pipeline (listRates, bulk markup, unpublish, sync)`
8. `feat(logistics): admin booking actions (release, mbl, carrier submission)`
9. `test(logistics): carrier-stripping and admin rate adapter coverage`
10. `docs(logistics): update migration plan with carrier/admin status`

Each commit must keep the branch building (Lovable syncs the branch back; keep
it in a working state).

## 11. Verification checklist

- [x] `npx tsc --noEmit` clean
- [x] `npx vitest run` green (117 tests — 93 baseline + carrier/admin coverage)
- [x] `npx next lint` clean
- [x] `npx next build` compiles (all `/carrier/*` and new `/admin/*` routes
      emitted)
- [ ] Carrier login lands on `/carrier`; `/carrier/*` is role-gated
- [ ] `GET /logistics/rates/` returns only the carrier's own rates; **no
      `sell_rate` / `markup_pct` in the UI or store**
- [ ] Submitting a rate sends no `carrier` field; result is `pending`
- [ ] Accept → `LOADED` + tracking number; reject → `CANCELLED` + reason; no
      stage control anywhere
- [ ] Admin rate queue shows `pending` with net rate; approve → markup → publish
      succeeds; publish is refused without markup
- [ ] Carrier/admin pages show `LiveDataBanner` when `sample` is set
- [x] No new local fixture for prices, carriers, vessels, or schedules

## 12. Open items to confirm against a live API before coding the dependent UI

> **Verified 2026-10-15** against `https://rootapi.ubuntuport.com` with an
> unauthenticated probe. A path that matches a route answers
> `403 Authentication credentials were not provided.`; a path that matches
> nothing answers `404`. That asymmetry is enough to confirm existence without
> credentials. A `301` means the unslashed form redirects — use the trailing
> slash.

| Item                            | Probe      | Result                                                                                                         |
| ------------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------- |
| `GET /logistics/schedules/`     | 403 vs 404 | **Exists** — the guide is right, `LOGISTICS_API_MIGRATION_PLAN.md` P7 is stale. Build carrier/admin Schedules. |
| `GET /logistics/carriers/`      | 403 vs 404 | Exists.                                                                                                        |
| `GET /logistics/rates/counts/`  | 403 vs 404 | Exists.                                                                                                        |
| `GET /logistics/audit-logs/`    | 403 vs 404 | Exists.                                                                                                        |
| `markup-policies` CRUD          | 403 vs 404 | Exists.                                                                                                        |
| `GET /logistics/vessels/`       | **404**    | **Does not exist** — derive vessels from schedules, never invent one.                                          |
| `…/submission-route` (no slash) | 301        | Redirects; the canonical path is `…/submission-route/`.                                                        |
| `…/submission-route/`           | 403        | Exists.                                                                                                        |
| `…/carrier-submission/`         | 403        | Exists.                                                                                                        |
| `…/mbl/`                        | 403        | Exists.                                                                                                        |
| `…/documents/{type}/release/`   | 403        | Exists.                                                                                                        |
| `rates/sync-from-hub/`          | 403        | Route exists (still a stub until Hub creds).                                                                   |
| `rates/apply-suggested-markup/` | 403        | Exists.                                                                                                        |
| `rates/{id}/unpublish/`         | 403        | Exists.                                                                                                        |
| `carriers/integration`          | 403        | Route exists (still a stub — key not persisted).                                                               |
| `carriers/{id}/advance-stage/`  | 403        | Exists.                                                                                                        |
| `schedules/{id}/`               | 403        | Detail route exists.                                                                                           |
| `schedules/{id}/publish/`       | **404**    | **Does not exist.** No admin publish/approve/submit action for schedules — Admin schedules is **read-only**.   |
| `schedules/{id}/approve/`       | **404**    | Does not exist.                                                                                                |
| `schedules/{id}/submit/`        | **404**    | Does not exist.                                                                                                |

Still to confirm with a real carrier token (cannot be probed anonymously):

1. Exact `GET /logistics/rates/counts/` response body.
2. `markup-policies` and `audit-logs` field shapes.
3. `carriers/{id}/advance-stage/` request body.
4. `submission-route` and `carrier-submission` payloads.
5. Whether carrier tokens are already stripped of margin server-side (keep the
   adapter regardless).
