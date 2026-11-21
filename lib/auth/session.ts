// Session rules from the admin FE guide (ADM-00), shared by every role.
//
// - Access tokens last 60 minutes. The auth service registers NO token-refresh
//   URL, so there is no silent renewal: at expiry the session is marked expired
//   and the user signs in again. (The old `/auth/refresh/` call hit a route that
//   does not exist.) If a refresh endpoint is deployed later, renew here.
// - Sign-out revokes the refresh token with `POST /auth/logout/`, so a 7-day
//   refresh token does not outlive the session.
// - Only the backend role `admin` is an admin. `ubuntu_admin` is the original
//   design's UI label and is never sent to, or accepted from, the API.

/** Set on the JWT/session once the access token has expired. */
export const SESSION_EXPIRED = "AccessTokenExpired";

/** Used only if the access token carries no readable `exp`. */
export const DEFAULT_ACCESS_TTL_MS = 60 * 60 * 1000;

const authBase = () => process.env.NEXT_PUBLIC_AUTH_API_URL ?? "";

/** Decode a JWT payload without verifying it (the server verifies). */
function jwtPayload(token: string): Record<string, unknown> | null {
  const part = token.split(".")[1];
  if (!part) return null;
  try {
    const b64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
}

/**
 * When the access token expires, in ms since epoch. Read from the token's own
 * `exp` claim so the client agrees with the server; a token without one falls
 * back to the documented 60 minutes.
 */
export function accessTokenExpiry(access: string, now = Date.now()): number {
  const exp = jwtPayload(access)?.exp;
  return typeof exp === "number" && exp > 0
    ? exp * 1000
    : now + DEFAULT_ACCESS_TTL_MS;
}

/**
 * Best-effort `POST /auth/logout/` with the refresh token. Never throws and
 * never logs a token: sign-out must complete locally even when the auth
 * service is down. The bearer header is sent only while the access token is
 * still valid; an expired one would only earn a 401.
 */
export async function revokeRefreshToken(
  token:
    | {
        refreshToken?: unknown;
        accessToken?: unknown;
        accessTokenExpires?: unknown;
      }
    | null
    | undefined,
  timeoutMs = 5000
): Promise<boolean> {
  const refresh = token?.refreshToken;
  if (typeof refresh !== "string" || !refresh) return false;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  const access = token?.accessToken;
  const expires = Number(token?.accessTokenExpires ?? 0);
  if (typeof access === "string" && access && Date.now() < expires)
    headers.Authorization = `Bearer ${access}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(`${authBase()}/auth/logout/`, {
      method: "POST",
      headers,
      body: JSON.stringify({ refresh }),
      signal: controller.signal,
    });
    return resp.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * The backend role → home route. Only the API's own role strings are mapped;
 * an unknown role goes nowhere rather than to a guess.
 */
export const HOME_FOR_ROLE: Record<string, string> = {
  beneficial_cargo_owner: "/bco",
  logistics_service_provider: "/lsp",
  freight_forwarder: "/ff",
  carrier: "/carrier",
  admin: "/admin",
};

/**
 * Accept a post-login redirect only if it stays inside this app: a path that
 * starts with a single "/". Blocks `https://evil.test`, `//evil.test` and
 * `/\evil.test` (which browsers treat as protocol-relative).
 */
export function safeCallbackUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let url: string;
  try {
    url = decodeURIComponent(raw);
  } catch {
    return null;
  }
  if (!url.startsWith("/") || url.startsWith("//") || url.startsWith("/\\"))
    return null;
  return url;
}
