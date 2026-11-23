import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  FINTECH_SESSION_EXPIRED_EVENT,
  FintechApiError,
  fintechFetch,
} from "@/lib/fintech/client";
import { useFintechStore } from "@/lib/fintech/store";

const SESSION = {
  status: "SUCCESS" as const,
  linked: true,
  user: { id: "fintech-user", fullName: null, email: null },
  error: null,
  errorCode: null,
  linkedAt: null,
  lastAttemptAt: null,
  lastError: null,
  accessToken: "fintech-access",
};

beforeEach(() => {
  useFintechStore.getState().setSession(SESSION);
  process.env.NEXT_PUBLIC_FINTECH_API_URL = "https://fintech.test";
});

afterEach(() => {
  useFintechStore.getState().clear();
  delete process.env.NEXT_PUBLIC_FINTECH_API_URL;
  vi.unstubAllGlobals();
});

describe("fintech API client", () => {
  it("sends the fintech token, never a logistics token", async () => {
    const fetchMock = vi.fn<typeof fetch>(
      async () => new Response("{}", { status: 200 })
    );
    vi.stubGlobal("fetch", fetchMock);

    await fintechFetch("/wallets/me");

    const init = fetchMock.mock.calls[0]?.[1];
    const headers = init?.headers as Record<string, string>;
    expect(headers.Authorization).toBe("Bearer fintech-access");
  });

  it("reports an unconfigured environment without calling the network", async () => {
    delete process.env.NEXT_PUBLIC_FINTECH_API_URL;
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    await expect(fintechFetch("/wallets/me")).rejects.toMatchObject({
      code: "NOT_CONFIGURED",
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("needs a fintech session before calling the network", async () => {
    useFintechStore.getState().clear();
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    await expect(fintechFetch("/wallets/me")).rejects.toBeInstanceOf(
      FintechApiError
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("clears the fintech session and notifies on 401", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(null, { status: 401 }))
    );
    const onExpired = vi.fn();
    window.addEventListener(FINTECH_SESSION_EXPIRED_EVENT, onExpired);

    await expect(fintechFetch("/wallets/me")).rejects.toMatchObject({
      code: "SESSION_EXPIRED",
    });
    expect(useFintechStore.getState().session).toBeNull();
    expect(onExpired).toHaveBeenCalledTimes(1);

    window.removeEventListener(FINTECH_SESSION_EXPIRED_EVENT, onExpired);
  });

  it("surfaces non-auth failures without inventing data", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(null, { status: 502 }))
    );

    await expect(fintechFetch("/wallets/me")).rejects.toMatchObject({
      status: 502,
      code: "REQUEST_FAILED",
    });
  });
});
