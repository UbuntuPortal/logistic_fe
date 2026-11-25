"use client";
// Wallet data from the UATB Business Onboarding API, through the server proxy.
//
// Queries only run once the wallet is linked, so an unlinked account never
// generates 401 noise. Mutations invalidate exactly the queries they affect.

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";

import { fintechFetch } from "@/lib/fintech/client";
import { useFintechStore } from "@/lib/fintech/store";
import type {
  Company,
  KybDocument,
  KycDocumentType,
  OnboardingStatus,
  VertoOnboardingStatus,
  VertoPayment,
  VertoWallet,
  VertoWalletCreateInput,
  VertoWalletFundingMethod,
  VertoWalletTransfer,
  VertoWalletTransferCreateInput,
} from "@/lib/fintech/apiTypes";

export const fintechKeys = {
  wallets: ["fintech", "wallets"] as const,
  company: ["fintech", "company"] as const,
  onboarding: ["fintech", "onboarding"] as const,
  vertoStatus: ["fintech", "verto-status"] as const,
  kyb: ["fintech", "kyb"] as const,
  payments: ["fintech", "payments"] as const,
  transfers: ["fintech", "transfers"] as const,
  fundingMethods: (walletId: number) =>
    ["fintech", "funding-methods", walletId] as const,
};

function useWalletQueryEnabled(): boolean {
  const { status } = useSession();
  const canCallFintechApi = useFintechStore(
    state => state.session?.linked === true && state.session.hasCredentials
  );
  // The status endpoint can confirm an account link without issuing a fintech
  // token. Never call bank APIs from the shell on link state alone; WalletGate
  // will show the actionable reconnect/resync state instead.
  return status === "authenticated" && canCallFintechApi;
}

function useWalletQuery<T>(queryKey: readonly unknown[], path: string) {
  const enabled = useWalletQueryEnabled();
  return useQuery({
    queryKey,
    queryFn: () => fintechFetch<T>(path),
    enabled,
    staleTime: 30 * 1000,
    retry: false,
  });
}

export function useWallets() {
  return useWalletQuery<VertoWallet[]>(
    fintechKeys.wallets,
    "/wallet/verto/wallets/"
  );
}

export function useCompany() {
  return useWalletQuery<Company>(fintechKeys.company, "/company");
}

export function useOnboardingStatus() {
  return useWalletQuery<OnboardingStatus>(
    fintechKeys.onboarding,
    "/onboarding/status"
  );
}

export function useVertoOnboardingStatus() {
  const sessionStatus = useFintechStore(
    state => state.session?.onboardingStatus
  );
  const enabled = useWalletQueryEnabled();
  // Logistics includes this status in `data.fintech` at login. Use that value
  // without another request; only fall back to the bank API when login omitted
  // it, or when the user explicitly refreshes after changing KYB documents.
  const query = useQuery<VertoOnboardingStatus | null>({
    queryKey: fintechKeys.vertoStatus,
    queryFn: () => fintechFetch<VertoOnboardingStatus>("/verto/verto-status/"),
    enabled: enabled && !sessionStatus,
    initialData: sessionStatus ?? undefined,
    staleTime: Infinity,
    retry: false,
  });
  return { ...query, data: query.data ?? sessionStatus ?? undefined };
}

export function useKybDocuments() {
  return useWalletQuery<KybDocument[]>(fintechKeys.kyb, "/kyb/");
}

export function usePayments() {
  return useWalletQuery<VertoPayment[]>(
    fintechKeys.payments,
    "/payment/verto/payments/"
  );
}

export function useTransfers() {
  return useWalletQuery<VertoWalletTransfer[]>(
    fintechKeys.transfers,
    "/payment/verto/transfers/"
  );
}

export function useFundingMethods(
  vertoWalletId: number | null,
  autoCreate = false
) {
  const enabled = useWalletQueryEnabled();
  return useQuery({
    queryKey: [
      ...fintechKeys.fundingMethods(vertoWalletId ?? 0),
      autoCreate ? "auto-create" : "existing",
    ],
    queryFn: () =>
      fintechFetch<VertoWalletFundingMethod[]>(
        `/wallet/verto/wallets/${vertoWalletId}/funding-methods/${
          autoCreate ? "?autoCreate=true" : ""
        }`
      ),
    enabled: enabled && vertoWalletId !== null,
    staleTime: 60 * 1000,
    retry: false,
  });
}

export function useCreateWallet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: VertoWalletCreateInput) =>
      fintechFetch<VertoWallet>("/wallet/verto/wallets/create/", {
        method: "POST",
        body: input,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: fintechKeys.wallets });
      void queryClient.invalidateQueries({ queryKey: fintechKeys.onboarding });
    },
  });
}

export function useCreateTransfer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: VertoWalletTransferCreateInput) =>
      fintechFetch<VertoWalletTransfer>("/payment/verto/transfers/create/", {
        method: "POST",
        body: input,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: fintechKeys.transfers });
      void queryClient.invalidateQueries({ queryKey: fintechKeys.wallets });
    },
  });
}

export function useUploadKybDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      documentType,
      file,
    }: {
      documentType: KycDocumentType;
      file: File;
    }) => {
      const form = new FormData();
      form.append("document_type", documentType);
      form.append("file", file);
      return fintechFetch<KybDocument>("/kyb/upload", {
        method: "POST",
        body: form,
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: fintechKeys.kyb });
      void queryClient.invalidateQueries({ queryKey: fintechKeys.onboarding });
      void queryClient.fetchQuery({
        queryKey: fintechKeys.vertoStatus,
        queryFn: () =>
          fintechFetch<VertoOnboardingStatus>("/verto/verto-status/"),
        staleTime: 0,
      });
    },
  });
}
