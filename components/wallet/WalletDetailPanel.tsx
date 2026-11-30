"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowLeftRight,
  CheckCircle2,
  Clock3,
  Loader2,
  RefreshCw,
  Repeat2,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useCreateFxTrade,
  useGetFxQuote,
  useWalletDetail,
  useWallets,
} from "@/hooks/useFintechData";
import {
  WALLET_TYPE_LABELS,
  type VertoFxQuote,
  type VertoWallet,
} from "@/lib/fintech/apiTypes";
import { formatMoney, formatWalletDate } from "@/lib/fintech/format";
import { useLogisticsBasePath } from "@/lib/logistics/useLogisticsBasePath";
import {
  EmptyState,
  SectionError,
  SectionLoading,
  StatusBadge,
} from "./walletUi";

function EligibleValue({ enabled }: { enabled: boolean }) {
  return (
    <span
      className={enabled ? "font-medium text-emerald-700" : "text-gray-500"}
    >
      {enabled ? "Eligible" : "Not eligible"}
    </span>
  );
}

function ConvertCurrencyDialog({
  open,
  onOpenChange,
  sourceWallet,
  wallets,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sourceWallet: VertoWallet;
  wallets: VertoWallet[];
}) {
  const basePath = useLogisticsBasePath();
  const quoteMutation = useGetFxQuote();
  const tradeMutation = useCreateFxTrade();
  const [targetWalletId, setTargetWalletId] = useState("");
  const [sourceAmount, setSourceAmount] = useState("");
  const [quote, setQuote] = useState<VertoFxQuote | null>(null);
  const [quoteExpiresAt, setQuoteExpiresAt] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  const targets = useMemo(
    () =>
      wallets.filter(
        wallet =>
          wallet.verto_wallet_id !== null &&
          wallet.verto_wallet_id !== sourceWallet.verto_wallet_id &&
          wallet.currency !== sourceWallet.currency &&
          wallet.status === "ACTIVE" &&
          !wallet.is_disabled
      ),
    [sourceWallet, wallets]
  );
  const selectedTarget = targets.find(
    wallet => String(wallet.verto_wallet_id) === targetWalletId
  );

  useEffect(() => {
    if (!quoteExpiresAt) {
      setSecondsLeft(null);
      return;
    }
    const update = () =>
      setSecondsLeft(
        Math.max(0, Math.ceil((quoteExpiresAt - Date.now()) / 1000))
      );
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [quoteExpiresAt]);

  const reset = () => {
    setTargetWalletId("");
    setSourceAmount("");
    setQuote(null);
    setQuoteExpiresAt(null);
  };

  const close = (nextOpen: boolean) => {
    if (!nextOpen && !tradeMutation.isPending) reset();
    onOpenChange(nextOpen);
  };

  const getQuote = (event: React.FormEvent) => {
    event.preventDefault();
    const amount = Number(sourceAmount);
    if (!selectedTarget?.verto_wallet_id || !sourceWallet.verto_wallet_id) {
      toast.error("Choose a destination wallet in another currency");
      return;
    }
    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !/^\d+(\.\d{1,2})?$/.test(sourceAmount)
    ) {
      toast.error("Enter a valid amount with up to two decimal places");
      return;
    }
    if (amount > Number(sourceWallet.available_balance)) {
      toast.error("Amount exceeds the available wallet balance");
      return;
    }
    setQuote(null);
    setQuoteExpiresAt(null);
    quoteMutation.mutate(
      {
        sourceWalletId: sourceWallet.verto_wallet_id,
        targetWalletId: selectedTarget.verto_wallet_id,
        sourceAmount: amount.toFixed(2),
      },
      {
        onSuccess: result => {
          if (!result.vfxToken) {
            toast.error("The bank did not return a usable conversion quote");
            return;
          }
          setQuote(result);
          const expiry = result.expiry
            ? new Date(result.expiry).getTime()
            : NaN;
          setQuoteExpiresAt(
            Number.isFinite(expiry) ? expiry : Date.now() + 30_000
          );
        },
        onError: error => {
          toast.error("Could not get a conversion quote", {
            description: error.message,
          });
        },
      }
    );
  };

  const confirmConversion = () => {
    if (
      !quote?.vfxToken ||
      !selectedTarget?.verto_wallet_id ||
      !sourceWallet.verto_wallet_id
    ) {
      return;
    }
    if (secondsLeft === 0) {
      setQuote(null);
      toast.error("This quote expired. Get a fresh rate to continue.");
      return;
    }

    tradeMutation.mutate(
      {
        sourceWalletId: sourceWallet.verto_wallet_id,
        targetWalletId: selectedTarget.verto_wallet_id,
        sourceAmount: Number(sourceAmount).toFixed(2),
        vfxToken: quote.vfxToken,
        paymentId: crypto.randomUUID(),
      },
      {
        onSuccess: () => {
          toast.success("Currency conversion submitted");
          reset();
          onOpenChange(false);
        },
        onError: error => {
          setQuote(null);
          setQuoteExpiresAt(null);
          toast.error("Conversion could not be confirmed", {
            description: `${error.message} Check the wallet balance before starting another conversion.`,
          });
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Convert currency</DialogTitle>
          <DialogDescription>
            Convert funds from this wallet into another active wallet. The live
            rate is time-limited and confirmed by the bank before funds move.
          </DialogDescription>
        </DialogHeader>

        {targets.length === 0 ? (
          <EmptyState
            title="No destination wallet available"
            description={`Create or activate a wallet in a currency other than ${sourceWallet.currency} before converting.`}
            action={
              <Button asChild variant="outline">
                <Link href={`${basePath}/wallet/wallets`}>View wallets</Link>
              </Button>
            }
          />
        ) : (
          <form onSubmit={getQuote} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>From</Label>
                <div className="flex h-9 items-center rounded-md border bg-slate-50 px-3 text-sm font-medium">
                  {sourceWallet.currency} ·{" "}
                  {sourceWallet.custom_reference_label || "Wallet"}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="convert-target">To</Label>
                <Select
                  value={targetWalletId}
                  onValueChange={value => {
                    setTargetWalletId(value);
                    setQuote(null);
                    setQuoteExpiresAt(null);
                  }}
                >
                  <SelectTrigger id="convert-target">
                    <SelectValue placeholder="Select destination wallet" />
                  </SelectTrigger>
                  <SelectContent>
                    {targets.map(wallet => (
                      <SelectItem
                        key={wallet.id}
                        value={String(wallet.verto_wallet_id)}
                      >
                        {wallet.currency}
                        {wallet.custom_reference_label
                          ? ` · ${wallet.custom_reference_label}`
                          : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="convert-source-amount">
                Amount to convert ({sourceWallet.currency})
              </Label>
              <Input
                id="convert-source-amount"
                inputMode="decimal"
                value={sourceAmount}
                onChange={event => {
                  setSourceAmount(event.target.value);
                  setQuote(null);
                  setQuoteExpiresAt(null);
                }}
                placeholder="0.00"
              />
              <p className="text-xs text-gray-500">
                Available:{" "}
                {formatMoney(
                  sourceWallet.available_balance,
                  sourceWallet.currency
                )}
              </p>
            </div>

            {quote && selectedTarget && (
              <Card className="border-emerald-200 bg-emerald-50/60">
                <CardContent className="space-y-2 pt-5 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-gray-600">Live rate</span>
                    <span className="font-semibold">
                      1 {sourceWallet.currency} = {quote.rate}{" "}
                      {selectedTarget.currency}
                    </span>
                  </div>
                  {quote.amountTo !== undefined && quote.amountTo !== null && (
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-gray-600">Estimated receive</span>
                      <span className="font-semibold">
                        {formatMoney(
                          String(quote.amountTo),
                          selectedTarget.currency
                        )}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 border-t border-emerald-200 pt-2 text-xs text-amber-800">
                    <Clock3 className="h-3.5 w-3.5" />
                    {secondsLeft === 0
                      ? "Quote expired — request another rate."
                      : `Quote expires in ${secondsLeft ?? 30} seconds.`}
                  </div>
                </CardContent>
              </Card>
            )}

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => close(false)}
                disabled={tradeMutation.isPending || quoteMutation.isPending}
              >
                Cancel
              </Button>
              {quote ? (
                <Button
                  type="button"
                  onClick={confirmConversion}
                  disabled={tradeMutation.isPending || secondsLeft === 0}
                >
                  {tradeMutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                  )}
                  Confirm conversion
                </Button>
              ) : (
                <Button
                  type="submit"
                  disabled={
                    quoteMutation.isPending || !targetWalletId || !sourceAmount
                  }
                >
                  {quoteMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Get live quote
                </Button>
              )}
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function WalletDetailPanel({ walletId }: { walletId: number }) {
  const basePath = useLogisticsBasePath();
  const query = useWalletDetail(walletId);
  const walletsQuery = useWallets();
  const [convertOpen, setConvertOpen] = useState(false);
  const listWallet = walletsQuery.data?.find(
    wallet => wallet.verto_wallet_id === walletId
  );
  const wallet = query.data ?? listWallet;
  const actionWallets = useMemo(() => {
    if (!wallet) return walletsQuery.data ?? [];
    return [
      wallet,
      ...(walletsQuery.data ?? []).filter(
        item => item.verto_wallet_id !== wallet.verto_wallet_id
      ),
    ];
  }, [wallet, walletsQuery.data]);
  const active = Boolean(
    wallet?.verto_wallet_id && wallet.status === "ACTIVE" && !wallet.is_disabled
  );
  const canSend = active && wallet?.wallet_type === "standard";

  if (query.isLoading && !wallet) {
    return <SectionLoading label="Loading wallet details" />;
  }
  if (query.isError && !wallet) {
    return (
      <SectionError
        message="We couldn't load this wallet's details."
        onRetry={() => void query.refetch()}
      />
    );
  }
  if (!wallet) {
    return (
      <EmptyState
        title="Wallet not found"
        description="This wallet may have been removed or may not belong to your business."
        action={
          <Button asChild variant="outline">
            <Link href={`${basePath}/wallet/wallets`}>Back to wallets</Link>
          </Button>
        }
      />
    );
  }

  const walletName =
    wallet.custom_reference_label ||
    `${wallet.currency} ${WALLET_TYPE_LABELS[wallet.wallet_type] ?? wallet.wallet_type} Wallet`;
  const fundingHref = `${basePath}/wallet/funding?walletId=${wallet.verto_wallet_id}`;
  const paymentsHref = `${basePath}/wallet/payments?walletId=${wallet.id}`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Button asChild variant="outline" size="sm">
            <Link href={`${basePath}/wallet/wallets`}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Wallets
            </Link>
          </Button>
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              {wallet.currency}
            </p>
            <h2 className="truncate text-lg font-bold text-gray-900">
              {walletName}
            </h2>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => void query.refetch()}
          disabled={query.isFetching}
        >
          <RefreshCw
            className={`mr-2 h-4 w-4 ${query.isFetching ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {query.isError && wallet && (
        <SectionError message="Showing the last wallet record; a live refresh failed." />
      )}

      <Card className="overflow-hidden border-slate-200 bg-gradient-to-br from-white via-white to-emerald-50/80 shadow-sm">
        <CardContent className="space-y-5 p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Available balance · {wallet.currency}
              </p>
              <p className="mt-2 text-4xl font-black tracking-tight text-slate-900 sm:text-5xl">
                {formatMoney(wallet.available_balance, wallet.currency)}
              </p>
              <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
                <span>
                  Total balance:{" "}
                  {formatMoney(wallet.total_balance, wallet.currency)}
                </span>
                <span aria-hidden>•</span>
                <span className="font-mono text-xs">
                  Verto Wallet ID: #{wallet.verto_wallet_id ?? "—"}
                </span>
              </p>
            </div>
            <dl className="grid min-w-40 grid-cols-2 gap-x-5 gap-y-3 text-sm sm:grid-cols-1">
              <div>
                <dt className="text-xs text-slate-500">Status</dt>
                <dd className="mt-1">
                  <StatusBadge status={wallet.status} />
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Type</dt>
                <dd className="mt-1 font-semibold text-slate-900">
                  {WALLET_TYPE_LABELS[wallet.wallet_type] ?? wallet.wallet_type}
                </dd>
              </div>
            </dl>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <div className="flex flex-wrap gap-2">
              <Button asChild className="min-w-36">
                <Link href={fundingHref}>
                  <ArrowDownToLine className="mr-2 h-4 w-4" />
                  Fund wallet
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="min-w-36"
                disabled={!canSend}
              >
                <Link href={paymentsHref}>
                  <ArrowLeftRight className="mr-2 h-4 w-4" />
                  Send payment
                </Link>
              </Button>
              <Button
                variant="outline"
                className="min-w-36"
                onClick={() => setConvertOpen(true)}
                disabled={!active}
              >
                <Repeat2 className="mr-2 h-4 w-4" />
                Convert currency
              </Button>
            </div>
            <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
              <Clock3 className="h-3.5 w-3.5" />
              Last synchronized {formatWalletDate(wallet.updated_at)}
            </p>
            {!active && (
              <p className="mt-2 text-xs text-amber-700">
                Sending and conversion become available when the bank activates
                this wallet.
              </p>
            )}
            {active && !canSend && (
              <p className="mt-2 text-xs text-amber-700">
                Payment sending is available from an active standard wallet.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Account eligibility &amp; features
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-3 text-sm">
              <span className="text-slate-700">Segregated global account</span>
              <EligibleValue
                enabled={wallet.is_eligible_for_segregated_global_account}
              />
            </div>
            <div className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-3 text-sm">
              <span className="text-slate-700">Segregated local account</span>
              <EligibleValue
                enabled={wallet.is_eligible_for_segregated_local_account}
              />
            </div>
            <div className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-3 text-sm">
              <span className="text-slate-700">Funding type</span>
              <span className="font-semibold text-slate-900">
                {wallet.funding_type || "—"}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-3 text-sm">
              <span className="text-slate-700">Default wallet</span>
              <span className="font-semibold text-slate-900">
                {wallet.is_default ? "Yes" : "No"}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Record metadata
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <MetadataRow
              label="Verto Wallet Identifier"
              value={wallet.verto_wallet_id ?? "—"}
            />
            <MetadataRow label="Internal Record ID" value={wallet.id} mono />
            <MetadataRow
              label="Created date"
              value={formatWalletDate(wallet.created_at)}
            />
            <MetadataRow
              label="Last updated"
              value={formatWalletDate(wallet.updated_at)}
            />
          </CardContent>
        </Card>
      </div>

      <ConvertCurrencyDialog
        open={convertOpen}
        onOpenChange={setConvertOpen}
        sourceWallet={wallet}
        wallets={actionWallets}
      />
    </div>
  );
}

function MetadataRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string | number;
  mono?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-3 text-sm">
      <span className="text-slate-500">{label}</span>
      <span
        className={
          mono
            ? "break-all font-mono text-xs text-slate-700"
            : "font-medium text-slate-900"
        }
      >
        {value}
      </span>
    </div>
  );
}
