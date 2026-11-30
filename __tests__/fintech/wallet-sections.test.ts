import { describe, expect, it } from "vitest";
import {
  WALLET_SECTIONS,
  getWalletSection,
  isWalletSection,
} from "@/components/wallet/walletSections";

describe("wallet sections", () => {
  it("has unique, routable keys", () => {
    const keys = WALLET_SECTIONS.map(section => section.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const key of keys) {
      expect(isWalletSection(key)).toBe(true);
      expect(getWalletSection(key)?.label).toBeTruthy();
    }
  });

  it("rejects anything that is not a known section", () => {
    expect(isWalletSection("overview")).toBe(false);
    expect(isWalletSection("admin")).toBe(false);
    expect(isWalletSection("")).toBe(false);
  });
});
