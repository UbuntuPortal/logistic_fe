// Parsing for the `data.fintech` object the logistics auth service returns on
// login. Kept pure and defensive so a malformed or missing fintech block can
// never break logistics sign-in.

import { accessTokenExpiry } from "@/lib/auth/session";
import type { VertoOnboardingStatus } from "./apiTypes";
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

function firstString(...values: unknown[]): string | null {
  for (const value of values) {
    const found = asString(value);
    if (found) return found;
  }
  return null;
}

function parseOnboardingStatus(value: unknown): VertoOnboardingStatus | null {
  const record = asRecord(value);
  if (!record) return null;
  const companyStatus = asString(record.company_status ?? record.companyStatus);
  const linkedStatus = asString(record.linked_status ?? record.linkedStatus);
  if (!companyStatus || !linkedStatus) return null;

  return {
    company_status: companyStatus,
    linked_status: linkedStatus,
    next_step: asString(record.next_step ?? record.nextStep) ?? "UNKNOWN",
  };
}

export interface LogisticsLoginData {
  user: Record<string, unknown> | null;
  accessToken: string | null;
  refreshToken: string | null;
}

/**
 * Read logistics credentials from both auth response shapes currently used by
 * the integration: legacy top-level `access`/`refresh`, and the documented
 * `data.logistics.accessToken`/`refreshToken` envelope.
 */
export function extractLogisticsLoginData(
  payload: unknown
): LogisticsLoginData {
  const root = asRecord(payload);
  const data = asRecord(root?.data);
  const logistics = asRecord(data?.logistics) ?? asRecord(root?.logistics);
  const nestedCredentials =
    asRecord(logistics?.tokens) ?? asRecord(logistics?.credentials);
  const user =
    asRecord(logistics?.user) ?? asRecord(data?.user) ?? asRecord(root?.user);

  return {
    user,
    accessToken: firstString(
      logistics?.accessToken,
      logistics?.access_token,
      logistics?.access,
      nestedCredentials?.accessToken,
      nestedCredentials?.access_token,
      nestedCredentials?.access,
      data?.access,
      root?.access
    ),
    refreshToken: firstString(
      logistics?.refreshToken,
      logistics?.refresh_token,
      logistics?.refresh,
      nestedCredentials?.refreshToken,
      nestedCredentials?.refresh_token,
      nestedCredentials?.refresh,
      data?.refresh,
      root?.refresh
    ),
  };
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
  const onboardingStatus = parseOnboardingStatus(
    record.onboardingStatus ??
      record.onboarding_status ??
      record.vertoStatus ??
      record.verto_status
  );

  // The SSO block has been documented with both camelCase and snake_case
  // token keys, and with the pair nested under `tokens` / `credentials`.
  // Accept every spelling so a naming difference cannot silently drop the
  // wallet session (which would leave a linked account with no usable token).
  const tokens =
    asRecord(record.tokens) ??
    asRecord(record.credentials) ??
    asRecord(record.auth) ??
    asRecord(record.session) ??
    asRecord(record.sso);
  const accessToken = firstString(
    record.accessToken,
    record.access_token,
    record.access,
    record.token,
    record.jwt,
    record.bearer,
    tokens?.accessToken,
    tokens?.access_token,
    tokens?.access,
    tokens?.token,
    tokens?.jwt
  );
  const refreshToken = firstString(
    record.refreshToken,
    record.refresh_token,
    record.refresh,
    tokens?.refreshToken,
    tokens?.refresh_token,
    tokens?.refresh
  );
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
    ...(onboardingStatus ? { onboardingStatus } : {}),
    credentials,
  };
}

/**
 * Browser-facing projection with no fintech credentials. A boolean indicates
 * whether the server has a usable credential for proxy requests.
 */
export function toClientFintech(
  session: FintechSession | null | undefined
): ClientFintechSession | null {
  if (!session) return null;
  const { credentials, ...snapshot } = session;
  return {
    ...snapshot,
    hasCredentials: Boolean(credentials?.accessToken),
  };
}
