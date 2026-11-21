import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { signOut } from "next-auth/react";
import { sessionState, setCarrierSession } from "@/test-utils/next-auth-mock";
import DashboardLayout from "@/app/(dashboard)/layout";

vi.mock("next-auth/react", () => import("@/test-utils/next-auth-mock"));

describe("dashboard valid session", () => {
  it("a valid session renders the page and does not sign out", () => {
    setCarrierSession();
    (sessionState.data!.user as Record<string, unknown>).accessTokenExpires =
      Date.now() + 60 * 60_000;
    render(<DashboardLayout>page body</DashboardLayout>);
    expect(screen.getByText("page body")).toBeInTheDocument();
    expect(signOut).not.toHaveBeenCalled();
  });
});
