"use client";
// The only path from the browser to fintech-platform APIs.
//
// Requests go to this app's `/api/fintech` proxy, which attaches the linked
// fintech access token server-side. No logistics token is ever sent to the
// bank, and no bank credential is present in the client bundle.
//
// Refresh: the fintech platform publishes `POST /auth/token/refresh`, but the
// SSO session does not expose its refresh token to this app yet. Until that is
// wired, a 401 clears the wallet session and asks the user to sign in again;
// their logistics session is untouched.

import { clearFintechSession } from "./store";
import { FINTECH_PROXY_PREFIX } from "./proxy";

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

function notifySessionExpired() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(FINTECH_SESSION_EXPIRED_EVENT));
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
  const { timeoutMs = 20000, signal, ...rest } = options;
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
