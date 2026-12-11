/* eslint-disable @typescript-eslint/no-explicit-any */
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { mockApi } from "@/test-utils/carrier";

// FE-01 — carrier sign-in and session.
//
// `auth.ts` hands its config to NextAuth at import time. NextAuth is mocked to
// capture that config so `authorize`, `jwt` and `session` can be exercised
// directly against a mocked `POST /auth/login/`.

const captured = vi.hoisted(() => ({ config: null as any }));

vi.mock("next-auth", () => ({
  default: (config: unknown) => {
    captured.config = config;
    return { handlers: {}, signIn: vi.fn(), signOut: vi.fn(), auth: vi.fn() };
  },
}));
vi.mock("next-auth/providers/credentials", () => ({
  default: (opts: unknown) => opts,
}));

const loginBody = (user: Record<string, unknown>) => ({
  access: "ACCESS",
  refresh: "REFRESH",
  user: {
    id: "u-1",
    email: "ops@msc.test",
    username: "msc-ops",
    role: "carrier",
    country: "NG",
    is_verified: true,
    ...user,
  },
});

let authorize: (c: Record<string, string>) => Promise<any>;
let jwt: (args: any) => Promise<any>;
let session: (args: any) => Promise<any>;

beforeAll(async () => {
  process.env.NEXT_PUBLIC_AUTH_API_URL = "https://authapi.example.test";
  await import("@/auth");
  authorize = captured.config.providers[0].authorize;
  jwt = captured.config.callbacks.jwt;
  session = captured.config.callbacks.session;
});
afterEach(() => vi.unstubAllGlobals());

/** Run the full login → token → session chain the way NextAuth would. */
async function signInAs(user: Record<string, unknown>) {
  vi.stubGlobal(
    "fetch",
    vi.fn(
      async () => new Response(JSON.stringify(loginBody(user)), { status: 200 })
    )
  );
  const u = await authorize({ email: "ops@msc.test", password: "pw" });
  const token = await jwt({ token: {}, user: u });
  const s = await session({ session: { user: { email: u.email } }, token });
  return { user: u, token, session: s };
}

describe("login", () => {
  it("posts credentials to the auth service's /auth/login/", async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(JSON.stringify(loginBody({ carrier_id: "c-1" })), {
          status: 200,
        })
    );
    vi.stubGlobal("fetch", fetchMock);

    await authorize({ email: "ops@msc.test", password: "pw" });

    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe("https://authapi.example.test/auth/login/");
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toEqual({
      email: "ops@msc.test",
      password: "pw",
    });
  });

  it("carries the assigned carrier_id through to the client session", async () => {
    const { session: s, token } = await signInAs({ carrier_id: "carrier-msc" });

    expect(token.carrierId).toBe("carrier-msc");
    expect(s.user.carrierId).toBe("carrier-msc");
    expect(s.user.role).toBe("carrier");
    expect(s.user.accessToken).toBe("ACCESS");
  });

  it("an unlinked carrier gets carrierId null, not a guess", async () => {
    const { session: s } = await signInAs({ carrier_id: null });
    expect(s.user.carrierId).toBeNull();
  });

  it("a missing carrier_id field is also null (non-carrier accounts)", async () => {
    const { session: s } = await signInAs({ role: "freight_forwarder" });
    expect(s.user.carrierId).toBeNull();
  });

  it("never derives the carrier from the company or user name", async () => {
    const { session: s } = await signInAs({
      carrier_id: null,
      username: "msc",
      company_name: "MSC",
    });
    expect(s.user.carrierId).toBeNull();
  });

  it("rejects bad credentials with the server's message", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(JSON.stringify({ message: "Account is inactive" }), {
            status: 400,
          })
      )
    );
    await expect(authorize({ email: "a@b.c", password: "x" })).rejects.toThrow(
      "Account is inactive"
    );
  });

  it("logs the login response without exposing tokens", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    try {
      await signInAs({ carrier_id: "carrier-msc" });

      const loggedResponse = log.mock.calls.find(
        ([label]) => label === "[auth/login] Response:"
      )?.[1];
      expect(JSON.parse(String(loggedResponse))).toEqual({
        status: 200,
        data: {
          ...loginBody({ carrier_id: "carrier-msc" }),
          access: "[REDACTED]",
          refresh: "[REDACTED]",
        },
      });
      const logged = JSON.stringify(log.mock.calls);
      expect(logged).not.toContain("ACCESS");
      expect(logged).not.toContain("REFRESH");
    } finally {
      log.mockRestore();
    }
  });
});

describe("session persistence and expiry", () => {
  it("keeps carrierId on later token reads (reload) without a fresh login", async () => {
    const { token } = await signInAs({ carrier_id: "carrier-msc" });
    // A reload re-runs jwt() with no `user`, only the stored token.
    const reread = await jwt({ token });
    const s = await session({ session: { user: {} }, token: reread });
    expect(s.user.carrierId).toBe("carrier-msc");
    expect(s.error).toBeUndefined();
  });

  it("an expired access token ends the session without calling a refresh URL", async () => {
    const { token } = await signInAs({ carrier_id: "carrier-msc" });
    const api = mockApi({});
    const expired = await jwt({
      token: { ...token, accessTokenExpires: Date.now() - 1000 },
    });
    // The auth service registers no token-refresh endpoint (ADM-00).
    expect(api.calls).toHaveLength(0);
    expect(expired.error).toBe("AccessTokenExpired");

    const s = await session({ session: { user: {} }, token: expired });
    expect(s.error).toBe("AccessTokenExpired");
  });

  it("an expired session stays expired on later reads, until a fresh login", async () => {
    const { token } = await signInAs({ carrier_id: "carrier-msc" });
    const expired = await jwt({
      token: { ...token, accessTokenExpires: Date.now() - 1000 },
    });
    // Even with a (bogus) future expiry, the error sticks.
    const again = await jwt({
      token: { ...expired, accessTokenExpires: Date.now() + 60_000 },
    });
    expect(again.error).toBe("AccessTokenExpired");
  });

  it("takes the expiry from the access token's own exp claim", async () => {
    const exp = Math.floor(Date.now() / 1000) + 3600;
    const access = `h.${btoa(JSON.stringify({ exp, role: "admin" }))}.s`;
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({ ...loginBody({ role: "admin" }), access }),
            { status: 200 }
          )
      )
    );
    const u = await authorize({ email: "a@ubuntu.test", password: "pw" });
    expect(u.accessTokenExpires).toBe(exp * 1000);
  });

  it("sign-out revokes the refresh token with POST /auth/logout/", async () => {
    const fetchMock = vi.fn(async () => new Response(null, { status: 205 }));
    vi.stubGlobal("fetch", fetchMock);
    await captured.config.events.signOut({
      token: {
        refreshToken: "REFRESH",
        accessToken: "ACCESS",
        accessTokenExpires: Date.now() + 60_000,
      },
    });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe("https://authapi.example.test/auth/logout/");
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toEqual({ refresh: "REFRESH" });
  });

  it("a fresh login clears a previous renewal error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(
            JSON.stringify(loginBody({ carrier_id: "carrier-msc" })),
            {
              status: 200,
            }
          )
      )
    );
    const u = await authorize({ email: "ops@msc.test", password: "pw" });
    const token = await jwt({
      token: { error: "AccessTokenExpired" },
      user: u,
    });
    expect(token.error).toBeUndefined();
  });
});
