"use client";
// Wallet link state from the logistics auth service.
//
// `GET /auth/fintech/status/` is a logistics-auth route (bearer = logistics
// access token), so it uses `newAuthClient`, not the fintech client. It returns
// the link state only — no tokens and no KYC decision.

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { newAuthClient } from "@/lib/api/client";
import {
  extractFintech,
  parseFintechSession,
  toClientFintech,
} from "@/lib/fintech/session";
import { useFintechStore } from "@/lib/fintech/store";
import type { ClientFintechSession } from "@/lib/fintech/types";

export const FINTECH_STATUS_QUERY_KEY = ["fintech", "status"] as const;

async function fetchFintechStatus(): Promise<ClientFintechSession | null> {
  const response = await newAuthClient.get("/auth/fintech/status/");
  return toClientFintech(parseFintechSession(extractFintech(response.data)));
}

/**
 * Poll-free status query, plus a sync into the separate fintech store.
 * The status payload has no tokens, so an existing access token is kept
 * unless the backend reports the account as no longer linked.
 */
export function useFintechStatus() {
  const { status: authStatus } = useSession();
  const setSession = useFintechStore(state => state.setSession);

  const query = useQuery({
    queryKey: FINTECH_STATUS_QUERY_KEY,
    queryFn: fetchFintechStatus,
    enabled: authStatus === "authenticated",
    staleTime: 30 * 1000,
    retry: false,
  });

  useEffect(() => {
    if (!query.data) return;
    const current = useFintechStore.getState().session;
    setSession({
      ...query.data,
      hasCredentials: query.data.linked
        ? query.data.hasCredentials || current?.hasCredentials === true
        : false,
      onboardingStatus:
        query.data.onboardingStatus ?? current?.onboardingStatus ?? null,
    });
  }, [query.data, setSession]);

  return query;
}

/**
 * `POST /auth/fintech/resync/` — the "Retry linking" action. Throttled by the
 * backend at 20/hour; a 400 means the logistics password was wrong and a 502
 * carries provisioning diagnostics.
 */
export function useFintechResync() {
  const queryClient = useQueryClient();
  const setSession = useFintechStore(state => state.setSession);

  return useMutation({
    mutationFn: async (password: string) => {
      const response = await newAuthClient.post("/auth/fintech/resync/", {
        password,
      });
      return toClientFintech(
        parseFintechSession(extractFintech(response.data))
      );
    },
    onSuccess: data => {
      if (data) setSession(data);
      void queryClient.invalidateQueries({
        queryKey: FINTECH_STATUS_QUERY_KEY,
      });
    },
  });
}
