import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { signOut } from "next-auth/react";
import { sessionState, setCarrierSession } from "@/test-utils/next-auth-mock";
import DashboardLayout from "@/app/(dashboard)/layout";

// Separate file: the sign-out guard in the API client fires once per page
// load, so each scenario needs a fresh module.

vi.mock("next-auth/react", () => import("@/test-utils/next-auth-mock"));

describe("dashboard session error", () => {
  it("a session the server marked expired signs out immediately", () => {
    setCarrierSession({ error: "AccessTokenExpired" });
    (sessionState.data!.user as Record<string, unknown>).accessTokenExpires =
      Date.now() + 60 * 60_000;
    render(<DashboardLayout>page</DashboardLayout>);
    expect(signOut).toHaveBeenCalledTimes(1);
  });
});
