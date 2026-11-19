import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import {
  accessTokenExpiry,
  DEFAULT_ACCESS_TTL_MS,
  HOME_FOR_ROLE,
  revokeRefreshToken,
  safeCallbackUrl,
} from "@/lib/auth/session";

// ADM-00 session rules shared by every role.

beforeAll(() => {
  process.env.NEXT_PUBLIC_AUTH_API_URL = "https://authapi.example.test";
});
afterEach(() => vi.unstubAllGlobals());

const jwtWith = (payload: object) =>
  `header.${btoa(JSON.stringify(payload))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "")}.sig`;

describe("accessTokenExpiry", () => {
  it("reads the exp claim (seconds) as milliseconds", () => {
    expect(accessTokenExpiry(jwtWith({ exp: 1_900_000_000 }))).toBe(
      1_900_000_000_000
    );
  });

  it("handles base64url payloads that need padding", () => {
    // A payload whose encoding contains '-' / '_' and no padding.
    const exp = 1_888_888_888;
    expect(
      accessTokenExpiry(jwtWith({ exp, sub: "ÿÿ>>??", role: "admin" }))
    ).toBe(exp * 1000);
  });

  it("falls back to the documented 60 minutes for an unreadable token", () => {
    const now = 1_000_000;
    for (const bad of ["", "not-a-jwt", "a.!!!.c", jwtWith({ sub: "x" })])
      expect(accessTokenExpiry(bad, now)).toBe(now + DEFAULT_ACCESS_TTL_MS);
    expect(DEFAULT_ACCESS_TTL_MS).toBe(60 * 60 * 1000);
  });
});

describe("revokeRefreshToken (POST /auth/logout/)", () => {
  it("sends the refresh token, with the bearer header while access is valid", async () => {
    const fetchMock = vi.fn(async () => new Response(null, { status: 205 }));
    vi.stubGlobal("fetch", fetchMock);
    const ok = await revokeRefreshToken({
      refreshToken: "R",
      accessToken: "A",
      accessTokenExpires: Date.now() + 60_000,
    });
    expect(ok).toBe(true);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe("https://authapi.example.test/auth/logout/");
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toEqual({ refresh: "R" });
    expect((init.headers as Record<string, string>).Authorization).toBe(
      "Bearer A"
    );
  });

  it("omits an expired access token rather than earning a 401", async () => {
    const fetchMock = vi.fn(async () => new Response(null, { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await revokeRefreshToken({
      refreshToken: "R",
      accessToken: "A",
      accessTokenExpires: Date.now() - 1,
    });
    const init = (
      fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    )[1];
    expect(
      (init.headers as Record<string, string>).Authorization
    ).toBeUndefined();
  });

  it("does nothing without a refresh token", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    expect(await revokeRefreshToken(null)).toBe(false);
    expect(await revokeRefreshToken({ refreshToken: "" })).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("never throws: a down auth service still lets sign-out finish", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("Failed to fetch");
      })
    );
    await expect(revokeRefreshToken({ refreshToken: "R" })).resolves.toBe(
      false
    );
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("", { status: 502 }))
    );
    await expect(revokeRefreshToken({ refreshToken: "R" })).resolves.toBe(
      false
    );
  });

  it("never logs a token", async () => {
    const spies = (["log", "error", "warn", "info"] as const).map(m =>
      vi.spyOn(console, m).mockImplementation(() => {})
    );
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("boom");
      })
    );
    await revokeRefreshToken({
      refreshToken: "SECRET-R",
      accessToken: "SECRET-A",
    });
    const logged = spies
      .flatMap(s => s.mock.calls.flat())
      .map(String)
      .join(" ");
    expect(logged).not.toMatch(/SECRET/);
    spies.forEach(s => s.mockRestore());
  });
});

describe("role routing", () => {
  it("maps only backend roles; the UI alias ubuntu_admin is not a role", () => {
    expect(HOME_FOR_ROLE.admin).toBe("/admin");
    expect(HOME_FOR_ROLE).not.toHaveProperty("ubuntu_admin");
    expect(HOME_FOR_ROLE).not.toHaveProperty("super_admin");
  });
});

describe("safeCallbackUrl (no open redirect after sign-in)", () => {
  it("keeps in-app paths, including encoded ones with a query", () => {
    expect(safeCallbackUrl("/admin/rates")).toBe("/admin/rates");
    expect(safeCallbackUrl(encodeURIComponent("/carrier/bookings?x=1"))).toBe(
      "/carrier/bookings?x=1"
    );
  });

  it("rejects other sites and protocol tricks", () => {
    for (const bad of [
      "https://evil.test",
      "//evil.test/path",
      "/\\evil.test",
      encodeURIComponent("https://evil.test"),
      encodeURIComponent("//evil.test"),
      "javascript:alert(1)",
      "evil.test",
      "%E0%A4%A", // malformed encoding
      "",
      null,
      undefined,
    ])
      expect(safeCallbackUrl(bad)).toBeNull();
  });
});
