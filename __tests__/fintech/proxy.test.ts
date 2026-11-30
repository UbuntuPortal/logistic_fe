import { describe, expect, it } from "vitest";
import {
  buildFintechUpstreamUrl,
  isAllowedFintechPath,
  normalizeFintechPath,
} from "@/lib/fintech/proxy";

const UUID = "8f14e45f-ceea-4a67-a3c8-9c1d0f2c3b4a";

describe("fintech proxy path rules", () => {
  it("allows the dashboard's read and write endpoints", () => {
    for (const path of [
      "/wallet/verto/wallets",
      "/wallet/verto/wallets/",
      "/wallet/verto/wallets/create",
      `/wallet/verto/wallets/${UUID}`,
      "/wallet/verto/wallets/42/funding-methods/",
      "/payment/verto/payments/",
      "/payment/verto/transfers/",
      "/payment/verto/transfers/create/",
      "/onboarding/status",
      "/verto/verto-status/",
      "/kyb/",
      "/kyb/upload",
      `/kyb/${UUID}`,
      "/company",
      "/auth/me",
    ]) {
      expect(isAllowedFintechPath(path), path).toBe(true);
    }
  });

  it("blocks traversal, absolute URLs and undocumented endpoints", () => {
    for (const path of [
      "/../auth/login",
      "/wallet/../admin",
      "/https://evil.test/x",
      "/auth/login",
      "/auth/token/refresh",
      "/admin/verto/document-types/",
      "/wallet/verto/wallets/not-a-uuid",
      "/kyb/not-a-uuid",
      "/",
    ]) {
      expect(isAllowedFintechPath(path), path).toBe(false);
    }
  });

  it("normalises trailing slashes", () => {
    expect(normalizeFintechPath("wallet/verto/wallets///")).toBe(
      "/wallet/verto/wallets"
    );
  });

  it("builds the upstream URL under /api/v1 and keeps the query", () => {
    expect(
      buildFintechUpstreamUrl(
        "https://dev.ubuntuatbank.com/",
        "/payment/verto/transfers/",
        "?limit=10"
      )
    ).toBe(
      "https://dev.ubuntuatbank.com/api/v1/payment/verto/transfers?limit=10"
    );

    expect(
      buildFintechUpstreamUrl("https://dev.ubuntuatbank.com/api/v1", "/company")
    ).toBe("https://dev.ubuntuatbank.com/api/v1/company");
  });
});
