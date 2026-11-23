"use client";
// Transfers: move funds between the company's own currency wallets.
// The bank's transfer API identifies wallets by their integer Ver-to id, which
// is why `verto_wallet_id` must be present on a wallet to be transferable.

import { useMemo, useState } from "react";
import { ArrowRightLeft, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";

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
import {
  useCreateTransfer,
  useTransfers,
  useWallets,
} from "@/hooks/useFintechData";
import type { VertoWallet } from "@/lib/fintech/apiTypes";
import { formatMoney, formatWalletDate, humanize } from "@/lib/fintech/format";
import {
  EmptyState,
  SectionError,
  SectionLoading,
  StatusBadge,
} from "./walletUi";

function walletLabel(wallet: VertoWallet): string {
  const label = wallet.custom_reference_label
    ? ` · ${wallet.custom_reference_label}`
    : "";
  return `${wallet.currency}${label} (${formatMoney(
    wallet.available_balance,
    wallet.currency
  )})`;
}

function CreateTransferDialog({
  open,
  onOpenChange,
  wallets,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  wallets: VertoWallet[];
}) {
  const createTransfer = useCreateTransfer();
  const eligible = useMemo(
    () =>
      wallets.filter(
        wallet =>
          wallet.verto_wallet_id !== null &&
          !wallet.is_disabled &&
          wallet.status === "ACTIVE"
      ),
    [wallets]
  );

  const [sourceId, setSourceId] = useState<string>("");
  const [targetId, setTargetId] = useState<string>("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");

  const source = eligible.find(wallet => wallet.id === sourceId);
  const targets = eligible.filter(
    wallet => wallet.id !== sourceId && wallet.currency === source?.currency
  );

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!source?.verto_wallet_id) {
      toast.error("Choose the wallet to transfer from");
      return;
    }
    const target = targets.find(wallet => wallet.id === targetId);
    if (!target?.verto_wallet_id) {
      toast.error("Choose a wallet in the same currency to transfer to");
      return;
    }
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      toast.error("Enter an amount greater than zero");
      return;
    }

    createTransfer.mutate(
      {
        amount: value.toFixed(2),
        currency: source.currency,
        sourceWalletId: source.verto_wallet_id,
        targetWalletId: target.verto_wallet_id,
        ...(description.trim() ? { description: description.trim() } : {}),
      },
      {
        onSuccess: () => {
          toast.success("Transfer submitted");
          setAmount("");
          setDescription("");
          onOpenChange(false);
        },
        onError: error => {
          toast.error("Transfer failed", { description: error.message });
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>New transfer</DialogTitle>
          <DialogDescription>
            Move funds between your own wallets in the same currency. Funding
            from a bank account happens under Funding.
          </DialogDescription>
        </DialogHeader>

        {eligible.length < 2 ? (
          <p className="text-sm text-gray-600">
            You need at least two active wallets in the same currency to
            transfer between them.
          </p>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="transfer-source">From</Label>
              <Select
                value={sourceId}
                onValueChange={value => {
                  setSourceId(value);
                  setTargetId("");
                }}
              >
                <SelectTrigger id="transfer-source">
                  <SelectValue placeholder="Select source wallet" />
                </SelectTrigger>
                <SelectContent>
                  {eligible.map(wallet => (
                    <SelectItem key={wallet.id} value={wallet.id}>
                      {walletLabel(wallet)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="transfer-target">To</Label>
              <Select
                value={targetId}
                onValueChange={setTargetId}
                disabled={!source}
              >
                <SelectTrigger id="transfer-target">
                  <SelectValue
                    placeholder={
                      source
                        ? "Select destination wallet"
                        : "Select a source first"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {targets.map(wallet => (
                    <SelectItem key={wallet.id} value={wallet.id}>
                      {walletLabel(wallet)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {source && targets.length === 0 && (
                <p className="text-xs text-amber-700">
                  No other {source.currency} wallet is available.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="transfer-amount">
                Amount{source ? ` (${source.currency})` : ""}
              </Label>
              <Input
                id="transfer-amount"
                inputMode="decimal"
                value={amount}
                onChange={event => setAmount(event.target.value)}
                placeholder="0.00"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="transfer-description">
                Description (optional)
              </Label>
              <Input
                id="transfer-description"
                value={description}
                maxLength={500}
                onChange={event => setDescription(event.target.value)}
                placeholder="e.g. FX funding"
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
              <Button
                type="submit"
                disabled={createTransfer.isPending || !source || !targetId}
              >
                {createTransfer.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Transfer
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function TransfersPanel() {
  const transfersQuery = useTransfers();
  const walletsQuery = useWallets();
  const [createOpen, setCreateOpen] = useState(false);
  const transfers = transfersQuery.data ?? [];
  const wallets = walletsQuery.data ?? [];
  const walletById = new Map(wallets.map(wallet => [wallet.id, wallet]));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Transfers</h2>
          <p className="text-sm text-gray-600">
            Move money between your currency wallets.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New transfer
        </Button>
      </div>

      {transfersQuery.isLoading ? (
        <SectionLoading label="Loading transfers" />
      ) : transfersQuery.isError ? (
        <SectionError
          message="We couldn't load your transfers."
          onRetry={() => void transfersQuery.refetch()}
        />
      ) : transfers.length === 0 ? (
        <EmptyState
          title="No transfers yet"
          description="Transfers between your wallets will appear here with their current state."
          action={
            <Button variant="outline" onClick={() => setCreateOpen(true)}>
              Make a transfer
            </Button>
          }
        />
      ) : (
        <Card>
          <CardContent className="overflow-x-auto pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>From</TableHead>
                  <TableHead>To</TableHead>
                  <TableHead>State</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transfers.map(transfer => (
                  <TableRow key={transfer.id}>
                    <TableCell className="text-sm text-gray-600">
                      {formatWalletDate(transfer.created_at)}
                    </TableCell>
                    <TableCell className="text-sm">
                      {walletById.get(transfer.source_wallet)?.currency ?? "—"}
                    </TableCell>
                    <TableCell className="text-sm">
                      {(transfer.target_wallet_id &&
                        walletById.get(transfer.target_wallet_id)?.currency) ??
                        "—"}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={transfer.state} />
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatMoney(transfer.amount, transfer.currency)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {transfers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <ArrowRightLeft className="h-4 w-4" />
              Transfer states
            </CardTitle>
            <CardDescription>
              A transfer is final once its state reads {humanize("COMPLETED")}.
              Anything else is still being processed by the bank.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      <CreateTransferDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        wallets={wallets}
      />
    </div>
  );
}

export default TransfersPanel;
