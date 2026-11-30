import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { refreshFintechSession } from "@/lib/fintech/refresh";
import type { FintechSession } from "@/lib/fintech/types";

const baseSession: FintechSession = {
  status: "SUCCESS",
  linked: true,
  user: { id: "fintech-user", fullName: null, email: null },
  error: null,
  errorCode: null,
  linkedAt: null,
  lastAttemptAt: null,
  lastError: null,
  credentials: {
    accessToken: "old-access",
    refreshToken: "fintech-refresh",
    accessTokenExpires: Date.now() - 1000,
  },
};

beforeEach(() => {
  process.env.FINTECH_API_BASE_URL = "https://bank.example.com";
});

afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.FINTECH_API_BASE_URL;
});

describe("fintech access-token refresh", () => {
  it("does nothing without a refresh token", async () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchMock);
    const session = { ...baseSession, credentials: null };

    const result = await refreshFintechSession(session);

    expect(result.refreshed).toBe(false);
    expect(result.session).toBe(session);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("exchanges the refresh token at the bank refresh endpoint only", async () => {
    const fetchMock = vi.fn<typeof fetch>(
      async () =>
        new Response(JSON.stringify({ access: "new-access" }), { status: 200 })
    );
    vi.stubGlobal("fetch", fetchMock);

    const result = await refreshFintechSession(baseSession);

    expect(result.refreshed).toBe(true);
    expect(result.session?.credentials?.accessToken).toBe("new-access");
    expect(result.session?.credentials?.refreshToken).toBe("fintech-refresh");
    expect(result.session?.error).toBeNull();

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe("https://bank.example.com/api/v1/auth/token/refresh");
    expect(init?.method).toBe("POST");
    expect(init?.body).toBe(JSON.stringify({ refresh: "fintech-refresh" }));
    // No logistics bearer is ever attached to a bank call.
    const headers = init?.headers as Record<string, string>;
    expect(headers.Authorization).toBeUndefined();
  });

  it("clears credentials when the bank rejects the refresh token", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(null, { status: 401 }))
    );

    const result = await refreshFintechSession(baseSession);

    expect(result.refreshed).toBe(false);
    expect(result.session?.credentials).toBeNull();
    // The link snapshot itself is preserved.
    expect(result.session?.linked).toBe(true);
  });

  it("keeps credentials on a transient network failure", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("network down");
      })
    );

    const result = await refreshFintechSession(baseSession);

    expect(result.refreshed).toBe(false);
    expect(result.session?.credentials?.refreshToken).toBe("fintech-refresh");
  });

  it("prefers a rotated refresh token when the bank returns one", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({
              access: "new-access",
              refresh: "rotated-refresh",
            }),
            { status: 200 }
          )
      )
    );

    const result = await refreshFintechSession(baseSession);

    expect(result.session?.credentials?.refreshToken).toBe("rotated-refresh");
  });
});
