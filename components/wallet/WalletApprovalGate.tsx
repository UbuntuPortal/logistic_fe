"use client";

import type { ReactNode } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  useOnboardingStatus,
  useVertoOnboardingStatus,
} from "@/hooks/useFintechData";
import { getWalletOnboardingState } from "@/lib/fintech/onboarding";
import { useLogisticsBasePath } from "@/lib/logistics/useLogisticsBasePath";
import { SectionError, SectionLoading } from "./walletUi";
import { VerificationPanel } from "./VerificationPanel";

export function WalletApprovalGate({ children }: { children: ReactNode }) {
  const basePath = useLogisticsBasePath();
  const onboarding = useOnboardingStatus();
  const bankStatus = useVertoOnboardingStatus();

  if (onboarding.isLoading || (bankStatus.isLoading && !bankStatus.data)) {
    return <SectionLoading label="Checking business verification" />;
  }

  if (onboarding.isError || (bankStatus.isError && !bankStatus.data)) {
    return (
      <SectionError
        message="We couldn't confirm your wallet approval status. Financial services are unavailable until the bank's status can be checked."
        onRetry={() => {
          void onboarding.refetch();
          void bankStatus.refetch();
        }}
      />
    );
  }

  const state = getWalletOnboardingState(onboarding.data, bankStatus.data);
  if (state === "approved") return children;
  if (state === "required" || state === "in_progress" || state === "rejected") {
    return <VerificationPanel onboardingState={state} />;
  }

  if (state === "pending") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Verification is under review</CardTitle>
          <CardDescription>
            Your business documents have been submitted to Ubuntu Africa Trade
            Bank. Wallet services will be available when the review is complete.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" asChild>
            <Link href={`${basePath}/wallet/verification`}>
              View verification status
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <SectionError
      message="The bank returned an onboarding state we don't recognize. Wallet services are unavailable until verification can be confirmed."
      onRetry={() => {
        void onboarding.refetch();
        void bankStatus.refetch();
      }}
    />
  );
}
