import type { OnboardingStatus, VertoOnboardingStatus } from "./apiTypes";

export type WalletOnboardingState =
  | "required"
  | "in_progress"
  | "pending"
  | "approved"
  | "rejected"
  | "unknown";

function normalizeStatus(value: string | null | undefined): string {
  return (value ?? "")
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");
}

function matchesStatus(value: string, statuses: readonly string[]): boolean {
  return statuses.some(
    status => value === status || value.endsWith(`_${status}`)
  );
}

/**
 * Classify only the business-onboarding API's own state fields. The logistics
 * fintech SSO status is deliberately not accepted here: linking is not KYC.
 */
export function getWalletOnboardingState(
  onboarding: OnboardingStatus | null | undefined,
  bankStatus: VertoOnboardingStatus | null | undefined
): WalletOnboardingState {
  if (!onboarding || !bankStatus) return "unknown";

  const companyStatus = normalizeStatus(bankStatus.company_status);
  if (matchesStatus(companyStatus, ["REJECTED", "DECLINED"])) return "rejected";
  if (matchesStatus(companyStatus, ["APPROVED", "ACTIVE", "VERIFIED"])) {
    return "approved";
  }
  if (
    onboarding.submitted ||
    matchesStatus(companyStatus, [
      "PENDING",
      "SUBMITTED",
      "IN_REVIEW",
      "UNDER_REVIEW",
      "AWAITING_APPROVAL",
    ])
  ) {
    return "pending";
  }

  if (onboarding.company_completed || onboarding.documents_completed) {
    return "in_progress";
  }

  if (matchesStatus(companyStatus, ["NOT_STARTED", "NOT_SUBMITTED"])) {
    return "required";
  }

  const currentStep = normalizeStatus(onboarding.current_step);
  if (
    currentStep &&
    !["START", "STARTED", "NOT_STARTED"].includes(currentStep)
  ) {
    return "in_progress";
  }
  return companyStatus === "" ? "required" : "unknown";
}
