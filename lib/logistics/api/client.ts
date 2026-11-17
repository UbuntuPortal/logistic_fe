"use client";
// Single place every logistics platform call goes through.
//
// Two behaviours the ported UI depends on:
//  1. Bearer auth, taken from the next-auth session so it matches every other
//     call the app makes (see `lib/api/client.ts`).
//  2. Sample fallback. If the endpoint is missing, the caller is unauthenticated,
//     or the request times out, we return the seed data with `sample: true`
//     instead of throwing — so a page always renders something and the
//     SampleDataBanner can explain why.

import { getSession, signOut } from "next-auth/react";
import type { ApiErrorBody } from "./contracts";

const LOGISTICS_API = `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api`;

export interface RemoteResult<T> {
  data: T;
  sample: boolean;
}

export class LogisticsApiError extends Error {
  status: number;
  fields: Record<string, string[]>;

  constructor(status: number, body: ApiErrorBody | null, fallback: string) {
    const fields: Record<string, string[]> = {};
    let message = body?.detail || fallback;
    if (body) {
      for (const [key, value] of Object.entries(body)) {
        if (key === "detail" || typeof value === "string") continue;
        if (Array.isArray(value)) {
          fields[key] = value;
          message = `${key}: ${value.join(" ")}`;
        }
      }
    }
    super(message);
    this.name = "LogisticsApiError";
    this.status = status;
    this.fields = fields;
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  /** Send this instead of the session token. */
  token?: string | undefined;
  timeoutMs?: number;
  signal?: AbortSignal;
}

/** True for a 401: the session is gone and the user must sign in again. */
export const isUnauthorized = (err: unknown) =>
  err instanceof LogisticsApiError && err.status === 401;

/** True for a 403: signed in, but not allowed (e.g. carrier not yet linked). */
export const isForbidden = (err: unknown) =>
  err instanceof LogisticsApiError && err.status === 403;

let signingOut = false;
/**
 * The platform has no refresh endpoint (guide §1.2), so a 401 means the
 * session is over. Send the user to sign in once, returning them here after.
 */
export function handleUnauthorized() {
  if (signingOut || typeof window === "undefined") return;
  signingOut = true;
  const back = window.location.pathname + window.location.search;
  void signOut({
    callbackUrl: `/login?callbackUrl=${encodeURIComponent(back)}`,
  });
}

/**
 * GET that throws instead of degrading. Used by the carrier workspace, where a
 * failure must be visible and recoverable rather than replaced by seed data.
 * A 401 also triggers sign-out.
 */
export async function fetchStrict<T>(
  endpoint: string,
  fallbackMessage: string,
  init: Omit<RequestOptions, "body" | "method"> = {}
): Promise<T> {
  const { timeoutMs = 15000, ...rest } = init;
  const session = await getSession();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  // Let a React Query cancellation abort the request too.
  rest.signal?.addEventListener("abort", () => controller.abort());
  let resp: Response;
  try {
    resp = await fetch(`${LOGISTICS_API}${endpoint}`, {
      method: "GET",
      signal: controller.signal,
      headers: buildHeaders(rest.token, session?.user?.accessToken),
    });
  } catch {
    throw new LogisticsApiError(
      0,
      null,
      "Could not reach the logistics platform. Check your connection and retry."
    );
  } finally {
    clearTimeout(timer);
  }
  const json = await resp.json().catch(() => null);
  if (!resp.ok) {
    if (resp.status === 401) handleUnauthorized();
    throw new LogisticsApiError(resp.status, json, fallbackMessage);
  }
  return json as T;
}

/** GET that degrades to seed data instead of throwing. */
export async function fetchRemote<T>(
  endpoint: string,
  fallback: T,
  init: RequestOptions & { method?: "GET" } = {}
): Promise<RemoteResult<T>> {
  const { timeoutMs = 5000, ...rest } = init;
  try {
    const session = await getSession();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const resp = await fetch(`${LOGISTICS_API}${endpoint}`, {
      method: rest.method ?? "GET",
      signal: rest.signal ?? controller.signal,
      headers: buildHeaders(rest.token, session?.user?.accessToken),
      ...(rest.body === undefined ? {} : { body: JSON.stringify(rest.body) }),
    });
    clearTimeout(timer);

    if (!resp.ok) return { data: fallback, sample: true };
    if (resp.status === 204) return { data: fallback, sample: true };
    return {
      data: (await resp.json().catch(() => fallback)) as T,
      sample: false,
    };
  } catch {
    return { data: fallback, sample: true };
  }
}

/** Mutation that surfaces platform validation errors to the caller. */
export async function fetchMutation<T>(
  endpoint: string,
  fallbackMessage: string,
  init: RequestOptions = {}
): Promise<T> {
  const { timeoutMs = 15000, ...rest } = init;
  const session = await getSession();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(`${LOGISTICS_API}${endpoint}`, {
      method: rest.method ?? "POST",
      signal: rest.signal ?? controller.signal,
      headers: buildHeaders(rest.token, session?.user?.accessToken),
      ...(rest.body === undefined ? {} : { body: JSON.stringify(rest.body) }),
    });
    if (resp.status === 204) return undefined as T;
    const json = await resp.json().catch(() => null);
    if (!resp.ok) {
      if (resp.status === 401) handleUnauthorized();
      throw new LogisticsApiError(resp.status, json, fallbackMessage);
    }
    return json as T;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Multipart upload. The booking-document endpoints have no file input, so
 * uploads go to the platform's TradeDocument resource instead.
 */
export async function fetchUpload<T>(
  endpoint: string,
  form: FormData,
  fallbackMessage: string,
  token?: string
): Promise<T> {
  const session = await getSession();
  const resp = await fetch(`${LOGISTICS_API}${endpoint}`, {
    method: "POST",
    // Content-Type must be left unset so the browser sets the multipart boundary.
    headers: buildHeaders(token ?? session?.user?.accessToken, undefined, true),
    body: form,
  });
  const json = await resp.json().catch(() => null);
  if (!resp.ok) throw new LogisticsApiError(resp.status, json, fallbackMessage);
  return json as T;
}

function buildHeaders(
  token: string | undefined,
  fallbackToken: string | undefined,
  json = true
): Record<string, string> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (json) headers["Content-Type"] = "application/json";
  const bearer = token ?? fallbackToken;
  if (bearer) headers.Authorization = `Bearer ${bearer}`;
  return headers;
}

export const logisticsApiBase = LOGISTICS_API;
