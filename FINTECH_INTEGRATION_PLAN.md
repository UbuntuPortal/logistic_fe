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

### UATB Business Onboarding API contract (published OpenAPI plus wallet changes)

Wired today, all bearer-JWT and company-scoped:

- `GET /auth/me`, `GET /auth/roles`
- `GET /company`
- `GET /onboarding/status`
- `GET|POST /kyb/`, `POST /kyb/upload`, `DELETE /kyb/{id}`
- `GET /verto/verto-status/`
- `GET /wallet/verto/wallets/`, `POST /wallet/verto/wallets/create/`
- `GET /wallet/verto/wallets/{Verto wallet ID}/`,
  `GET …/{Verto wallet ID}/funding-methods/`
- `GET /payment/verto/payments/`, `POST /payment/verto/payments/create/`
- `GET /payment/verto/transfers/`, `POST /payment/verto/transfers/create/`
- `GET|POST /payment/verto/recipients/`, `GET /payment/verto/purpose-codes/`
  (new backend wrappers)
- `POST /payment/verto/fx/quote/`, `POST /payment/verto/fx/payments/` (new
  backend routes; publish them in `/api/schema/` when deploying)

Escrow, card and trade-finance routes are not part of this wallet
implementation.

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
- Both fintech credentials stay inside the encrypted NextAuth JWT. The browser
  session receives only a non-secret `hasCredentials` flag; the proxy reads the
  encrypted JWT server-side and attaches the fintech access token.
- `lib/fintech/store.ts` is the separate fintech store (Zustand): in-memory
  only, no `localStorage`.
- `lib/fintech/client.ts` calls only `/api/fintech/...`, never the bank, and
  never falls back to sample data.
- **Refresh is implemented.** The fintech refresh token is captured into the
  NextAuth JWT on login (`parseFintechSession`). On a `401` the client asks
  NextAuth to refresh it — a single-flight `update({refreshFintech:true})` so
  concurrent calls share one refresh — then retries the original request once.
  The refresh runs server-side in the `jwt` callback (`lib/fintech/refresh.ts`),
  exchanging the refresh token at the bank's `POST /api/v1/auth/token/refresh`;
  NextAuth re-signs and persists the cookie, so the proxy picks up the new
  token. Only if the refresh cannot mint a usable token is the fintech session
  cleared and `fintech:session-expired` fired, asking the user to
  re-authenticate through logistics sign-in. The logistics session is never
  touched.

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

| Section       | Source                                                | Actions                       |
| ------------- | ----------------------------------------------------- | ----------------------------- |
| Overview      | wallets, onboarding status, Ver-to status             | links to sections             |
| Wallets       | wallet list and per-wallet detail                     | open detail, create wallet    |
| Payments      | payments, transfers, recipients and purpose codes     | payout, business, wallet send |
| Transfers     | `GET /payment/verto/transfers/`                       | send to own or Verto wallet   |
| Funding       | `GET …/funding-methods/`, optional `?autoCreate=true` | generate account details      |
| Wallet detail | balance, status, eligibility, metadata                | fund, send, convert currency  |
| Verification  | company, onboarding, Ver-to status, KYB documents     | upload KYB document           |

Nothing is rendered from sample data. Queries show explicit loading/error/empty
states, and mutations surface the bank's own message.

Wallet detail uses the numeric Verto wallet ID and the bank's company-scoped
detail endpoint. Funding opens the existing in-app funding flow with that wallet
preselected. **Send payment** opens the in-app Payments screen with the wallet
preselected and the UATB destination choices: Wallet to Payout, Wallet to
Business, and Wallet to Wallet. Payouts use approved recipients and payment
purpose codes; new recipients can be added inside the same screen. Business
payments use Verto's company ID. Wallet transfers use the transfer route.
Conversion is proxied through two new Business-Onboarding endpoints: the backend
checks that both active wallets belong to the signed-in company, obtains a
short-lived Verto quote, and books the confirmed trade using the subaccount
credential. The browser never calls the Verto service hosts or receives the
subaccount credential.

### Linking states

Driven by `GET /auth/fintech/status/` (and the SSO snapshot until it settles):

| Backend state                                                            | Wallet shows                                           |
| ------------------------------------------------------------------------ | ------------------------------------------------------ |
| loading                                                                  | skeleton                                               |
| `linked: true`, `status: SUCCESS`                                        | business onboarding gate; overview only after approval |
| `status: PENDING`                                                        | “Setting up your wallet” + re-check                    |
| not linked / `FAILED` + `errorCode`                                      | mapped message; retry only where it helps              |
| `INTEGRATION_DISABLED`, `REGISTRATION_REJECTED`, `ACCOUNT_LINK_CONFLICT` | message + support path, no useless retry               |
| linked, no token, no recorded failure                                    | “Reconnect your wallet” + sign in again                |
| linked, no token, `error` recorded (e.g. `AUTHENTICATION_FAILED`)        | the backend's reason + “Retry linking”                 |
| session expired (wallet 401)                                             | “Sign in again” through logistics sign-in              |
| status request failed                                                    | retry + support                                        |

**Linked but no token.** `GET /auth/fintech/status/` is a read-only view and
makes no upstream call, so it can never carry a token; the only source is
`data.fintech` on login. The proxy then authenticates with that token from the
NextAuth JWT without returning it from the browser session. A session minted
before the block existed is linked yet credentialless, so the gate and each
section require the server-side credential flag before rendering data.

When the block is present but `accessToken`/`refreshToken` are `null`, the
backend is reporting its own failure in `error`. Observed live:

```json
{
  "status": "SUCCESS",
  "linked": true,
  "accessToken": null,
  "refreshToken": null,
  "error": "AUTHENTICATION_FAILED"
}
```

The auth service stored the link but could not sign in to the bank, so no token
exists for the frontend to use. A new logistics sign-in does not change that;
the wallet shows the reason and offers **Retry linking**
(`POST /auth/fintech/resync/`, password-checked) instead. If that succeeds, the
next fresh sign-in mints the token. Passing the browser's own credentials to the
bank is never an option, so the remaining fix is server-side.

**Root cause (confirmed in backend code) and fix — implemented, pending
deploy.** The linked Fintech account's password had drifted from the Logistics
password (e.g. after a Logistics password reset): the bank's trusted link
deliberately left existing passwords untouched, and resync only retried login
with the same mismatched password, so it could never heal. Fixed in both backend
repos:

- Bank (`Business-Onboarding`, `accounts/serializers.py`): a trusted `LOGISTICS`
  register/link now syncs the account password to the one supplied (the trust
  gate guarantees it was just proven on Logistics). Trust gate unchanged.
- Auth service (`ubuntu_logistics_backend`, `auth_service/account/fintech.py`):
  when the bank rejects the current password (`AUTHENTICATION_FAILED`),
  login/resync re-register over the trusted link (same `Idempotency-Key`) and
  retry login — self-healing. The bank's real rejection reason is now propagated
  (`detail` on the resync 502 body and `data.fintech.detail`, plus
  `fintech_last_error` on the status endpoint) instead of being dropped.

Once both are deployed, **Retry linking** reconnects the wallet; no frontend
change is needed for the repair itself.

Previously the UI collapsed this case into “Reconnect your wallet”, which hid
the real cause and looped the user through sign-in.

KYB state is **not** inferred from `fintech.status`. It is classified from the
business onboarding fields: `submitted`, `company_completed`,
`documents_completed`, `current_step`, and `company_status`. Financial wallet
sections are available only when the bank status is recognized as approved;
pending, incomplete and rejected applications route to verification, and an
unreadable status fails closed. Unknown `company_status` enums still need
confirmation against the bank's schema.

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

Business-Onboarding supports an optional `VERTO_FX_API_BASE_URL` override. Its
default follows `VERTO_ENVIRONMENT`:
`https://api-exchange-now-sandbox.vertofx.com` for sandbox and
`https://api-exchange-now-beta.vertofx.com` for production.

Set in `.env` locally (git-ignored). Without it the proxy returns
`503 NOT_CONFIGURED` and the wallet shows a setup message; no request leaves the
server.

Not required by this app: `FINTECH_API_KEY`, `FINTECH_SHARED_SECRET`,
`FINTECH_ENABLED`. They belong to the auth service's environment so it can
provision/link accounts.

---

## 5. Verification performed

```
npx vitest run __tests__/fintech   # 35 passed (25 Nov 2026)
npx eslint <changed files>         # clean
npm run typecheck                  # 1 pre-existing error:
                                   # components/Dashboard/Reusables/dashboard.tsx
                                   # (react-svg-worldmap ISOCode typing)
```

`__tests__/fintech/session.test.ts` covers legacy and nested logistics SSO
parsing, unknown status/error handling and keeping both fintech tokens out of
the browser session. `onboarding.test.ts` covers account-state routing.
`client.test.ts` covers proxy routing, no browser bearer, JSON/FormData
handling, 401 clearing and 503 mapping. `proxy.test.ts` covers the allowlist,
traversal rejection and upstream URL building. `wallet-sections.test.ts` keeps
nav and `[section]` validation in sync.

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
2. ~~Fintech refresh contract~~ — implemented against the published
   `POST /api/v1/auth/token/refresh` (`{refresh}` → `{access}`). Confirm the SSO
   login actually returns `fintech.refreshToken`; if it is null, refresh cannot
   run and an expired wallet still falls back to re-authentication.
3. Deploy the Business-Onboarding wallet detail and FX quote/booking changes
   together with this frontend before enabling the updated wallet UI. Then
   confirm the SSO token and Verto subaccount credential work against the
   deployed APIs with an approved business and active wallets.
4. Deploy the new recipient and purpose-code backend wrappers, then confirm
   beneficiary approval and payout behavior with an approved business account.
5. Role → Wallet permission rule and its response field (LSP/carrier/admin).
6. UATB dashboard reference (screenshot or login) if exact visual parity is
   required.
7. Company-profile edit and onboarding-submit routes are not present in the
   frontend's current API contract. Verification currently reads the company
   record and supports KYB document upload; confirm the new routes before adding
   company editing or a submit-for-review action.
