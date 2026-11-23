"use client";
// The fintech session lives here, not in the logistics auth store.
//
// - Access tokens are kept in memory only. Nothing is written to localStorage,
//   so a closed tab ends the browser-side session.
// - The refresh token never reaches this store; it stays in the NextAuth JWT.
// - `clearFintechSession` also works outside React, for the logout path and
//   the API client's 401 handler.

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { ClientFintechSession } from "@/lib/fintech/types";

interface FintechState {
  session: ClientFintechSession | null;
  setSession: (session: ClientFintechSession | null) => void;
  clear: () => void;
}

export const useFintechStore = create<FintechState>()(
  devtools(
    set => ({
      session: null,

      setSession: session => set({ session }, false, "fintech/setSession"),

      clear: () => set({ session: null }, false, "fintech/clear"),
    }),
    { name: "fintech-store" }
  )
);

/** Drop the browser-side fintech session (logout, failed refresh, 401). */
export function clearFintechSession() {
  useFintechStore.getState().clear();
}

/** The fintech access token, or `null` when there is no fintech session. */
export function getFintechAccessToken(): string | null {
  return useFintechStore.getState().session?.accessToken ?? null;
}
