// The wallet's own navigation, embedded inside the dashboard.
//
// The PRD makes the logistics Wallet the entry point to the fintech (UATB)
// experience: the user must never be sent to the bank's site. These sections
// mirror what the UATB Business Onboarding API actually exposes to this app —
// wallets, payments, transfers, funding accounts and KYB. Sections without an
// endpoint (conversion, escrow) are deliberately absent rather than dead links.

import type { LucideIcon } from "lucide-react";
import {
  ArrowDownToLine,
  ArrowLeftRight,
  BadgeCheck,
  LayoutDashboard,
  SendHorizontal,
  Wallet,
} from "lucide-react";

export type WalletSectionKey =
  | "wallets"
  | "transactions"
  | "funding"
  | "transfers"
  | "verification";

export interface WalletSection {
  key: WalletSectionKey;
  label: string;
  description: string;
  icon: LucideIcon;
}

export const WALLET_OVERVIEW = {
  label: "Overview",
  description: "Balances, onboarding progress and quick actions.",
  icon: LayoutDashboard,
} as const;

export const WALLET_SECTIONS: readonly WalletSection[] = [
  {
    key: "wallets",
    label: "Wallets",
    description: "Multi-currency balances and new wallets.",
    icon: Wallet,
  },
  {
    key: "transactions",
    label: "Transactions",
    description: "Payment activity on your bank account.",
    icon: ArrowLeftRight,
  },
  {
    key: "transfers",
    label: "Transfers",
    description: "Move money between your currency wallets.",
    icon: SendHorizontal,
  },
  {
    key: "funding",
    label: "Funding",
    description: "Bank details that credit your wallet.",
    icon: ArrowDownToLine,
  },
  {
    key: "verification",
    label: "Verification",
    description: "Company record, onboarding and KYB documents.",
    icon: BadgeCheck,
  },
];

export function getWalletSection(value: string): WalletSection | undefined {
  return WALLET_SECTIONS.find(section => section.key === value);
}

export function isWalletSection(value: string): value is WalletSectionKey {
  return getWalletSection(value) !== undefined;
}
