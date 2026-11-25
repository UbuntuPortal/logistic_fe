// Path rules for the server-side UATB proxy.
//
// The browser never talks to ubuntuatbank.com directly: it calls
// `/api/fintech/<path>`, and the route handler attaches the linked fintech
// access token. That keeps the bank's API off CORS and stops the proxy from
// becoming an open relay — only the endpoints this dashboard actually uses are
// allowed through.

/** Browser-facing prefix for the proxy. */
export const FINTECH_PROXY_PREFIX = "/api/fintech";

/** Upstream version segment on the Business Onboarding API. */
const UPSTREAM_VERSION = "/api/v1";

const UUID =
  "[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}";

/**
 * Allowed paths, relative to `/api/v1`. Keep this list in step with
 * `lib/fintech/dashboard.ts`; anything missing simply 404s.
 */
const ALLOWED_PATHS: RegExp[] = [
  /^\/auth\/me$/,
  /^\/auth\/roles$/,
  /^\/company$/,
  /^\/onboarding\/status$/,
  /^\/kyb$/,
  /^\/kyb\/upload$/,
  new RegExp(`^/kyb/${UUID}$`),
  /^\/verto\/verto-status$/,
  /^\/wallet\/verto\/wallets$/,
  /^\/wallet\/verto\/wallets\/create$/,
  /^\/wallet\/verto\/wallets\/\d+$/,
  new RegExp(`^/wallet/verto/wallets/${UUID}$`),
  /^\/wallet\/verto\/wallets\/\d+\/funding-methods$/,
  /^\/payment\/verto\/payments$/,
  /^\/payment\/verto\/payments\/create$/,
  /^\/payment\/verto\/recipients$/,
  /^\/payment\/verto\/purpose-codes$/,
  /^\/payment\/verto\/transfers$/,
  /^\/payment\/verto\/transfers\/create$/,
  /^\/payment\/verto\/fx\/quote$/,
  /^\/payment\/verto\/fx\/payments$/,
];

/** Normalise a proxy path to `/segment/segment` (no trailing slash). */
export function normalizeFintechPath(path: string): string {
  const raw = path.startsWith("/") ? path : `/${path}`;
  const trimmed = raw.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}

/**
 * True when the path is one this dashboard is allowed to call. Traversal
 * attempts and absolute URLs are rejected before the allowlist even runs.
 */
export function isAllowedFintechPath(path: string): boolean {
  const normalized = normalizeFintechPath(path);
  if (normalized.includes("..") || normalized.includes("\\")) return false;
  if (normalized.includes("://")) return false;
  return ALLOWED_PATHS.some(pattern => pattern.test(normalized));
}

/** Build the upstream URL, preserving the caller's query string. */
export function buildFintechUpstreamUrl(
  baseUrl: string,
  path: string,
  search = ""
): string {
  const base = baseUrl.trim().replace(/\/+$/, "");
  const root = base.endsWith(UPSTREAM_VERSION)
    ? base
    : `${base}${UPSTREAM_VERSION}`;
  const normalized = normalizeFintechPath(path);
  return `${root}${normalized}${search}`;
}
