import { describe, expect, it } from "vitest";
import {
  extractFintech,
  parseFintechSession,
  toClientFintech,
} from "@/lib/fintech/session";

const loginResponse = {
  access: "logistics-access",
  refresh: "logistics-refresh",
  user: { id: "logistics-user" },
  data: {
    fintech: {
      status: "SUCCESS",
      linked: true,
      user: {
        id: "fintech-user",
        full_name: "Ada Lovelace",
        email: "ada@example.com",
      },
      accessToken: "fintech-access",
      refreshToken: "fintech-refresh",
      linked_at: "2026-11-16T10:00:00Z",
      error: null,
    },
  },
};

describe("fintech SSO parsing", () => {
  it("reads the block from data.fintech", () => {
    const parsed = parseFintechSession(extractFintech(loginResponse));
    expect(parsed).not.toBeNull();
    expect(parsed?.status).toBe("SUCCESS");
    expect(parsed?.linked).toBe(true);
    expect(parsed?.user).toEqual({
      id: "fintech-user",
      fullName: "Ada Lovelace",
      email: "ada@example.com",
    });
    expect(parsed?.linkedAt).toBe("2026-11-16T10:00:00Z");
    expect(parsed?.credentials?.accessToken).toBe("fintech-access");
    expect(parsed?.credentials?.refreshToken).toBe("fintech-refresh");
  });

  it("accepts a top-level fintech object, as status may return it", () => {
    const parsed = parseFintechSession(
      extractFintech({ fintech: { status: "PENDING", linked: false } })
    );
    expect(parsed?.status).toBe("PENDING");
    expect(parsed?.linked).toBe(false);
  });

  it("never invents a KYC decision from a missing status", () => {
    const parsed = parseFintechSession(extractFintech({ data: {} }));
    expect(parsed).toBeNull();
    expect(parseFintechSession({ linked: true })?.status).toBe("UNKNOWN");
  });

  it("maps known error codes and keeps unknown errors as text", () => {
    expect(
      parseFintechSession({
        status: "FAILED",
        linked: false,
        error: "ACCOUNT_LINK_CONFLICT",
      })?.errorCode
    ).toBe("ACCOUNT_LINK_CONFLICT");

    const raw = parseFintechSession({
      status: "FAILED",
      linked: false,
      error: "SOMETHING_NEW",
    });
    expect(raw?.errorCode).toBeNull();
    expect(raw?.error).toBe("SOMETHING_NEW");
  });

  it("has no credentials when the backend issued no tokens", () => {
    const parsed = parseFintechSession({
      status: "FAILED",
      linked: false,
      accessToken: null,
      refreshToken: null,
      error: "UNAVAILABLE",
    });
    expect(parsed?.credentials).toBeNull();
    expect(parsed?.errorCode).toBe("UNAVAILABLE");
  });

  it("strips the refresh token from the browser projection", () => {
    const parsed = parseFintechSession(extractFintech(loginResponse));
    const client = toClientFintech(parsed);
    expect(client).not.toBeNull();
    expect(client?.accessToken).toBe("fintech-access");
    expect(client).not.toHaveProperty("credentials");
    expect(JSON.stringify(client)).not.toContain("fintech-refresh");
  });
});
