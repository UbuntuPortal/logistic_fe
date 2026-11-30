// Shapes returned by the logistics auth service for the embedded fintech
// (Wallet) SSO. These mirror the backend contract, not a fintech API schema:
// the fintech platform's own routes are not published to this frontend yet.
//
// `status` and `linked` describe SSO/account linking only. They are **not** a
// KYC decision — see FINTECH_INTEGRATION_PLAN.md.

import type { VertoOnboardingStatus } from "./apiTypes";

/** SSO link state, as returned in `data.fintech.status`. */
export type FintechStatus = "SUCCESS" | "FAILED" | "PENDING" | "UNKNOWN";

/** `data.fintech.error` values the backend branches on. */
export const FINTECH_ERROR_CODES = [
  "INTEGRATION_DISABLED",
  "UNAVAILABLE",
  "REGISTRATION_REJECTED",
  "ACCOUNT_LINK_CONFLICT",
  "AUTHENTICATION_FAILED",
  "INVALID_RESPONSE",
  "MISSING_CREDENTIALS",
] as const;

export type FintechErrorCode = (typeof FINTECH_ERROR_CODES)[number];

/** The fintech identity linked to the logistics user (different id space). */
export interface FintechUser {
  id: string;
  fullName: string | null;
  email: string | null;
}

/** Non-secret fintech link and onboarding data surfaced to the browser. */
export interface FintechSnapshot {
  status: FintechStatus;
  linked: boolean;
  user: FintechUser | null;
  /** Raw `error` value, which may be an unmapped string. */
  error: string | null;
  /** `error` narrowed to a known branchable code, when it is one. */
  errorCode: FintechErrorCode | null;
  linkedAt: string | null;
  lastAttemptAt: string | null;
  lastError: string | null;
  /** Best-effort Verto verification status fetched during logistics login. */
  onboardingStatus?: VertoOnboardingStatus | null;
}

/** Fintech tokens plus their access-token expiry (ms since epoch). */
export interface FintechCredentials {
  accessToken: string;
  refreshToken: string | null;
  accessTokenExpires: number;
}

/** Server-side view: the snapshot plus credentials, held in the NextAuth JWT. */
export interface FintechSession extends FintechSnapshot {
  credentials: FintechCredentials | null;
}

/** The browser-facing projection stored in the separate fintech store. */
export interface ClientFintechSession extends FintechSnapshot {
  /** A boolean only; fintech credentials stay inside the encrypted auth cookie. */
  hasCredentials: boolean;
}
