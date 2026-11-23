import { notFound } from "next/navigation";

import { WalletModule } from "@/components/wallet/WalletModule";
import { isWalletSection } from "@/components/wallet/walletSections";

export default function WalletSectionPage({
  params,
}: {
  params: { section: string };
}) {
  if (!isWalletSection(params.section)) notFound();
  return <WalletModule section={params.section} />;
}
