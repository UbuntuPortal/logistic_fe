// Server-side fintech access-token refresh.
//
// The fintech refresh token lives only in the NextAuth JWT (never in the
// browser). This helper exchanges it at the bank's published refresh endpoint
// and returns an updated fintech session. It is invoked from the NextAuth `jwt`
// callback on an explicit wallet refresh, so NextAuth itself re-signs and
// persists the cookie — we never hand-roll the session cookie here.
//
// Rules honoured (PRD §9):
// - the fintech refresh token is sent ONLY to the fintech refresh endpoint;
// - a logistics token is never attached to a bank call;
// - on a failed/invalid refresh the credentials are dropped so the client is
//   asked to reauthenticate, while a transient network error keeps them.

import { accessTokenExpiry } from "@/lib/auth/session";
import { buildFintechUpstreamUrl } from "./proxy";
import type { FintechSession } from "./types";

/** Refresh endpoint on the Business Onboarding API (relative to /api/v1). */
const REFRESH_PATH = "/auth/token/refresh";

interface RefreshOutcome {
  session: FintechSession | null;
  /** True when a new access token was minted. */
  refreshed: boolean;
}

/**
 * Exchange the fintech refresh token for a fresh access token. Returns the
 * (possibly unchanged) session and whether a refresh actually happened.
 *
 * - No refresh token / no base URL: nothing to do, session returned unchanged.
 * - Bank rejects the refresh (401/400): credentials cleared so the wallet asks
 *   the user to reauthenticate through logistics SSO.
 * - Network/timeout failure: credentials kept so a later attempt can retry.
 */
export async function refreshFintechSession(
  fintech: FintechSession | null,
  timeoutMs = 10000
): Promise<RefreshOutcome> {
  const refreshToken = fintech?.credentials?.refreshToken;
  const baseUrl = process.env.FINTECH_API_BASE_URL?.trim();
  if (!fintech || !refreshToken || !baseUrl) {
    return { session: fintech, refreshed: false };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(
      buildFintechUpstreamUrl(baseUrl, REFRESH_PATH),
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ refresh: refreshToken }),
        signal: controller.signal,
        cache: "no-store",
      }
    );

    // An explicit rejection means the refresh token is invalid/expired. Drop
    // the credentials so the client clears the wallet session and reauthenticates.
    if (response.status === 401 || response.status === 400) {
      return {
        session: { ...fintech, credentials: null },
        refreshed: false,
      };
    }

    if (!response.ok) {
      // Other upstream errors are not proof the refresh token is bad; keep it.
      return { session: fintech, refreshed: false };
    }

    const body: unknown = await response.json().catch(() => null);
    const record =
      typeof body === "object" && body !== null
        ? (body as Record<string, unknown>)
        : null;
    const access =
      typeof record?.access === "string" && record.access
        ? record.access
        : typeof record?.accessToken === "string" && record.accessToken
          ? record.accessToken
          : null;

    if (!access) {
      // A 200 with no readable access token is not a usable refresh.
      return { session: fintech, refreshed: false };
    }

    // The bank may rotate the refresh token; prefer the returned one.
    const nextRefresh =
      typeof record?.refresh === "string" && record.refresh
        ? record.refresh
        : typeof record?.refreshToken === "string" && record.refreshToken
          ? record.refreshToken
          : refreshToken;

    return {
      session: {
        ...fintech,
        credentials: {
          accessToken: access,
          refreshToken: nextRefresh,
          accessTokenExpires: accessTokenExpiry(access),
        },
        error: null,
        errorCode: null,
      },
      refreshed: true,
    };
  } catch {
    // Network/timeout: keep the existing credentials so a retry can succeed.
    return { session: fintech, refreshed: false };
  } finally {
    clearTimeout(timer);
  }
}
