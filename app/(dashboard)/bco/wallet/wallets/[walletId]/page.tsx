import { notFound } from "next/navigation";

import { WalletModule } from "@/components/wallet/WalletModule";

export default function BcoWalletDetailPage({
  params,
}: {
  params: { walletId: string };
}) {
  const walletId = Number(params.walletId);
  if (!Number.isSafeInteger(walletId) || walletId <= 0) notFound();

  return <WalletModule section="wallets" walletId={walletId} />;
}
