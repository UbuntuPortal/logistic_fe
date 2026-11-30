import { describe, expect, it } from "vitest";
import { getWalletOnboardingState } from "@/lib/fintech/onboarding";
import type {
  OnboardingStatus,
  VertoOnboardingStatus,
} from "@/lib/fintech/apiTypes";

const baseOnboarding: OnboardingStatus = {
  current_step: "start",
  company_completed: false,
  documents_completed: false,
  submitted: false,
  submitted_at: null,
};

const baseBankStatus: VertoOnboardingStatus = {
  company_status: "NOT_STARTED",
  linked_status: "LINKED",
  next_step: "COMPANY_DETAILS",
};

describe("wallet onboarding state", () => {
  it("requires onboarding when no business steps are complete", () => {
    expect(getWalletOnboardingState(baseOnboarding, baseBankStatus)).toBe(
      "required"
    );
  });

  it("shows an incomplete application as in progress", () => {
    expect(
      getWalletOnboardingState(
        { ...baseOnboarding, company_completed: true },
        baseBankStatus
      )
    ).toBe("in_progress");
  });

  it("uses submitted and bank review status for pending applications", () => {
    expect(
      getWalletOnboardingState(
        { ...baseOnboarding, submitted: true },
        baseBankStatus
      )
    ).toBe("pending");
    expect(
      getWalletOnboardingState(baseOnboarding, {
        ...baseBankStatus,
        company_status: "UNDER_REVIEW",
      })
    ).toBe("pending");
  });

  it("recognizes explicit approval and rejection from bank company status", () => {
    expect(
      getWalletOnboardingState(baseOnboarding, {
        ...baseBankStatus,
        company_status: "APPROVED",
      })
    ).toBe("approved");
    expect(
      getWalletOnboardingState(baseOnboarding, {
        ...baseBankStatus,
        company_status: "REJECTED",
      })
    ).toBe("rejected");
  });

  it("fails closed for a status the frontend does not recognize", () => {
    expect(
      getWalletOnboardingState(baseOnboarding, {
        ...baseBankStatus,
        company_status: "UNRECOGNIZED",
      })
    ).toBe("unknown");
    expect(getWalletOnboardingState(baseOnboarding, null)).toBe("unknown");
  });
});
