// Parsing for the `data.fintech` object the logistics auth service returns on
// login. Kept pure and defensive so a malformed or missing fintech block can
// never break logistics sign-in.

import { accessTokenExpiry } from "@/lib/auth/session";
import {
  FINTECH_ERROR_CODES,
  type ClientFintechSession,
  type FintechErrorCode,
  type FintechSession,
  type FintechStatus,
} from "./types";

const STATUSES: FintechStatus[] = ["SUCCESS", "FAILED", "PENDING"];

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}

function normalizeStatus(value: unknown): FintechStatus {
  const raw = asString(value)?.toUpperCase();
  return STATUSES.find(status => status === raw) ?? "UNKNOWN";
}

function normalizeErrorCode(error: string | null): FintechErrorCode | null {
  if (!error) return null;
  const upper = error.toUpperCase();
  return FINTECH_ERROR_CODES.find(code => code === upper) ?? null;
}

/**
 * The fintech block sits at `data.fintech` on login. `GET /auth/fintech/status/`
 * returns the same object at `data.fintech` (and has been documented both with
 * and without the envelope), so accept either.
 */
export function extractFintech(payload: unknown): unknown {
  const root = asRecord(payload);
  if (!root) return null;
  const data = asRecord(root.data);
  return data?.fintech ?? root.fintech ?? null;
}

/**
 * Parse the SSO payload, or return `null` when the response has no fintech
 * block at all (an older backend, or a login that predates SSO).
 */
export function parseFintechSession(
  raw: unknown,
  now = Date.now()
): FintechSession | null {
  const record = asRecord(raw);
  if (!record) return null;

  const userRecord = asRecord(record.user);
  const userId = asString(userRecord?.id);
  const user = userId
    ? {
        id: userId,
        fullName: asString(userRecord?.full_name ?? userRecord?.fullName),
        email: asString(userRecord?.email),
      }
    : null;

  const status = normalizeStatus(record.status);
  const linked = record.linked === true;
  const error = asString(record.error);

  const accessToken = asString(record.accessToken);
  const refreshToken = asString(record.refreshToken);
  const credentials = accessToken
    ? {
        accessToken,
        refreshToken,
        accessTokenExpires: accessTokenExpiry(accessToken, now),
      }
    : null;

  return {
    status,
    linked,
    user,
    error,
    errorCode: normalizeErrorCode(error),
    linkedAt: asString(record.linked_at ?? record.linkedAt),
    lastAttemptAt: asString(record.last_attempt_at ?? record.lastAttemptAt),
    lastError: asString(record.last_error ?? record.lastError),
    credentials,
  };
}

/**
 * The browser-facing projection: no refresh token, and an access token only
 * when SSO actually issued one.
 */
export function toClientFintech(
  session: FintechSession | null | undefined
): ClientFintechSession | null {
  if (!session) return null;
  const { credentials, ...snapshot } = session;
  return {
    ...snapshot,
    accessToken: credentials?.accessToken ?? null,
  };
}
