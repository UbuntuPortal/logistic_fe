# Fintech (Wallet) Integration — Implementation Status

**Scope:** `logistic_fe` consuming the logistics backend's fintech SSO so
eligible users get the UATB experience inside the existing dashboard shell — no
redirect, no new tab, no iframe of the bank's site.

Current branch: `feature/integration_sso_wallet`.

Nothing here is presented as working until it is verified, and no endpoint is
invented for a screen.

---

## 1. Backend surfaces

| Layer              | Base URL                                             | Used for                                            |
| ------------------ | ---------------------------------------------------- | --------------------------------------------------- |
| Logistics Auth     | `NEXT_PUBLIC_AUTH_API_URL` (`.../auth/`)             | login, logout, `fintech/status/`, `fintech/resync/` |
| Logistics Root API | `NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL` (`.../api/`) | bookings, rates, shipments, invoices                |
| UATB Business      | `FINTECH_API_BASE_URL` (server-only)                 | wallets, payments, transfers, funding, KYB, company |
| Onboarding API v1  | `https://dev.ubuntuatbank.com/api/v1`                | (all wallet data)                                   |

### SSO routes (logistics auth)

- `POST /auth/login/` — returns logistics auth **and** `data.fintech`
  `{status, linked, user, accessToken, refreshToken, error}`. Returns `200` even
  when fintech is down (`status: "FAILED"`, `error: "UNAVAILABLE"`, null
  tokens).
- `GET /auth/fintech/status/` — link state only, no tokens, no KYC.
- `POST /auth/fintech/resync/` — retry provisioning/linking with the current
  logistics password; `400` wrong password, `502` provisioning failure,
  throttled at 20/hour.

`status: "SUCCESS"` + `linked: true` means **SSO/linking worked**, not that KYC
passed. No screen treats it as approval.

### UATB Business Onboarding API (published OpenAPI at `/api/schema/`)

Wired today, all bearer-JWT and company-scoped:

- `GET /auth/me`, `GET /auth/roles`
- `GET /company`
- `GET /onboarding/status`
- `GET|POST /kyb/`, `POST /kyb/upload`, `DELETE /kyb/{id}`
- `GET /verto/verto-status/`
- `GET /wallet/verto/wallets/`, `POST /wallet/verto/wallets/create/`
- `GET /wallet/verto/wallets/{id}/`, `GET …/{id}/funding-methods/`
- `GET /payment/verto/payments/`
- `GET /payment/verto/transfers/`, `POST /payment/verto/transfers/create/`

No conversion, escrow, card or trade-finance route exists in the published
schema, so there is no nav item for them.

---

## 2. Architecture

### Server-side proxy (no CORS, no credentials in the bundle)

`app/api/fintech/[...path]/route.ts` is the only path to the bank:

- reads `FINTECH_API_BASE_URL` (server env, never `NEXT_PUBLIC_*`);
- takes the access token from the user's linked fintech session and forwards it
  as `Authorization: Bearer …`; a logistics token is never attached;
- enforces a path allowlist (`lib/fintech/proxy.ts`) so it cannot become an open
  relay or proxy login/refresh/admin routes;
- forwards method, body (including multipart uploads) and query string, and
  passes status/body back unchanged;
- never logs headers, tokens or bodies.

The logistics `FINTECH_API_KEY` / `FINTECH_SHARED_SECRET` are the **auth
service's** server-to-server credentials for provisioning. They are not used,
needed, or stored by this frontend. Treat any value pasted into chat as
disclosed and rotate it.

### Sessions

- Decided against a second NextAuth session: SSO credentials are issued **by**
  the logistics login, so they live in the existing JWT under `fintech`,
  separate from the logistics fields.
- The **refresh token never reaches the browser**. The access token is exposed
  on `session.fintech.accessToken`; the proxy uses it server-side, so the
  browser client never sends it to the bank.
- `lib/fintech/store.ts` is the separate fintech store (Zustand): in-memory
  only, no `localStorage`.
- `lib/fintech/client.ts` calls only `/api/fintech/...`, never the bank, and
  never falls back to sample data. `401` clears the fintech session and fires
  `fintech:session-expired`.
- No refresh is attempted: the SSO session does not expose the refresh token
  yet. A `401` asks the user to re-authenticate through logistics sign-in.

---

## 3. Implemented surface

### Embedded shell

`components/wallet/WalletShell` provides the fintech-style left navigation
inside the logistics dashboard (horizontal and scrollable on mobile), so the
user never leaves the app.

Routes: `/bco/wallet/*` and `/ff/wallet/*`, validated against
`walletSections.ts`; unknown values 404. Every section resolves the link gate
first, including on a direct link or reload.

Sections and their data:

| Section      | Source                                                | Actions                      |
| ------------ | ----------------------------------------------------- | ---------------------------- |
| Overview     | wallets, onboarding status, Ver-to status             | links to sections            |
| Wallets      | `GET /wallet/verto/wallets/`                          | create wallet                |
| Transactions | `GET /payment/verto/payments/`                        | read-only (no create route)  |
| Transfers    | `GET /payment/verto/transfers/`                       | transfer between own wallets |
| Funding      | `GET …/funding-methods/`, optional `?autoCreate=true` | generate account details     |
| Verification | company, onboarding, Ver-to status, KYB documents     | upload KYB document          |

Nothing is rendered from sample data. Queries show explicit loading/error/empty
states, and mutations surface the bank's own message.

### Linking states

Driven by `GET /auth/fintech/status/` (and the SSO snapshot until it settles):

| Backend state                                                            | Wallet shows                              |
| ------------------------------------------------------------------------ | ----------------------------------------- |
| loading                                                                  | skeleton                                  |
| `linked: true`, `status: SUCCESS`                                        | live Overview                             |
| `status: PENDING`                                                        | “Setting up your wallet” + re-check       |
| not linked / `FAILED` + `errorCode`                                      | mapped message; retry only where it helps |
| `INTEGRATION_DISABLED`, `REGISTRATION_REJECTED`, `ACCOUNT_LINK_CONFLICT` | message + support path, no useless retry  |
| session expired                                                          | “Sign in again” through logistics sign-in |
| status request failed                                                    | retry + support                           |

KYB state is **not** inferred from `fintech.status`. It is read from
`/onboarding/status` and `/verto/verto-status/`, and shown as the bank reports
it.

### Signup

Fintech account creation is a backend responsibility: registration creates/links
the account, and the frontend receives it on first login as `data.fintech`. The
registration UI needs no fintech call and no fintech password.

### Logout and failure

- `components/auth/Logout.tsx` clears the fintech store before `signOut`.
- Forced sign-out on logistics 401/expiry also clears it.
- No fintech revoke call (none is published for this integration); `signOut`
  discards the JWT holding the refresh token.
- A fintech failure never blocks logistics.

---

## 4. Configuration

```env
# Server-only. Never prefix with NEXT_PUBLIC_ and never commit a real value.
FINTECH_API_BASE_URL=https://dev.ubuntuatbank.com
```

Set in `.env` locally (git-ignored). Without it the proxy returns
`503 NOT_CONFIGURED` and the wallet shows a setup message; no request leaves the
server.

Not required by this app: `FINTECH_API_KEY`, `FINTECH_SHARED_SECRET`,
`FINTECH_ENABLED`. They belong to the auth service's environment so it can
provision/link accounts.

---

## 5. Verification performed

```
npx vitest run __tests__/fintech   # 18 passed
npx vitest run __tests__/auth      # 41 passed
npx next lint --file ...           # clean for every changed file
npx tsc --noEmit                   # 1 error, pre-existing and unrelated:
                                   # components/Dashboard/Reusables/dashboard.tsx
                                   # (react-svg-worldmap ISOCode typing)
```

`__tests__/fintech/session.test.ts` covers SSO parsing, unknown status/error
handling and refresh-token stripping. `client.test.ts` covers proxy routing, no
browser bearer, JSON/FormData handling, 401 clearing and 503 mapping.
`proxy.test.ts` covers the allowlist, traversal rejection and upstream URL
building. `wallet-sections.test.ts` keeps nav and `[section]` validation in
sync.

**Not verified end-to-end:** no linked test account was available, so the live
SSO token has not been exercised against `/api/v1`. The first run against a real
login should confirm that the SSO access token is accepted by the Business
Onboarding API.

**Visual parity with UATB:** the shell follows the bank's capability groups, not
a copy of its dashboard UI. The public `my.ubuntuatbank.com` site is an
auth-gated marketing app (all dashboard paths 404 anonymously), so its left
panel could not be inspected. A screenshot or staging login of the UATB
dashboard is needed for pixel-level parity.

---

## 6. Remaining asks

1. Confirm the SSO access token audience matches the Business Onboarding API
   (and the token lifetime), or provide the intended server-to-server exchange.
2. Fintech refresh contract exposed through the SSO block, to add single-flight
   refresh and make wallet sessions survive reloads.
3. Payment creation, conversion and escrow routes if those modules are needed;
   they are absent from the published schema.
4. Role → Wallet permission rule and its response field (LSP/carrier/admin).
5. UATB dashboard reference (screenshot or login) if exact visual parity is
   required.
