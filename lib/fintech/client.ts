"use client";
// The only path to fintech-platform APIs.
//
// It is deliberately separate from `lib/api/client.ts` and
// `lib/logistics/api/client.ts`: the fintech bearer comes from the fintech
// store and a logistics token is never attached to these requests.
//
// Refresh: the fintech platform's refresh endpoint, request shape and response
// contract are not published yet (see FINTECH_INTEGRATION_PLAN.md). When they
// are, renew here behind a single in-flight promise so concurrent 401s share
// one refresh. Until then a 401 clears the fintech session and asks the user
// to sign in again, mirroring how the logistics session handles its own
// missing refresh route.

import { clearFintechSession, getFintechAccessToken } from "./store";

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
}

/** The configured fintech API root, or `null` while it is still unset. */
export function fintechApiBase(): string | null {
  const base = process.env.NEXT_PUBLIC_FINTECH_API_URL?.trim();
  return base ? base.replace(/\/+$/, "") : null;
}

export const isFintechConfigured = () => fintechApiBase() !== null;

function notifySessionExpired() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(FINTECH_SESSION_EXPIRED_EVENT));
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
  const base = fintechApiBase();
  if (!base) {
    throw new FintechApiError(
      0,
      "NOT_CONFIGURED",
      "The wallet service is not configured for this environment."
    );
  }

  const token = getFintechAccessToken();
  if (!token) {
    throw new FintechApiError(
      401,
      "SESSION_EXPIRED",
      "No wallet session. Sign in again to use the wallet."
    );
  }

  const { timeoutMs = 15000, signal, ...rest } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  signal?.addEventListener("abort", () => controller.abort());

  const headers: Record<string, string> = {
    Accept: "application/json",
    Authorization: `Bearer ${token}`,
  };
  if (rest.body !== undefined) headers["Content-Type"] = "application/json";

  try {
    const response = await fetch(
      `${base}${path.startsWith("/") ? path : `/${path}`}`,
      {
        method: rest.method ?? "GET",
        headers,
        signal: controller.signal,
        ...(rest.body === undefined ? {} : { body: JSON.stringify(rest.body) }),
      }
    );

    if (response.status === 401) {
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
        "REQUEST_FAILED",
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
