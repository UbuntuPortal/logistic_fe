// Drop-in for `next-auth/react` in carrier tests:
//   vi.mock("next-auth/react", () => import("@/test-utils/next-auth-mock"));
// Tests mutate `sessionState` to change who is signed in.

import { vi } from "vitest";

export interface MockSession {
  user: {
    id: string;
    role: string;
    accessToken: string;
    carrierId: string | null;
  };
  error?: string;
}

export const sessionState: {
  status: "loading" | "authenticated" | "unauthenticated";
  data: MockSession | null;
} = { status: "authenticated", data: null };

export function setCarrierSession(
  over: Partial<MockSession["user"]> & { error?: string } = {}
) {
  const { error, ...user } = over;
  sessionState.status = "authenticated";
  sessionState.data = {
    user: {
      id: "u-1",
      role: "carrier",
      accessToken: "test-access-token",
      carrierId: "carrier-msc",
      ...user,
    },
    ...(error ? { error } : {}),
  };
}

export const getSession = vi.fn(async () => sessionState.data);
export const signOut = vi.fn(async () => undefined);
export const useSession = vi.fn(() => ({
  data: sessionState.data,
  status: sessionState.status,
}));
export const SessionProvider = ({ children }: { children: unknown }) =>
  children;
export const signIn = vi.fn(async () => ({ error: null, ok: true }));
