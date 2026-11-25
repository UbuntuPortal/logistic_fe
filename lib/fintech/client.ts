"use client";
// The only path from the browser to fintech-platform APIs.
//
// Requests go to this app's `/api/fintech` proxy, which attaches the linked
// fintech access token server-side. No logistics token is ever sent to the
// bank, and no bank credential is present in the client bundle.
//
// Refresh: the fintech refresh token is held server-side in the NextAuth JWT.
// On a 401 this client asks NextAuth to refresh it (single-flight, so concurrent
// requests share one refresh), then retries the original call once. Only if the
// refresh cannot produce a usable token is the wallet session cleared and the
// user asked to sign in again; their logistics session is untouched.

import { getCsrfToken } from "next-auth/react";
import { clearFintechSession, useFintechStore } from "./store";
import { FINTECH_PROXY_PREFIX } from "./proxy";
import type { ClientFintechSession } from "./types";

export type FintechApiErrorCode =
  | "NOT_CONFIGURED"
  | "SESSION_EXPIRED"
  | "REQUEST_FAILED";

export class FintechApiError extends Error {
  status: number;
  code: FintechApiErrorCode;

  constructor(status: number, code: FintechApiErrorCode, message: string) {
    super(message);
    this.name = "FintechApiError";
    this.status = status;
    this.code = code;
  }
}

/** Fired on the window when a fintech call returns 401. */
export const FINTECH_SESSION_EXPIRED_EVENT = "fintech:session-expired";

interface FintechRequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  timeoutMs?: number;
  signal?: AbortSignal;
  /** Internal: set false on the post-refresh retry so a 401 cannot loop. */
  allowRefresh?: boolean;
}

function notifySessionExpired() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(FINTECH_SESSION_EXPIRED_EVENT));
}

// Single-flight refresh: concurrent 401s share one NextAuth update call, which
// runs the server-side fintech refresh and re-signs the session cookie.
let refreshInFlight: Promise<boolean> | null = null;

async function runFintechRefresh(): Promise<boolean> {
  try {
    const csrfToken = await getCsrfToken();
    const response = await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ csrfToken, data: { refreshFintech: true } }),
    });
    if (!response.ok) return false;
    const session: { fintech?: ClientFintechSession | null } | null =
      await response.json().catch(() => null);
    const fintech = session?.fintech ?? null;
    if (fintech?.hasCredentials) {
      // Sync the separate wallet store so gated queries re-enable immediately.
      useFintechStore.getState().setSession(fintech);
    }
    return fintech?.hasCredentials === true;
  } catch {
    return false;
  }
}

/** Coordinate one refresh across concurrent callers; resolve if credentials remain valid. */
function refreshFintechAccessToken(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = runFintechRefresh().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

/** Pull a readable message out of the proxy / upstream error envelope. */
function errorMessage(body: unknown): string | null {
  if (!body || typeof body !== "object") return null;
  const record = body as Record<string, unknown>;
  const error = record.error;
  if (error && typeof error === "object") {
    const message = (error as Record<string, unknown>).message;
    if (typeof message === "string" && message.trim()) return message;
  }
  if (typeof record.detail === "string") return record.detail;
  if (typeof record.message === "string") return record.message;
  return null;
}

/**
 * Authenticated fintech request. Throws `FintechApiError` for the caller to
 * branch on; it never falls back to sample data, because wallet balances must
 * never be invented.
 */
export async function fintechFetch<T>(
  path: string,
  options: FintechRequestOptions = {}
): Promise<T> {
  const { timeoutMs = 20000, signal, allowRefresh = true, ...rest } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  signal?.addEventListener("abort", () => controller.abort());

  const isFormData =
    typeof FormData !== "undefined" && rest.body instanceof FormData;

  const headers: Record<string, string> = { Accept: "application/json" };
  if (rest.body !== undefined && !isFormData) {
    headers["Content-Type"] = "application/json";
  }

  const url = `${FINTECH_PROXY_PREFIX}${path.startsWith("/") ? path : `/${path}`}`;

  try {
    const response = await fetch(url, {
      method: rest.method ?? "GET",
      headers,
      signal: controller.signal,
      ...(rest.body === undefined
        ? {}
        : {
            body: isFormData
              ? (rest.body as FormData)
              : JSON.stringify(rest.body),
          }),
    });

    if (response.status === 401) {
      // Try one coordinated refresh, then retry the original request. The
      // refresh re-signs the session cookie, so the retry carries the new token.
      if (allowRefresh) {
        const renewed = await refreshFintechAccessToken();
        if (renewed) {
          return fintechFetch<T>(path, { ...options, allowRefresh: false });
        }
      }
      clearFintechSession();
      notifySessionExpired();
      throw new FintechApiError(
        401,
        "SESSION_EXPIRED",
        "Your wallet session has expired. Sign in again to continue."
      );
    }

    if (response.status === 204) return undefined as T;

    const body = await response.json().catch(() => null);
    if (!response.ok) {
      throw new FintechApiError(
        response.status,
        response.status === 503 ? "NOT_CONFIGURED" : "REQUEST_FAILED",
        errorMessage(body) ??
          "The wallet service could not complete this request."
      );
    }
    return body as T;
  } catch (error) {
    if (error instanceof FintechApiError) throw error;
    throw new FintechApiError(
      0,
      "REQUEST_FAILED",
      "Could not reach the wallet service. Check your connection and retry."
    );
  } finally {
    clearTimeout(timer);
  }
}
