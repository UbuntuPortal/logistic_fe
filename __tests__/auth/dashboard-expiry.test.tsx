import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render } from "@testing-library/react";
import { signOut } from "next-auth/react";
import { sessionState, setCarrierSession } from "@/test-utils/next-auth-mock";
import DashboardLayout from "@/app/(dashboard)/layout";

// ADM-00: with no refresh endpoint, an expired or failed session ends with a
// sign-out (which revokes the refresh token server-side) and a return URL.

vi.mock("next-auth/react", () => import("@/test-utils/next-auth-mock"));

beforeEach(() => {
  vi.mocked(signOut).mockClear();
  window.history.pushState({}, "", "/admin/rates?status=pending");
});
afterEach(() => vi.useRealTimers());

const withExpiry = (ms: number, error?: string) => {
  setCarrierSession(error ? { error } : {});
  (sessionState.data!.user as Record<string, unknown>).accessTokenExpires =
    Date.now() + ms;
};

describe("dashboard session expiry", () => {
  it("signs out at the moment the access token expires, keeping the page", async () => {
    vi.useFakeTimers();
    withExpiry(5_000);
    render(<DashboardLayout>page</DashboardLayout>);
    expect(signOut).not.toHaveBeenCalled();
    await act(async () => {
      vi.advanceTimersByTime(5_001);
    });
    expect(signOut).toHaveBeenCalledTimes(1);
    expect(signOut).toHaveBeenCalledWith({
      callbackUrl: `/login?callbackUrl=${encodeURIComponent(
        "/admin/rates?status=pending"
      )}`,
    });
  });
});
