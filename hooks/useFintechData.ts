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
  VertoFxQuote,
  VertoFxQuoteInput,
  VertoFxTrade,
  VertoFxTradeCreateInput,
  VertoPaymentCreateInput,
  VertoPurposeCode,
  VertoOnboardingStatus,
  VertoPayment,
  VertoRecipient,
  VertoRecipientCreateInput,
  VertoRecipientPage,
  VertoWallet,
  VertoWalletCreateInput,
  VertoWalletFundingMethod,
  VertoWalletTransfer,
  VertoWalletTransferCreateInput,
} from "@/lib/fintech/apiTypes";

export const fintechKeys = {
  wallets: ["fintech", "wallets"] as const,
  walletDetail: (vertoWalletId: number) =>
    ["fintech", "wallet-detail", vertoWalletId] as const,
  company: ["fintech", "company"] as const,
  onboarding: ["fintech", "onboarding"] as const,
  vertoStatus: ["fintech", "verto-status"] as const,
  kyb: ["fintech", "kyb"] as const,
  payments: ["fintech", "payments"] as const,
  recipients: ["fintech", "recipients"] as const,
  purposeCodes: (currency: string, type: string) =>
    ["fintech", "purpose-codes", currency, type] as const,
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

export function useWalletDetail(vertoWalletId: number | null) {
  const enabled = useWalletQueryEnabled();
  return useQuery({
    queryKey: fintechKeys.walletDetail(vertoWalletId ?? 0),
    queryFn: () =>
      fintechFetch<VertoWallet>(`/wallet/verto/wallets/${vertoWalletId}/`),
    enabled: enabled && vertoWalletId !== null && vertoWalletId > 0,
    staleTime: 30 * 1000,
    retry: false,
  });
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

export function useRecipients() {
  return useWalletQuery<VertoRecipientPage>(
    fintechKeys.recipients,
    "/payment/verto/recipients/?limit=100&skip=0"
  );
}

export function usePurposeCodes(currency: string, type: "LOCAL" | "GLOBAL") {
  const enabled = useWalletQueryEnabled();
  return useQuery({
    queryKey: fintechKeys.purposeCodes(currency, type),
    queryFn: () =>
      fintechFetch<VertoPurposeCode[]>(
        `/payment/verto/purpose-codes/?currency=${encodeURIComponent(currency)}&type=${type}&purpose=true`
      ),
    enabled: enabled && Boolean(currency),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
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
      void queryClient.invalidateQueries({
        queryKey: ["fintech", "wallet-detail"],
      });
    },
  });
}

export function useCreatePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: VertoPaymentCreateInput) =>
      fintechFetch<VertoPayment>("/payment/verto/payments/create/", {
        method: "POST",
        body: input,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: fintechKeys.payments });
      void queryClient.invalidateQueries({ queryKey: fintechKeys.wallets });
      void queryClient.invalidateQueries({
        queryKey: ["fintech", "wallet-detail"],
      });
    },
  });
}

export function useCreateRecipient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: VertoRecipientCreateInput) =>
      fintechFetch<VertoRecipient>("/payment/verto/recipients/", {
        method: "POST",
        body: input,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: fintechKeys.recipients });
    },
  });
}

export function useGetFxQuote() {
  return useMutation({
    mutationFn: (input: VertoFxQuoteInput) =>
      fintechFetch<VertoFxQuote>("/payment/verto/fx/quote/", {
        method: "POST",
        body: input,
      }),
  });
}

export function useCreateFxTrade() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: VertoFxTradeCreateInput) =>
      fintechFetch<VertoFxTrade>("/payment/verto/fx/payments/", {
        method: "POST",
        body: input,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: fintechKeys.wallets });
      void queryClient.invalidateQueries({
        queryKey: ["fintech", "wallet-detail"],
      });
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
