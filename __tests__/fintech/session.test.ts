import { describe, expect, it } from "vitest";
import {
  extractFintech,
  extractLogisticsLoginData,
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

  it("reads logistics credentials from the nested PRD response shape", () => {
    expect(
      extractLogisticsLoginData({
        data: {
          logistics: {
            accessToken: "nested-logistics-access",
            refreshToken: "nested-logistics-refresh",
          },
          user: { id: "logistics-user", role: "freight_forwarder" },
        },
      })
    ).toEqual({
      user: { id: "logistics-user", role: "freight_forwarder" },
      accessToken: "nested-logistics-access",
      refreshToken: "nested-logistics-refresh",
    });
  });

  it("continues to accept the legacy logistics auth response", () => {
    expect(extractLogisticsLoginData(loginResponse)).toEqual({
      user: { id: "logistics-user" },
      accessToken: "logistics-access",
      refreshToken: "logistics-refresh",
    });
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

  it("keeps the failure reason on a linked account with null tokens", () => {
    // Observed live: the backend stores the link, but its bank sign-in was
    // rejected, so both token fields are null while status stays SUCCESS.
    const parsed = parseFintechSession({
      status: "SUCCESS",
      linked: true,
      user: { id: "fintech-user" },
      accessToken: null,
      refreshToken: null,
      error: "AUTHENTICATION_FAILED",
    });
    expect(parsed?.linked).toBe(true);
    expect(parsed?.credentials).toBeNull();
    expect(parsed?.error).toBe("AUTHENTICATION_FAILED");
    expect(parsed?.errorCode).toBe("AUTHENTICATION_FAILED");
  });

  it("accepts snake_case and nested token spellings", () => {
    const snake = parseFintechSession({
      status: "SUCCESS",
      linked: true,
      access_token: "snake-access",
      refresh_token: "snake-refresh",
    });
    expect(snake?.credentials?.accessToken).toBe("snake-access");
    expect(snake?.credentials?.refreshToken).toBe("snake-refresh");

    const nested = parseFintechSession({
      status: "SUCCESS",
      linked: true,
      tokens: { accessToken: "nested-access" },
    });
    expect(nested?.credentials?.accessToken).toBe("nested-access");
    expect(nested?.credentials?.refreshToken).toBeNull();
  });

  it("keeps both fintech tokens out of the browser projection", () => {
    const parsed = parseFintechSession(extractFintech(loginResponse));
    const client = toClientFintech(parsed);
    expect(client).not.toBeNull();
    expect(client?.hasCredentials).toBe(true);
    expect(client).not.toHaveProperty("accessToken");
    expect(client).not.toHaveProperty("credentials");
    expect(JSON.stringify(client)).not.toContain("fintech-access");
    expect(JSON.stringify(client)).not.toContain("fintech-refresh");
  });

  it("keeps the login-time Verto status in the non-secret browser projection", () => {
    const parsed = parseFintechSession({
      status: "SUCCESS",
      linked: true,
      accessToken: "fintech-access",
      onboardingStatus: {
        company_status: "PENDING",
        linked_status: "LINKED",
        next_step: "WAIT_FOR_REVIEW",
      },
    });

    expect(toClientFintech(parsed)?.onboardingStatus).toEqual({
      company_status: "PENDING",
      linked_status: "LINKED",
      next_step: "WAIT_FOR_REVIEW",
    });
  });
});
