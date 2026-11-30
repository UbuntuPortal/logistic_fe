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
| 3     | ADM-07…09: carrier registry, schedule decisions, admin vessels                               | ✅ `7b044b0`                 |
| 4     | ADM-10…13: booking search/filters, accept/reject/cancel, carrier submission, documents       | ✅ `5586821` (PR #175)       |
| 5     | User admin, carrier invites, support inbox                                                   | ⛔ blocked on backend        |
| opt.  | Audit log screen, invoice view/download                                                      | ✅ committed (see `git log`) |

## Phase 4 — Booking oversight (done)

Data layer: `lib/logistics/admin/bookings.ts`. Screens:
`components/logistics/admin/AdminBookings.tsx` (list) and
`components/logistics/admin/AdminBookingDetail.tsx` (detail). Both routes under
`app/(dashboard)/admin/bookings/` no longer hydrate the store.

- **ADM-10:** `useAdminBookings({ q, status, mode })` sends the filters to
  `GET /logistics/bookings/` (search is debounced 300 ms); nothing is filtered
  or totalled in the browser. The status filter is the guide's full list of 11.
  `useAdminBooking(ref)` renders the server's amounts, including
  `markup_amount`, `ubuntu_earns` and `carrier_receives`, plus `stage_history`.
- **ADM-12:** Accept (optional tracking number), Reject and Cancel (optional
  reason) through the named endpoints. A refusal keeps the dialog and the typed
  text and leaves the booking unchanged. There is no stage control and no call
  to the operator-only advance-stage endpoint.
- **ADM-11:** Send to carrier is offered only when the server says the booking
  is paid and the carrier hasn't accepted. It shows the submission route, never
  retries, and keeps the outcome (success, carrier reference, `needs_setup`,
  error) on screen until the next attempt.
- **ADM-13:** the document list and payment lock come from the documents hub.
  Locked documents offer Release (`/release/`), missing ones offer Issue, and
  only issued ones offer Download through the PDF proxy. Order refusals are
  shown verbatim.
- The shared `BookingDetail` (BCO/FF) lost its unreachable admin branch and
  `AdminBookingActions.tsx` was deleted.
- Tests: `__tests__/admin/booking-rules.test.ts`, `bookings.test.tsx`,
  `booking-detail.test.tsx`, plus guard tests in `no-invented-pricing.test.ts`.
  Each was checked by breaking the code on purpose.

## Optional — Audit trail and invoices (done)

Data layer: `lib/logistics/admin/records.ts` (read-only). The audit trail
(`/admin/audit-logs`) loads `GET /logistics/audit-logs/` with search sent as `q`
and debounced. A paginated answer is labelled as partial. The new
`/admin/invoices` screen lists `GET /logistics/invoices/` with the server's
status (`effective_status` for overdue) and downloads the platform PDF through
the proxy. Neither route hydrates the store. Tests:
`__tests__/admin/records.test.tsx` plus guard tests.

## Phase 5 — Blocked until the backend provides it

- **User administration:** no list/invite/role-change/deactivate/reset API.
  `/admin/users` is in the menu as an honest "coming soon" page (the prototype's
  seeded user table and local "invite" are not ported).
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

| Item                        | What the FE assumes                                                                                                                                                                                                                                                       | Where to change                                            |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Schedule decision body      | `{ status: "approved"\|"rejected"\|"published", reason? }`                                                                                                                                                                                                                | `scheduleDecisionBody` in `lib/logistics/admin/queries.ts` |
| Password reset confirm body | `{ uid, token, new_password, confirm_password }`: body ✅ matches `ResetPasswordSerializer` in `ubuntu_portal-backend`; that code posts to `/auth/reset-password/` (request: `/auth/forgot-password/`) while the guide says `/auth/password-reset/…`, so confirm the path | `RESET_CONFIRM_FIELDS` in `lib/auth/passwordReset.ts`      |
| Reset email link            | `/reset-password?uid=…&token=…` (also `uidb64`): ✅ matches `ForgotPasswordView` in `ubuntu_portal-backend`                                                                                                                                                               | `app/(auth)/reset-password/page.tsx`                       |
| Admin metrics fields        | only `total_bookings`, `active_carriers`, `pending_review`, `revenue_month`                                                                                                                                                                                               | `AdminOverview.tsx`, `AdminMetrics` in contracts           |
| Rate "published" filter     | Published tab = `?status=approved` filtered on `published`                                                                                                                                                                                                                | `AdminRates.tsx`                                           |
| Carrier soft-delete flag    | `is_active` (absent = active)                                                                                                                                                                                                                                             | `Carrier` in contracts, `AdminCarriers.tsx`                |
| Admin schedule create       | sends `carrier` with the vessel id                                                                                                                                                                                                                                        | `useCreateAdminSchedule`                                   |
| Carrier submission outcome  | optional `success`, `route`, `carrier_reference`/`carrier_ref`, `needs_setup`, `error`; a plain booking reply counts as recorded                                                                                                                                          | `submissionOutcome` in `lib/logistics/admin/bookings.ts`   |
| Audit log filter names      | `?q=` (and `?action=`) on `/logistics/audit-logs/`                                                                                                                                                                                                                        | `auditQuery` in `lib/logistics/admin/records.ts`           |
| Token refresh               | none; expiry ends the session                                                                                                                                                                                                                                             | `lib/auth/session.ts`                                      |

## Backend findings (rechecked 2026-11-21)

- **`/api/logistics/vessels/` returns 404 on the live API**: the vessels
  migration/route isn't deployed. Carrier and admin vessel screens and the
  schedule vessel picker show a load error until it is.
- **The live platform API runs with Django `DEBUG=True`**: its 404 page lists
  every URL pattern, and a real error would leak stack traces and settings. Turn
  it off.
- The auth service returned 502 for every endpoint on 2026-11-19 and again on
  2026-11-21.
- As of 2026-11-21 there are still no user-admin, invitation or support-ticket
  routes, so Phase 5 remains blocked.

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
