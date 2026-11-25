"use client";
// Funding: the bank account details customers pay into in order to credit a
// wallet. Existing details are read without side effects; generating them is
// an explicit action because it can create a virtual account at the bank.

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Building2, Copy, Loader2 } from "lucide-react";
import { toast } from "sonner";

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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useFundingMethods, useWallets } from "@/hooks/useFintechData";
import type { VertoWalletFundingMethod } from "@/lib/fintech/apiTypes";
import { formatWalletDate, humanize } from "@/lib/fintech/format";
import { EmptyState, SectionError, SectionLoading } from "./walletUi";

function FundingMethodCard({ method }: { method: VertoWalletFundingMethod }) {
  const copy = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied`);
    } catch {
      toast.error(`Couldn't copy ${label.toLowerCase()}`);
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Building2 className="h-4 w-4 text-primary" />
              {method.bank_name || "Bank account"}
            </CardTitle>
            <CardDescription>
              {humanize(method.account_type)} · {humanize(method.funds_type)}
            </CardDescription>
          </div>
          <Badge variant="outline" className="text-[11px]">
            {humanize(method.funds_type)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase tracking-wide text-gray-500">
              Account name
            </dt>
            <dd className="font-medium text-gray-900">{method.account_name}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-gray-500">
              Account number
            </dt>
            <dd className="flex items-center gap-2 font-mono text-gray-900">
              {method.account_number}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Copy account number"
                onClick={() =>
                  void copy(method.account_number, "Account number")
                }
              >
                <Copy className="h-3.5 w-3.5" />
              </Button>
            </dd>
          </div>
          {method.bank_code && (
            <div>
              <dt className="text-xs uppercase tracking-wide text-gray-500">
                Bank code
              </dt>
              <dd className="font-mono text-gray-900">{method.bank_code}</dd>
            </div>
          )}
          {method.bank_address && (
            <div>
              <dt className="text-xs uppercase tracking-wide text-gray-500">
                Bank address
              </dt>
              <dd className="text-gray-900">{method.bank_address}</dd>
            </div>
          )}
        </dl>
        <p className="text-xs text-gray-500">
          Use these details to fund the wallet. Created{" "}
          {formatWalletDate(method.created_at)}.
        </p>
      </CardContent>
    </Card>
  );
}

export function FundingPanel() {
  const searchParams = useSearchParams();
  const requestedWalletId = searchParams.get("walletId");
  const walletsQuery = useWallets();
  const [selectedId, setSelectedId] = useState<string>("");
  const [autoCreate, setAutoCreate] = useState(false);

  const fundingWallets = (walletsQuery.data ?? []).filter(
    wallet => wallet.verto_wallet_id !== null && !wallet.is_disabled
  );
  const selected =
    fundingWallets.find(wallet => wallet.id === selectedId) ??
    fundingWallets.find(
      wallet => String(wallet.verto_wallet_id) === requestedWalletId
    ) ??
    fundingWallets[0] ??
    null;

  const fundingQuery = useFundingMethods(
    selected?.verto_wallet_id ?? null,
    autoCreate
  );
  const methods = fundingQuery.data ?? [];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Funding</h2>
        <p className="text-sm text-gray-600">
          Bank account details that credit your wallets.
        </p>
      </div>

      {walletsQuery.isLoading ? (
        <SectionLoading label="Loading wallets" />
      ) : walletsQuery.isError ? (
        <SectionError
          message="We couldn't load your wallets."
          onRetry={() => void walletsQuery.refetch()}
        />
      ) : fundingWallets.length === 0 ? (
        <EmptyState
          title="No wallet available to fund"
          description="An active wallet is needed before the bank can issue funding account details."
        />
      ) : (
        <>
          <Card>
            <CardContent className="flex flex-wrap items-end gap-3 pt-6">
              <div className="min-w-56 space-y-2">
                <label
                  htmlFor="funding-wallet"
                  className="text-sm font-medium text-gray-700"
                >
                  Wallet
                </label>
                <Select
                  value={selected?.id ?? ""}
                  onValueChange={value => {
                    setSelectedId(value);
                    setAutoCreate(false);
                  }}
                >
                  <SelectTrigger id="funding-wallet">
                    <SelectValue placeholder="Select wallet" />
                  </SelectTrigger>
                  <SelectContent>
                    {fundingWallets.map(wallet => (
                      <SelectItem key={wallet.id} value={wallet.id}>
                        {wallet.currency}
                        {wallet.custom_reference_label
                          ? ` · ${wallet.custom_reference_label}`
                          : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                variant="outline"
                onClick={() => setAutoCreate(true)}
                disabled={autoCreate && fundingQuery.isFetching}
              >
                {fundingQuery.isFetching ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                Generate account details
              </Button>
            </CardContent>
          </Card>

          {fundingQuery.isLoading ? (
            <SectionLoading label="Loading funding accounts" />
          ) : fundingQuery.isError ? (
            <SectionError
              message="We couldn't load funding account details."
              onRetry={() => void fundingQuery.refetch()}
            />
          ) : methods.length === 0 ? (
            <EmptyState
              title="No funding account yet"
              description="The bank hasn't issued an account for this wallet. Generating details may create a virtual account; if it still doesn't appear, the wallet may need to be active first."
              action={
                <Button onClick={() => setAutoCreate(true)}>
                  Generate account details
                </Button>
              }
            />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {methods.map(method => (
                <FundingMethodCard key={method.id} method={method} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default FundingPanel;
