# Fintech (Wallet) Integration — Implementation Status

**Scope:** `logistic_fe` consuming the logistics backend's fintech SSO so
eligible users get a Wallet inside the existing dashboard shell — no redirect,
no new tab, no iframe of the fintech site.

This document records what is implemented, the decisions behind it, and the
exact backend contracts still missing. It follows the same convention as
`LOGISTICS_API_MIGRATION_PLAN.md`: nothing is presented as working until it is
verified, and no endpoint is invented for a screen.

Current branch: `feature/integration_sso_wallet`.

---

## 1. What the backend actually exposes today

| Layer              | Base URL                                             | Used for                                            |
| ------------------ | ---------------------------------------------------- | --------------------------------------------------- |
| Logistics Auth     | `NEXT_PUBLIC_AUTH_API_URL` (`.../auth/`)             | login, logout, `fintech/status/`, `fintech/resync/` |
| Logistics Root API | `NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL` (`.../api/`) | bookings, rates, shipments, invoices                |
| Fintech API        | **not configured in this repo**                      | KYC, wallet, transactions, transfers, escrow        |

Confirmed SSO routes (only these are wired):

- `POST /auth/login/` — returns logistics auth **and** `data.fintech`
  `{status, linked, user, accessToken, refreshToken, error}`. Returns `200` even
  when fintech is down (`status: "FAILED"`, `error: "UNAVAILABLE"`, null
  tokens).
- `GET /auth/fintech/status/` — link state only, no tokens, no KYC.
- `POST /auth/fintech/resync/` — retry provisioning/linking with the current
  logistics password; `400` wrong password, `502` provisioning failure,
  throttled at 20/hour.

`status: "SUCCESS"` + `linked: true` means **SSO/linking worked**, not that KYC
passed. No screen in this integration treats it as approval.

Not available (blocks Phases 4–5): fintech base URL(s), KYC endpoint + enum
values, fintech refresh contract, wallet/transactions/transfers/escrow routes,
fintech logout/revocation, and the role → Wallet permission rule.

---

## 2. What is implemented

### Phase 1 — SSO consumption

- `auth.ts` parses `data.fintech` on login through the pure, defensive
  `lib/fintech/session.ts` (`extractFintech`, `parseFintechSession`).
- A missing or malformed fintech block yields `null` and **never fails logistics
  sign-in**.
- A fresh login replaces the stored fintech session outright, so stale tokens
  cannot survive a login where the backend returned no fintech block.
- `linked`, `status`, `user`, `linkedAt/lastAttemptAt/lastError` and `error`
  (plus a narrowed `errorCode`) are projected to the client via
  `toClientFintech`.

### Phase 2 — separate fintech session

- Decided against a second NextAuth session: SSO credentials are issued **by**
  the logistics login, so they live in the existing JWT under `fintech`,
  separate from the logistics fields.
- The **refresh token never reaches the browser** (same treatment the logistics
  refresh token already gets in `auth.ts`). The access token is exposed only on
  `session.fintech.accessToken` because the fintech platform's calls are
  browser-side in this architecture.
- `lib/fintech/store.ts` is the separate fintech store (Zustand): in-memory
  only, no `localStorage`, `clearFintechSession()` usable outside React.
- `lib/fintech/client.ts` is the only fintech API path. It attaches **only** the
  fintech bearer, never the logistics token, and never falls back to sample
  data. `401` clears the fintech session and fires `fintech:session-expired`.
- No refresh is attempted: the fintech refresh endpoint/format is unpublished. A
  `401` asks the user to re-authenticate through logistics sign-in — matching
  how this app already handles the missing logistics refresh route.

### Phase 3 — Wallet surface

- BCO and FF already had Wallet entries; both now render
  `components/wallet/WalletGate.tsx` inside the existing layout.
- No role was added to the Wallet nav. The role → fintech permission map is a
  backend/product decision, so LSP/carrier/admin are left untouched.
- No mock balances, transactions, or "Send Money" forms remain in Wallet.

### Phase 4 (linking half) — state routing

Driven by `GET /auth/fintech/status/` (and the SSO snapshot until it settles):

| Backend state                                                            | Wallet shows                                        |
| ------------------------------------------------------------------------ | --------------------------------------------------- |
| loading                                                                  | skeleton                                            |
| `linked: true`, `status: SUCCESS`                                        | “Wallet connected” + verification-unavailable panel |
| `status: PENDING`                                                        | “Setting up your wallet” + re-check                 |
| not linked / `FAILED` + `errorCode`                                      | mapped message; retry only where it can help        |
| `INTEGRATION_DISABLED`, `REGISTRATION_REJECTED`, `ACCOUNT_LINK_CONFLICT` | message + support path, no useless retry            |
| session expired                                                          | “Sign in again” through logistics sign-in           |
| status request failed                                                    | retry + support                                     |

**KYC states are deliberately not rendered.** The KYC status endpoint and its
enum are unpublished; mapping `fintech.status` to KYC would be wrong. Once the
contract lands, add a resolver (e.g.
`kyc_required | incomplete | pending | approved | rejected`) and swap the
“verification unavailable” panel for the matching screen.

### Phase 6 — logout and failure

- `components/auth/Logout.tsx` clears the fintech store before `signOut`.
- Forced sign-out on logistics 401/expiry (`lib/logistics/api/client.ts` →
  `handleUnauthorized`) also clears it.
- Server-side revocation of the fintech refresh token is not called because no
  fintech revoke route exists; `signOut` discards the JWT holding it.
- A fintech failure never blocks logistics: parsing is isolated and the status
  request only affects the Wallet page.

---

## 3. Security decisions

- No token is logged, put in a URL, analytics, or source control.
- Refresh tokens stay server-side; the browser store is memory-only.
- The fintech client has no code path to attach the logistics token.
- **Open hardening option:** move fintech reads behind a Next.js route handler
  (BFF) so even the access token stays server-side. The current client-side
  approach matches the existing logistics architecture; if security requires
  BFF, the change is confined to `lib/fintech/client.ts` plus one route.

---

## 4. Configuration

Unset in this repo today:

```
NEXT_PUBLIC_FINTECH_API_URL=https://<fintech-api-root>
```

`lib/fintech/client.ts` reports `NOT_CONFIGURED` (no network call) while it is
missing. No key or HMAC secret belongs in the frontend: fintech register/login
are server-to-server and the frontend must not call them.

---

## 5. Verification performed

```
npx vitest run __tests__/fintech   # 11 passed
npx vitest run __tests__/auth      # 41 passed
npx next lint --file ...           # clean for every changed file
npx tsc --noEmit                   # 1 error, pre-existing and unrelated:
                                   # components/Dashboard/Reusables/dashboard.tsx
                                   # (react-svg-worldmap ISOCode typing)
```

`__tests__/fintech/session.test.ts` covers SSO parsing, unknown status/error
handling, and refresh-token stripping. `__tests__/fintech/client.test.ts` covers
token isolation, unconfigured/absent-session guards, 401 clearing, and non-auth
failures.

Not verified end-to-end: the live auth service is currently returning nginx
`502`, and there is no fintech base URL or KYC route to exercise.

---

## 6. Remaining backend/fintech asks (in order)

1. Fintech API base URLs for dev/staging/prod.
2. KYC/account-status endpoint + exact enum values.
3. Fintech refresh endpoint, request/response contract (to add coordinated
   single-flight refresh and to make session restoration survive reloads).
4. Wallet/transactions/funding/transfers/conversion/escrow routes and their
   capability fields.
5. Fintech logout/revocation support.
6. Role → Wallet permission rule and its response field.

With (1)–(3), Phase 4 becomes: resolve KYC state, render KYC form / pending /
rejected / approved. With (4), Phase 5 feature modules follow the existing
logistics module patterns, each hidden — not disabled — when the backend does
not permit it.
