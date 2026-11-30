import { WalletShell } from "@/components/wallet/WalletShell";

export default function WalletLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <WalletShell>{children}</WalletShell>;
}
