# Admin FE Integration Plan (Admin User Journey v2)

Plan and status for wiring the admin workspace in `logistic_fe` to the platform,
following the **Admin User Journey — FE Integration Handoff (v2)** guide (ADM-00
… ADM-13). This replaces the admin parts of `CARRIER_ADMIN_INTEGRATION_PLAN.md`,
which predates the vessels/schedules and admin v2 guides.

- **Branch:** `hezekiah/carreier-admin` (tracks `origin/hezekiahs`, which is PR
  #173)
- **APIs:** Auth `https://authapi.ubuntuport.com` · Platform
  `https://rootapi.ubuntuport.com/api`
- **Design reference:** `logistics-navigator/src/routes/admin.*.tsx` (keep the
  look, replace the mock data)

## Rules every phase follows

1. **No success-shaped fallbacks.** Reads go through `fetchStrict` (throws a
   typed `LogisticsApiError`), never `fetchRemote` (which swaps failures for
   seed data). Loading, empty, 403 and error states are distinct.
2. **Server owns state.** No local writes or optimistic updates. After each
   mutation, invalidate the affected lists, counts and metrics.
3. **Identity by id.** Carriers, vessels and rates are chosen from server
   records by id, never typed names or generated ids.
4. **Don't fake missing APIs.** If the platform has no endpoint (invites,
   support tickets, user admin, schedule edit/delete, VGM cutoff), leave the
   control out or mark it unavailable.
5. **Forms stay open on failure** with server field errors on the fields.

Admin data layer: `lib/logistics/admin/queries.ts`. Shared notification feed:
`lib/logistics/notifications.ts`. Session rules: `lib/auth/session.ts`.

## Status

| Phase | Scope                                                                                        | Status                       |
| ----- | -------------------------------------------------------------------------------------------- | ---------------------------- |
| 0     | Support form honest (no fake ticket); admin support inbox "coming soon"                      | ✅ `d266b4b`                 |
| 1     | ADM-00 sign-in/session: server logout, password reset, expiry, admin role, open-redirect fix | ✅ `d266b4b`                 |
| 2     | ADM-01…06: metrics, notifications, rates, markup → publish, policies, Hub sync               | ✅ `e6a53d2`                 |
| 3     | ADM-07…09: carrier registry, schedule decisions, admin vessels                               | ✅ committed (see `git log`) |
| 4     | ADM-10, 12: booking search/filters, admin accept/reject, bookings off seed data              | ⏳ next                      |
| 5     | User admin, carrier invites, support inbox                                                   | ⛔ blocked on backend        |
| opt.  | Audit log screen, invoice view/download                                                      | optional                     |

## Phase 4 — Booking oversight (next)

Screens: `components/logistics/admin/AdminBookings.tsx`,
`components/logistics/bookings/BookingDetail.tsx`,
`components/logistics/bookings/AdminBookingActions.tsx`; routes
`app/(dashboard)/admin/bookings/page.tsx` and `.../bookings/[ref]/page.tsx`
(both still call `useLogisticsHydrate`).

1. **ADM-10 list/detail:** add `useAdminBookings({ q, status, mode })` and
   `useAdminBooking(ref)` to the admin query layer (`GET /logistics/bookings/`
   with server `q`/`status`/`mode`; `GET /logistics/bookings/{ref}/`). Render
   server carrier, shipper, route, amounts, payment status, documents and
   lifecycle state. Don't recalculate totals or statuses. Remove the hydrate
   calls from both routes.
2. **ADM-12 named actions:** add admin **Accept** (optional tracking number) and
   **Reject** (optional reason) via `POST /bookings/{ref}/accept/` and
   `/reject/`. They're missing today; `acceptBooking`/`rejectBooking` exist in
   `services.ts`. Keep **Cancel** (`/cancel/`, optional reason). Use
   `/advance-stage/` only for the explicit stage lifecycle, never to imitate
   accept, payment or cancel.
3. **ADM-11 carrier submission** (already wired): move it onto the query layer.
   Show the route (API / INTTRA / manual) and outcome fields (`success`,
   `route`, carrier reference, `needs_setup`, `error`). Never auto-retry, and
   keep failures visible.
4. **ADM-13 documents** (already wired): check that the payment lock and
   document sequence come from the API, release only via `/release/`, and that
   the PDF download uses `/documents/{type}/pdf/`.
5. **Tests:** server filters, each named action (success, refusal, row unchanged
   on failure), payment-gated submission, and a guard test so admin booking
   routes don't hydrate the store.

## Phase 5 — Blocked until the backend provides it

- **User administration:** no list/invite/role-change/deactivate/reset API.
  `PATCH /auth/users/{id}/approve/` is broken (it uses the removed
  `registration_step` field). Don't wire it.
- **Carrier invitations / account linking:** not supported. Registry records
  don't create users.
- **Support inbox:** no ticket API (the page currently says "coming soon").
- **Bulk invite CSV** (`/bulk-invitations/...`): wrong permission check
  (`is_staff`, not role `admin`); stays out.
- **`POST /logistics/carriers/integration`:** checks authentication but not the
  admin role. Don't expose it.

## Open contract items (confirm with the backend owner)

| Item                        | What the FE assumes                                                         | Where to change                                            |
| --------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Schedule decision body      | `{ status: "approved"\|"rejected"\|"published", reason? }`                  | `scheduleDecisionBody` in `lib/logistics/admin/queries.ts` |
| Password reset confirm body | `{ uid, token, new_password, confirm_password }`                            | `RESET_CONFIRM_FIELDS` in `lib/auth/passwordReset.ts`      |
| Reset email link            | `/reset-password?uid=…&token=…` (also `uidb64`)                             | `app/(auth)/reset-password/page.tsx`                       |
| Admin metrics fields        | only `total_bookings`, `active_carriers`, `pending_review`, `revenue_month` | `AdminOverview.tsx`, `AdminMetrics` in contracts           |
| Rate "published" filter     | Published tab = `?status=approved` filtered on `published`                  | `AdminRates.tsx`                                           |
| Carrier soft-delete flag    | `is_active` (absent = active)                                               | `Carrier` in contracts, `AdminCarriers.tsx`                |
| Admin schedule create       | sends `carrier` with the vessel id                                          | `useCreateAdminSchedule`                                   |
| Token refresh               | none; expiry ends the session                                               | `lib/auth/session.ts`                                      |

## Backend findings (as of 2026-11-19)

- **`/api/logistics/vessels/` returns 404 on the live API**: the vessels
  migration/route isn't deployed. Carrier and admin vessel screens and the
  schedule vessel picker show a load error until it is.
- **The live platform API runs with Django `DEBUG=True`**: its 404 page lists
  every URL pattern, and a real error would leak stack traces and settings. Turn
  it off.
- The auth service returned 502 for every endpoint while this work was done.

## Working on this outside the session

```bash
cd logistic_fe
git switch hezekiah/carreier-admin
pnpm install                          # only on a verified checkout (see below)
npx vitest run --maxWorkers=3         # full suite
npx vitest run __tests__/admin        # admin tests only
npx tsc --noEmit -p .
npx next build
```

Test harness: `test-utils/carrier.tsx` (`mockApi` fetch router, `renderCarrier`,
fixtures) and `test-utils/next-auth-mock.ts`. For an admin session use
`setCarrierSession({ role: "admin", carrierId: null })`. Before trusting new
tests, break the code on purpose and check they fail.

**Security:** the remote branches of this repo have repeatedly been force-pushed
with malware (`node init` in `package.json`, payloads in `postcss.config.mjs`
and `next.config.mjs`, an `init` file). Before any pull or merge, run
`git diff --ignore-cr-at-eol origin/<branch>` and check `package.json` scripts,
the config files, and for `init`/`api.js`/`config.bat`. Never run
`pnpm dev/build/start` on an unverified checkout; use `npx next …`.
