import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  FINTECH_SESSION_EXPIRED_EVENT,
  fintechFetch,
} from "@/lib/fintech/client";
import { useFintechStore } from "@/lib/fintech/store";
import type { ClientFintechSession } from "@/lib/fintech/types";

vi.mock("next-auth/react", () => ({
  getCsrfToken: vi.fn(async () => "csrf-token"),
}));

const PROXY_URL = "/api/fintech/wallet/verto/wallets/";
const SESSION_URL = "/api/auth/session";

function clientSession(hasCredentials: boolean): ClientFintechSession {
  return {
    status: "SUCCESS",
    linked: true,
    user: { id: "fintech-user", fullName: null, email: null },
    error: null,
    errorCode: null,
    linkedAt: null,
    lastAttemptAt: null,
    lastError: null,
    hasCredentials,
  };
}

beforeEach(() => {
  useFintechStore.getState().setSession(clientSession(true));
});

afterEach(() => {
  useFintechStore.getState().clear();
  vi.unstubAllGlobals();
});

describe("fintech client refresh on 401", () => {
  it("refreshes once and retries the original request", async () => {
    let proxyHits = 0;
    const fetchMock = vi.fn<typeof fetch>(async input => {
      const url = String(input);
      if (url === SESSION_URL) {
        return new Response(JSON.stringify({ fintech: clientSession(true) }), {
          status: 200,
        });
      }
      proxyHits += 1;
      // First proxy call 401s; the retry (after refresh) succeeds.
      return proxyHits <= 1
        ? new Response(null, { status: 401 })
        : new Response("[]", { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await fintechFetch(PROXY_URL);

    expect(result).toEqual([]);
    const sessionCalls = fetchMock.mock.calls.filter(
      ([u]) => String(u) === SESSION_URL
    );
    expect(sessionCalls).toHaveLength(1);
    expect(useFintechStore.getState().session?.hasCredentials).toBe(true);
  });

  it("clears the session and notifies when refresh yields no token", async () => {
    const fetchMock = vi.fn<typeof fetch>(async input => {
      const url = String(input);
      if (url === SESSION_URL) {
        return new Response(JSON.stringify({ fintech: clientSession(false) }), {
          status: 200,
        });
      }
      return new Response(null, { status: 401 });
    });
    vi.stubGlobal("fetch", fetchMock);
    const onExpired = vi.fn();
    window.addEventListener(FINTECH_SESSION_EXPIRED_EVENT, onExpired);

    await expect(fintechFetch(PROXY_URL)).rejects.toMatchObject({
      code: "SESSION_EXPIRED",
    });
    expect(useFintechStore.getState().session).toBeNull();
    expect(onExpired).toHaveBeenCalledTimes(1);

    window.removeEventListener(FINTECH_SESSION_EXPIRED_EVENT, onExpired);
  });

  it("coordinates concurrent 401s into a single refresh", async () => {
    let proxyHits = 0;
    const fetchMock = vi.fn<typeof fetch>(async input => {
      const url = String(input);
      if (url === SESSION_URL) {
        return new Response(JSON.stringify({ fintech: clientSession(true) }), {
          status: 200,
        });
      }
      proxyHits += 1;
      // The first two proxy calls (the concurrent originals) 401; retries pass.
      return proxyHits <= 2
        ? new Response(null, { status: 401 })
        : new Response("[]", { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const [a, b] = await Promise.all([
      fintechFetch(PROXY_URL),
      fintechFetch(PROXY_URL),
    ]);

    expect(a).toEqual([]);
    expect(b).toEqual([]);
    const sessionCalls = fetchMock.mock.calls.filter(
      ([u]) => String(u) === SESSION_URL
    );
    expect(sessionCalls).toHaveLength(1);
  });
});
