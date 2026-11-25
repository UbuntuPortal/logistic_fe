"use client";
// Wallets: live balances per currency, plus creating a new currency wallet.
// The bank's `create` route accepts only currency, type and an optional label.

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Loader2, Plus } from "lucide-react";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCreateWallet, useWallets } from "@/hooks/useFintechData";
import {
  WALLET_CURRENCIES,
  WALLET_TYPES,
  WALLET_TYPE_LABELS,
  type WalletType,
} from "@/lib/fintech/apiTypes";
import { formatMoney, formatWalletDate } from "@/lib/fintech/format";
import { useLogisticsBasePath } from "@/lib/logistics/useLogisticsBasePath";
import {
  EmptyState,
  SectionError,
  SectionLoading,
  StatusBadge,
} from "./walletUi";

function CreateWalletDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const createWallet = useCreateWallet();
  const [currency, setCurrency] = useState("USD");
  const [type, setType] = useState<WalletType>("standard");
  const [label, setLabel] = useState("");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    createWallet.mutate(
      {
        currency,
        type,
        ...(label.trim() ? { customReferenceLabel: label.trim() } : {}),
      },
      {
        onSuccess: wallet => {
          toast.success(`${wallet.currency} wallet created`);
          setLabel("");
          onOpenChange(false);
        },
        onError: error => {
          toast.error("Could not create wallet", {
            description: error.message,
          });
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create a wallet</DialogTitle>
          <DialogDescription>
            Each wallet holds one currency. FX balance wallets are used for
            conversion balances.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="wallet-currency">Currency</Label>
            <Select value={currency} onValueChange={setCurrency}>
              <SelectTrigger id="wallet-currency">
                <SelectValue placeholder="Select currency" />
              </SelectTrigger>
              <SelectContent>
                {WALLET_CURRENCIES.map(code => (
                  <SelectItem key={code} value={code}>
                    {code}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="wallet-type">Wallet type</Label>
            <Select
              value={type}
              onValueChange={value => setType(value as WalletType)}
            >
              <SelectTrigger id="wallet-type">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {WALLET_TYPES.map(value => (
                  <SelectItem key={value} value={value}>
                    {WALLET_TYPE_LABELS[value]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="wallet-label">Reference label (optional)</Label>
            <Input
              id="wallet-label"
              value={label}
              maxLength={75}
              onChange={event => setLabel(event.target.value)}
              placeholder="e.g. Operations USD"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createWallet.isPending}>
              {createWallet.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Create wallet
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function WalletsPanel() {
  const basePath = useLogisticsBasePath();
  const walletsQuery = useWallets();
  const [createOpen, setCreateOpen] = useState(false);
  const wallets = walletsQuery.data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Wallets</h2>
          <p className="text-sm text-gray-600">
            Multi-currency accounts held with Ubuntu Africa Trade Bank.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New wallet
        </Button>
      </div>

      {walletsQuery.isLoading ? (
        <SectionLoading label="Loading wallets" />
      ) : walletsQuery.isError ? (
        <SectionError
          message="We couldn't load your wallets."
          onRetry={() => void walletsQuery.refetch()}
        />
      ) : wallets.length === 0 ? (
        <EmptyState
          title="No wallets yet"
          description="Create your first currency wallet to receive and send funds."
          action={
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create a wallet
            </Button>
          }
        />
      ) : (
        <Card>
          <CardContent className="overflow-x-auto pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Wallet</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Available</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {wallets.map(wallet => (
                  <TableRow key={wallet.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {wallet.verto_wallet_id !== null ? (
                          <Link
                            href={`${basePath}/wallet/wallets/${wallet.verto_wallet_id}`}
                            className="font-semibold text-gray-900 underline-offset-4 hover:text-primary hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                            aria-label={`Open ${wallet.currency} wallet details`}
                          >
                            {wallet.currency}
                          </Link>
                        ) : (
                          <span className="font-semibold text-gray-900">
                            {wallet.currency}
                          </span>
                        )}
                        <Badge variant="outline" className="text-[11px]">
                          {WALLET_TYPE_LABELS[wallet.wallet_type] ??
                            wallet.wallet_type}
                        </Badge>
                        {wallet.is_default && (
                          <Badge variant="outline" className="text-[11px]">
                            Default
                          </Badge>
                        )}
                      </div>
                      {wallet.custom_reference_label && (
                        <p className="text-xs text-gray-500">
                          {wallet.custom_reference_label}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={wallet.status} />
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatMoney(wallet.available_balance, wallet.currency)}
                    </TableCell>
                    <TableCell className="text-right text-gray-600">
                      {formatMoney(wallet.total_balance, wallet.currency)}
                    </TableCell>
                    <TableCell className="text-sm text-gray-500">
                      {formatWalletDate(wallet.created_at)}
                    </TableCell>
                    <TableCell className="text-right">
                      {wallet.verto_wallet_id !== null && (
                        <Button asChild variant="ghost" size="sm">
                          <Link
                            href={`${basePath}/wallet/wallets/${wallet.verto_wallet_id}`}
                          >
                            Open
                            <ChevronRight className="ml-1 h-4 w-4" />
                          </Link>
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">About wallet balances</CardTitle>
          <CardDescription>
            Balances come directly from the bank. A newly created wallet stays
            pending until the bank activates it.
          </CardDescription>
        </CardHeader>
      </Card>

      <CreateWalletDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}

export default WalletsPanel;
