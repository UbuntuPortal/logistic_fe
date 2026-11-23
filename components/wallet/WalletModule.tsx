"use client";
// A single wallet section. Every section resolves the wallet's link gate
// first, including direct links and reloads, so no panel ever calls the bank
// without a linked SSO session.

import { useFintechStatus } from "@/hooks/useFintechStatus";
import { useFintechStore } from "@/lib/fintech/store";
import { FundingPanel } from "./FundingPanel";
import { TransactionsPanel } from "./TransactionsPanel";
import { TransfersPanel } from "./TransfersPanel";
import { VerificationPanel } from "./VerificationPanel";
import { WalletGate } from "./WalletGate";
import { WalletsPanel } from "./WalletsPanel";
import type { WalletSectionKey } from "./walletSections";

export function WalletModule({ section }: { section: WalletSectionKey }) {
  const statusQuery = useFintechStatus();
  const storeSession = useFintechStore(state => state.session);

  const current = statusQuery.isSuccess ? statusQuery.data : storeSession;
  const linked = current?.linked === true && current.status === "SUCCESS";

  if (!linked) return <WalletGate />;

  switch (section) {
    case "wallets":
      return <WalletsPanel />;
    case "transactions":
      return <TransactionsPanel />;
    case "transfers":
      return <TransfersPanel />;
    case "funding":
      return <FundingPanel />;
    case "verification":
      return <VerificationPanel />;
    default:
      return null;
  }
}

export default WalletModule;
