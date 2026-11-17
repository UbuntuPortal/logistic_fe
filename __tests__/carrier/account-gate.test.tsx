import { afterEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { mockApi, renderCarrier } from "@/test-utils/carrier";
import {
  sessionState,
  setCarrierSession,
  signOut,
} from "@/test-utils/next-auth-mock";
import { CarrierAccountGate } from "@/components/logistics/carrier/CarrierAccountGate";
import CarrierOverview from "@/components/logistics/carrier/CarrierOverview";

// FE-01 — the workspace requires a platform-assigned carrier_id.

vi.mock("next-auth/react", () => import("@/test-utils/next-auth-mock"));
afterEach(() => vi.unstubAllGlobals());

const gated = () => (
  <CarrierAccountGate>
    <div>workspace</div>
  </CarrierAccountGate>
);

describe("CarrierAccountGate", () => {
  it("renders the workspace for a linked carrier", () => {
    setCarrierSession();
    renderCarrier(gated());
    expect(screen.getByText("workspace")).toBeInTheDocument();
  });

  it("blocks an unlinked carrier with an explanation and no data calls", async () => {
    setCarrierSession({ carrierId: null });
    const api = mockApi({});
    renderCarrier(
      <CarrierAccountGate>
        <CarrierOverview />
      </CarrierAccountGate>
    );

    expect(
      screen.getByRole("heading", { name: /isn.t linked to a carrier/i })
    ).toBeInTheDocument();
    expect(screen.queryByText(/carrier operations/i)).not.toBeInTheDocument();
    expect(api.calls).toHaveLength(0);
  });

  it("offers no way to type or pick a carrier", () => {
    setCarrierSession({ carrierId: null });
    renderCarrier(gated());
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  });

  it("lets an unlinked carrier sign out", async () => {
    setCarrierSession({ carrierId: null });
    renderCarrier(gated());
    await userEvent.click(screen.getByRole("button", { name: /sign out/i }));
    expect(signOut).toHaveBeenCalledWith({ callbackUrl: "/login" });
  });

  it("shows a loading state while the session resolves", () => {
    setCarrierSession();
    sessionState.status = "loading";
    renderCarrier(gated());
    expect(screen.getByRole("status")).toHaveTextContent(
      /checking your session/i
    );
    expect(screen.queryByText("workspace")).not.toBeInTheDocument();
  });

  it("signs out when the session reports a failed token renewal", async () => {
    setCarrierSession({ error: "RefreshAccessTokenError" });
    renderCarrier(gated());
    expect(screen.queryByText("workspace")).not.toBeInTheDocument();
    await waitFor(() => expect(signOut).toHaveBeenCalledTimes(1));
    expect(signOut.mock.calls[0]).toEqual([
      { callbackUrl: expect.stringMatching(/^\/login\?callbackUrl=/) },
    ]);
  });
});
