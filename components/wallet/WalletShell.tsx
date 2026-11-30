"use client";
// Embedded wallet shell: the fintech-style dashboard navigation lives inside
// the logistics dashboard, so no user is redirected to the UATB site and no
// second tab or iframe is involved.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  useOnboardingStatus,
  useVertoOnboardingStatus,
} from "@/hooks/useFintechData";
import { getWalletOnboardingState } from "@/lib/fintech/onboarding";
import { useLogisticsBasePath } from "@/lib/logistics/useLogisticsBasePath";
import {
  WALLET_OVERVIEW,
  WALLET_SECTIONS,
  type WalletSection,
} from "./walletSections";

interface NavEntry {
  key: string;
  label: string;
  icon: WalletSection["icon"];
  href: string;
  active: boolean;
}

function useWalletNav(): NavEntry[] {
  const pathname = usePathname() ?? "";
  const basePath = useLogisticsBasePath();
  const root = `${basePath}/wallet`;
  const overviewActive = pathname === root || pathname === `${root}/`;

  return [
    {
      key: "overview",
      label: WALLET_OVERVIEW.label,
      icon: WALLET_OVERVIEW.icon,
      href: root,
      active: overviewActive,
    },
    ...WALLET_SECTIONS.map(section => ({
      key: section.key,
      label: section.label,
      icon: section.icon,
      href: `${root}/${section.key === "transactions" ? "payments" : section.key}`,
      active:
        pathname.startsWith(`${root}/${section.key}`) ||
        (section.key === "transactions" &&
          pathname.startsWith(`${root}/payments`)),
    })),
  ];
}

function NavLink({ entry }: { entry: NavEntry }) {
  const Icon = entry.icon;
  return (
    <Link
      href={entry.href}
      aria-current={entry.active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
        entry.active
          ? "bg-primary/10 font-semibold text-primary"
          : "font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900"
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span className="truncate">{entry.label}</span>
    </Link>
  );
}

export function WalletShell({ children }: { children: React.ReactNode }) {
  const nav = useWalletNav();
  const onboarding = useOnboardingStatus();
  const bankStatus = useVertoOnboardingStatus();
  const isApproved =
    getWalletOnboardingState(onboarding.data, bankStatus.data) === "approved";
  const visibleNav = isApproved
    ? nav
    : nav.filter(
        entry => entry.key === "overview" || entry.key === "verification"
      );

  return (
    <div className="w-full flex-1 p-4 sm:p-5 lg:px-6 lg:py-6">
      <div className="mx-auto w-full max-w-[1600px]">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-gray-900">My Wallet</h1>
              <Badge
                variant="outline"
                className="border-slate-300 text-[11px] font-medium text-gray-600"
              >
                <ShieldCheck className="mr-1 h-3 w-3" />
                Powered by UATB
              </Badge>
            </div>
            <p className="mt-1 text-sm text-gray-600">
              Balances and supported wallet services inside Ubuntu Logistics —
              no separate sign-in.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-5 lg:flex-row">
          {/* Fintech-style left navigation. Horizontal and scrollable on
              small screens, where the dashboard sidebar is already a drawer. */}
          <nav
            aria-label="Wallet sections"
            className="hide-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1 pb-1 lg:sticky lg:top-4 lg:mx-0 lg:w-48 lg:shrink-0 lg:flex-col lg:self-start lg:overflow-visible lg:px-0"
          >
            {visibleNav.map(entry => (
              <NavLink key={entry.key} entry={entry} />
            ))}
          </nav>

          <div className="min-w-0 flex-1">{children}</div>
        </div>
      </div>
    </div>
  );
}

export default WalletShell;
