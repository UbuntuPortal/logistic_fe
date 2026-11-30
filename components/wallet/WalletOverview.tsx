"use client";
// Wallet overview: the landing view inside the embedded shell. It shows live
// wallet balances and the account's onboarding progress from UATB — nothing
// here is derived from sample data.

import Link from "next/link";
import { ArrowRight, ShieldCheck, Wallet } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  useOnboardingStatus,
  useVertoOnboardingStatus,
  useWallets,
} from "@/hooks/useFintechData";
import { formatMoney, humanize } from "@/lib/fintech/format";
import { useFintechStore } from "@/lib/fintech/store";
import { useLogisticsBasePath } from "@/lib/logistics/useLogisticsBasePath";
import {
  EmptyState,
  SectionError,
  SectionLoading,
  StatusBadge,
} from "./walletUi";

const QUICK_LINKS = [
  {
    href: "wallets",
    label: "Wallets",
    description: "Balances and new currency wallets.",
  },
  {
    href: "transactions",
    label: "Transactions",
    description: "Payments and wallet activity.",
  },
  {
    href: "transfers",
    label: "Transfers",
    description: "Move funds between your wallets.",
  },
  {
    href: "funding",
    label: "Funding",
    description: "Account details to receive money.",
  },
] as const;

function ChecklistRow({
  label,
  done,
  hint,
}: {
  label: string;
  done: boolean;
  hint?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span
        aria-hidden
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
          done ? "bg-green-100 text-green-700" : "bg-slate-100 text-gray-500"
        }`}
      >
        {done ? "✓" : "•"}
      </span>
      <div>
        <p className="text-sm font-medium text-gray-900">{label}</p>
        {hint && <p className="text-xs text-gray-500">{hint}</p>}
      </div>
    </div>
  );
}

export function WalletOverview() {
  const basePath = useLogisticsBasePath();
  const session = useFintechStore(state => state.session);
  const walletsQuery = useWallets();
  const onboardingQuery = useOnboardingStatus();
  const vertoQuery = useVertoOnboardingStatus();

  const wallets = walletsQuery.data ?? [];
  const onboarding = onboardingQuery.data;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Wallet className="h-5 w-5 text-primary" />
              Wallet connected
            </CardTitle>
            <CardDescription>
              {(session?.user?.fullName ?? session?.user?.email)
                ? `Linked to ${session.user?.fullName ?? session.user?.email} with Ubuntu Africa Trade Bank.`
                : "Linked with Ubuntu Africa Trade Bank."}
            </CardDescription>
          </div>
          <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
            Linked
          </Badge>
        </CardHeader>
      </Card>

      {walletsQuery.isLoading ? (
        <SectionLoading label="Loading balances" />
      ) : walletsQuery.isError ? (
        <SectionError
          message="We couldn't load your wallet balances."
          onRetry={() => void walletsQuery.refetch()}
        />
      ) : wallets.length === 0 ? (
        <EmptyState
          title="No wallets yet"
          description="Your bank account is linked but has no currency wallet yet. Create one to start receiving and sending funds."
          action={
            <Button asChild>
              <Link href={`${basePath}/wallet/wallets`}>
                Create a wallet
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {wallets.map(wallet => {
            const card = (
              <Card className="transition-shadow hover:shadow-md">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <CardTitle className="text-base">
                        {wallet.currency} wallet
                      </CardTitle>
                      <CardDescription className="capitalize">
                        {wallet.wallet_type.replace("_", " ")}
                        {wallet.custom_reference_label
                          ? ` · ${wallet.custom_reference_label}`
                          : ""}
                      </CardDescription>
                    </div>
                    <div className="flex flex-wrap justify-end gap-1">
                      {wallet.is_default && (
                        <Badge variant="outline" className="text-[11px]">
                          Default
                        </Badge>
                      )}
                      <StatusBadge status={wallet.status} />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatMoney(wallet.available_balance, wallet.currency)}
                  </p>
                  <p className="text-xs text-gray-500">
                    Available · total{" "}
                    {formatMoney(wallet.total_balance, wallet.currency)}
                  </p>
                  {wallet.verto_wallet_id !== null && (
                    <p className="mt-3 text-xs font-medium text-primary">
                      View wallet details{" "}
                      <ArrowRight className="ml-1 inline h-3 w-3" />
                    </p>
                  )}
                </CardContent>
              </Card>
            );

            return wallet.verto_wallet_id !== null ? (
              <Link
                key={wallet.id}
                href={`${basePath}/wallet/wallets/${wallet.verto_wallet_id}`}
                className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label={`View ${wallet.currency} wallet details`}
              >
                {card}
              </Link>
            ) : (
              <div key={wallet.id}>{card}</div>
            );
          })}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Business onboarding
            </CardTitle>
            <CardDescription>
              Ubuntu Africa Trade Bank reviews these steps before wallets are
              fully enabled.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {onboardingQuery.isLoading ? (
              <p className="text-sm text-gray-500">Loading status…</p>
            ) : onboardingQuery.isError || !onboarding ? (
              <p className="text-sm text-gray-500">
                Onboarding status isn&apos;t available right now.
              </p>
            ) : (
              <>
                <ChecklistRow
                  label="Company details"
                  done={onboarding.company_completed}
                />
                <ChecklistRow
                  label="Documents"
                  done={onboarding.documents_completed}
                />
                <ChecklistRow
                  label="Submitted for review"
                  done={onboarding.submitted}
                  hint={
                    onboarding.submitted_at
                      ? `Submitted ${new Date(onboarding.submitted_at).toLocaleDateString("en-GB")}`
                      : undefined
                  }
                />
                <p className="text-xs text-gray-500">
                  Current step: {humanize(onboarding.current_step)}
                </p>
              </>
            )}

            {vertoQuery.data && (
              <div className="rounded-lg bg-slate-50 p-3 text-xs text-gray-600">
                <p>
                  Bank company status:{" "}
                  <span className="font-medium text-gray-900">
                    {humanize(vertoQuery.data.company_status)}
                  </span>
                </p>
                <p>
                  Linked status:{" "}
                  <span className="font-medium text-gray-900">
                    {humanize(vertoQuery.data.linked_status)}
                  </span>
                </p>
                <p>Next step: {humanize(vertoQuery.data.next_step)}</p>
              </div>
            )}

            <Button variant="outline" size="sm" asChild>
              <Link href={`${basePath}/wallet/verification`}>
                View verification
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Quick actions</CardTitle>
            <CardDescription>
              Everything stays inside Ubuntu Logistics.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-2">
            {QUICK_LINKS.map(link => (
              <Link
                key={link.href}
                href={`${basePath}/wallet/${link.href}`}
                className="rounded-lg border border-slate-200 p-3 transition-colors hover:border-primary/40 hover:bg-primary/5"
              >
                <p className="text-sm font-semibold text-gray-900">
                  {link.label}
                </p>
                <p className="mt-0.5 text-xs text-gray-500">
                  {link.description}
                </p>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default WalletOverview;
