"use client";
// A single wallet section. Every section resolves the wallet's link gate
// first, including direct links and reloads, so no panel ever calls the bank
// without a linked SSO session.

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useSession } from "next-auth/react";

import { useFintechStatus } from "@/hooks/useFintechStatus";
import { FINTECH_SESSION_EXPIRED_EVENT } from "@/lib/fintech/client";
import { useFintechStore } from "@/lib/fintech/store";
import { FundingPanel } from "./FundingPanel";
import { WalletPaymentsPanel } from "./WalletPaymentsPanel";
import { TransfersPanel } from "./TransfersPanel";
import { VerificationPanel } from "./VerificationPanel";
import { WalletApprovalGate } from "./WalletApprovalGate";
import { WalletGate, WalletSessionExpiredCard } from "./WalletGate";
import { WalletsPanel } from "./WalletsPanel";
import { WalletDetailPanel } from "./WalletDetailPanel";
import type { WalletSectionKey } from "./walletSections";

export function WalletModule({
  section,
  walletId,
}: {
  section: WalletSectionKey;
  walletId?: number;
}) {
  const { data: session } = useSession();
  const statusQuery = useFintechStatus();
  const storeSession = useFintechStore(state => state.session);
  const [expired, setExpired] = useState(false);

  // The wallet panels unmount the gate, so the gate's own 401 listener never
  // runs here. Without this, a revoked wallet token surfaced as an error in
  // every section instead of a single "sign in again" state.
  useEffect(() => {
    const onExpired = () => setExpired(true);
    window.addEventListener(FINTECH_SESSION_EXPIRED_EVENT, onExpired);
    return () =>
      window.removeEventListener(FINTECH_SESSION_EXPIRED_EVENT, onExpired);
  }, []);

  const current = statusQuery.isSuccess ? statusQuery.data : storeSession;
  const linked = current?.linked === true && current.status === "SUCCESS";
  // Linking is reported by logistics auth; calling the bank additionally needs
  // the SSO access token stored in this session at login.
  const hasWalletToken = Boolean(
    storeSession?.hasCredentials || session?.fintech?.hasCredentials
  );

  if (expired) return <WalletSessionExpiredCard />;
  if (!linked) return <WalletGate />;

  if (!hasWalletToken) {
    // Linked without a token has several possible causes (a login that predates
    // the SSO block, or a recorded backend failure). The gate owns that state
    // and its actions, so sections defer to it instead of repeating the copy.
    return <WalletGate />;
  }

  let content: ReactNode;
  switch (section) {
    case "wallets":
      content = walletId ? (
        <WalletDetailPanel walletId={walletId} />
      ) : (
        <WalletsPanel />
      );
      break;
    case "transactions":
      content = <WalletPaymentsPanel />;
      break;
    case "transfers":
      content = <TransfersPanel />;
      break;
    case "funding":
      content = <FundingPanel />;
      break;
    case "verification":
      return <VerificationPanel />;
    default:
      return null;
  }

  return <WalletApprovalGate>{content}</WalletApprovalGate>;
}

export default WalletModule;
