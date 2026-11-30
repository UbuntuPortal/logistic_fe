"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowRightLeft,
  Building2,
  Briefcase,
  CheckCircle2,
  Download,
  Loader2,
  Plus,
  Send,
  Wallet,
} from "lucide-react";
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
  useCreatePayment,
  useCreateTransfer,
  usePayments,
  useTransfers,
  useWallets,
} from "@/hooks/useFintechData";
import { type VertoPayment, type VertoWallet } from "@/lib/fintech/apiTypes";
import { formatMoney, formatWalletDate, humanize } from "@/lib/fintech/format";
import { PAYMENT_PURPOSES } from "@/lib/fintech/paymentPurposes";
import {
  getLocalBeneficiaries,
  saveLocalBeneficiaries,
  type LocalBeneficiary,
} from "@/lib/fintech/localBeneficiaries";
import {
  EmptyState,
  SectionError,
  SectionLoading,
  StatusBadge,
} from "./walletUi";

type Destination = "payout" | "business" | "wallet";
type RecentOutgoing = {
  id: string;
  createdAt: string;
  amount: string;
  currency: string;
  state: string;
  label: string;
  reference: string;
};

const COUNTRY_BY_CURRENCY: Record<string, string> = {
  AED: "AE",
  AUD: "AU",
  CAD: "CA",
  CNY: "CN",
  ETB: "ET",
  EUR: "DE",
  GBP: "GB",
  GHS: "GH",
  INR: "IN",
  JPY: "JP",
  KES: "KE",
  NGN: "NG",
  SAR: "SA",
  TZS: "TZ",
  UGX: "UG",
  USD: "US",
  XAF: "CM",
  XOF: "SN",
  ZAR: "ZA",
  ZMW: "ZM",
};

function recipientCurrency(recipient: LocalBeneficiary): string {
  return recipient.currency;
}

function recipientName(recipient: LocalBeneficiary): string {
  return (
    recipient.customReferenceLabel || recipient.accountName || "Beneficiary"
  );
}

function amountIsValid(amount: string, currency: string): boolean {
  if (!/^\d+(\.\d{1,2})?$/.test(amount)) return false;
  const value = Number(amount);
  if (!Number.isFinite(value) || value <= 0) return false;
  if (["JPY", "XAF", "XOF"].includes(currency)) return Number.isInteger(value);
  if (currency === "KES")
    return Math.abs(value * 20 - Math.round(value * 20)) < 1e-8;
  return true;
}

function roundQuickAmount(value: number, currency: string): string {
  const step =
    currency === "KES"
      ? 0.05
      : ["JPY", "XAF", "XOF"].includes(currency)
        ? 1
        : 0.01;
  const rounded = Math.floor(value / step) * step;
  return step === 1 ? String(Math.floor(rounded)) : rounded.toFixed(2);
}

function downloadOutgoingCsv(rows: RecentOutgoing[]) {
  const quote = (value: string) => `"${value.replaceAll('"', '""')}"`;
  const csv = [
    ["Date", "Destination", "Reference", "Currency", "Amount", "Status"],
    ...rows.map(row => [
      row.createdAt,
      row.label,
      row.reference,
      row.currency,
      row.amount,
      row.state,
    ]),
  ]
    .map(row => row.map(quote).join(","))
    .join("\r\n");
  const url = URL.createObjectURL(
    new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" })
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "outgoing-payments.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function AddBeneficiaryDialog({
  open,
  onOpenChange,
  sourceWallet,
  onAddBeneficiary,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sourceWallet: VertoWallet | undefined;
  onAddBeneficiary: (beneficiary: LocalBeneficiary) => void;
}) {
  const [beneficiaryType, setBeneficiaryType] = useState<
    "company" | "individual" | "myOrganisation"
  >("company");
  const [paymentMode, setPaymentMode] = useState<
    "LOCAL" | "INTERNATIONAL" | "MOBILE_MONEY" | "HK_BANK"
  >("LOCAL");
  const [companyName, setCompanyName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [bankCode, setBankCode] = useState("");
  const [bankName, setBankName] = useState("");
  const [bankCountry, setBankCountry] = useState("");
  const [beneficiaryCountry, setBeneficiaryCountry] = useState("");
  const [beneficiaryAddress, setBeneficiaryAddress] = useState("");
  const [label, setLabel] = useState("");

  useEffect(() => {
    if (!open || !sourceWallet) return;
    const country = COUNTRY_BY_CURRENCY[sourceWallet.currency] ?? "";
    setBankCountry(country);
    setBeneficiaryCountry(country);
  }, [open, sourceWallet]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!sourceWallet) {
      toast.error("Beneficiary setup is not available for this currency");
      return;
    }
    if (
      !accountNumber.trim() ||
      !bankCode.trim() ||
      !bankName.trim() ||
      !bankCountry.trim()
    ) {
      toast.error("Complete the account and bank details");
      return;
    }
    if (beneficiaryType === "company" && !companyName.trim()) {
      toast.error("Enter the beneficiary company name");
      return;
    }
    if (
      beneficiaryType === "individual" &&
      (!firstName.trim() || !lastName.trim())
    ) {
      toast.error("Enter the beneficiary's first and last name");
      return;
    }
    const hasBeneficiaryAddress = Boolean(
      beneficiaryCountry.trim() || beneficiaryAddress.trim()
    );
    if (
      paymentMode === "INTERNATIONAL" &&
      (!beneficiaryCountry.trim() || !beneficiaryAddress.trim())
    ) {
      toast.error("International beneficiaries need an address and country");
      return;
    }
    if (
      hasBeneficiaryAddress &&
      (!beneficiaryCountry.trim() || !beneficiaryAddress.trim())
    ) {
      toast.error(
        "Complete both beneficiary address fields or leave both blank"
      );
      return;
    }

    const accountName =
      beneficiaryType === "company"
        ? companyName.trim()
        : beneficiaryType === "individual"
          ? [firstName.trim(), lastName.trim()].filter(Boolean).join(" ")
          : label.trim() || "My organisation";
    onAddBeneficiary({
      id: `BEN-${Date.now()}`,
      accountName,
      accountNumber: accountNumber.trim(),
      bankName: bankName.trim(),
      bankCode: bankCode.trim(),
      currency: sourceWallet.currency,
      country: beneficiaryCountry.trim() || bankCountry.trim(),
      paymentMode,
      status: "APPROVED",
      ...(label.trim() ? { customReferenceLabel: label.trim() } : {}),
    });
    toast.success("Beneficiary added");
    onOpenChange(false);
    setCompanyName("");
    setFirstName("");
    setLastName("");
    setAccountNumber("");
    setBankCode("");
    setBankName("");
    setBeneficiaryAddress("");
    setLabel("");
  };

  const mobileMoneyAvailable =
    sourceWallet?.currency === "KES" || sourceWallet?.currency === "TZS";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Add beneficiary</DialogTitle>
          <DialogDescription>
            Add an account for {sourceWallet?.currency ?? "this wallet"}.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="beneficiary-type">Beneficiary type</Label>
              <Select
                value={beneficiaryType}
                onValueChange={value =>
                  setBeneficiaryType(value as typeof beneficiaryType)
                }
              >
                <SelectTrigger id="beneficiary-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="company">Company</SelectItem>
                  <SelectItem value="individual">Individual</SelectItem>
                  <SelectItem value="myOrganisation">
                    My organisation
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="beneficiary-mode">Payout rail</Label>
              <Select
                value={paymentMode}
                onValueChange={value => {
                  const nextMode = value as typeof paymentMode;
                  setPaymentMode(nextMode);
                  if (nextMode === "HK_BANK") setBankCountry("HK");
                  else if (bankCountry === "HK")
                    setBankCountry(
                      COUNTRY_BY_CURRENCY[sourceWallet?.currency ?? ""] ?? ""
                    );
                }}
              >
                <SelectTrigger id="beneficiary-mode">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="LOCAL">Local bank</SelectItem>
                  <SelectItem value="INTERNATIONAL">
                    International bank
                  </SelectItem>
                  {mobileMoneyAvailable && (
                    <SelectItem value="MOBILE_MONEY">Mobile money</SelectItem>
                  )}
                  {sourceWallet?.currency === "CNY" && (
                    <SelectItem value="HK_BANK">
                      Hong Kong bank (CNY)
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          {beneficiaryType === "company" && (
            <div className="space-y-2">
              <Label htmlFor="beneficiary-company">Company name</Label>
              <Input
                id="beneficiary-company"
                value={companyName}
                onChange={event => setCompanyName(event.target.value)}
                required
              />
            </div>
          )}
          {beneficiaryType === "individual" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="beneficiary-first">First name</Label>
                <Input
                  id="beneficiary-first"
                  value={firstName}
                  onChange={event => setFirstName(event.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="beneficiary-last">Last name</Label>
                <Input
                  id="beneficiary-last"
                  value={lastName}
                  onChange={event => setLastName(event.target.value)}
                  required
                />
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="beneficiary-account">Account number</Label>
              <Input
                id="beneficiary-account"
                value={accountNumber}
                onChange={event => setAccountNumber(event.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="beneficiary-bank-code">Bank / routing code</Label>
              <Input
                id="beneficiary-bank-code"
                value={bankCode}
                onChange={event => setBankCode(event.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="beneficiary-bank">Bank / provider name</Label>
              <Input
                id="beneficiary-bank"
                value={bankName}
                onChange={event => setBankName(event.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="beneficiary-bank-country">
                Bank country (ISO 2-letter)
              </Label>
              <Input
                id="beneficiary-bank-country"
                maxLength={2}
                value={bankCountry}
                onChange={event =>
                  setBankCountry(event.target.value.toUpperCase())
                }
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="beneficiary-country">
                Beneficiary country (ISO 2-letter)
                {paymentMode === "INTERNATIONAL" ? " *" : ""}
              </Label>
              <Input
                id="beneficiary-country"
                maxLength={2}
                value={beneficiaryCountry}
                onChange={event =>
                  setBeneficiaryCountry(event.target.value.toUpperCase())
                }
                required={paymentMode === "INTERNATIONAL"}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="beneficiary-address">
                Beneficiary address
                {paymentMode === "INTERNATIONAL"
                  ? " *"
                  : " (required by some corridors)"}
              </Label>
              <Input
                id="beneficiary-address"
                value={beneficiaryAddress}
                onChange={event => setBeneficiaryAddress(event.target.value)}
                required={paymentMode === "INTERNATIONAL"}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="beneficiary-label">Label (optional)</Label>
            <Input
              id="beneficiary-label"
              maxLength={75}
              value={label}
              onChange={event => setLabel(event.target.value)}
              placeholder="e.g. Main supplier"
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
            <Button type="submit" disabled={!sourceWallet}>
              <Plus className="mr-2 h-4 w-4" />
              Add beneficiary
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function WalletPaymentsPanel() {
  const searchParams = useSearchParams();
  const requestedWalletId = searchParams.get("walletId") ?? "";
  const walletsQuery = useWallets();
  const paymentsQuery = usePayments();
  const transfersQuery = useTransfers();
  const createPayment = useCreatePayment();
  const createTransfer = useCreateTransfer();
  const [destination, setDestination] = useState<Destination>("payout");
  const [sourceId, setSourceId] = useState("");
  const [beneficiaries, setBeneficiaries] = useState<LocalBeneficiary[]>([]);
  const [recipientId, setRecipientId] = useState("");
  const [businessId, setBusinessId] = useState("");
  const [walletTargetMode, setWalletTargetMode] = useState<"wallet" | "verto">(
    "wallet"
  );
  const [walletTargetId, setWalletTargetId] = useState("");
  const [externalWalletId, setExternalWalletId] = useState("");
  const [amount, setAmount] = useState("");
  const [purposeId, setPurposeId] = useState(PAYMENT_PURPOSES[0].code);
  const [reference, setReference] = useState("");
  const [paymentId, setPaymentId] = useState("");
  const [transferRef, setTransferRef] = useState("");
  const [reviewOpen, setReviewOpen] = useState(false);
  const [addBeneficiaryOpen, setAddBeneficiaryOpen] = useState(false);
  const [currencyFilter, setCurrencyFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const wallets = useMemo(() => walletsQuery.data ?? [], [walletsQuery.data]);
  const sourceWallets = useMemo(
    () =>
      wallets.filter(
        wallet =>
          wallet.wallet_type === "standard" &&
          wallet.status === "ACTIVE" &&
          !wallet.is_disabled &&
          wallet.verto_wallet_id !== null
      ),
    [wallets]
  );
  const sourceWallet = sourceWallets.find(wallet => wallet.id === sourceId);
  const approvedRecipients = beneficiaries.filter(
    beneficiary => beneficiary.status === "APPROVED"
  );
  const currencyRecipients = approvedRecipients.filter(
    recipient =>
      sourceWallet && recipientCurrency(recipient) === sourceWallet.currency
  );
  const selectedRecipient = currencyRecipients.find(
    recipient => String(recipient.id) === recipientId
  );
  const walletTargets = sourceWallets.filter(
    wallet =>
      wallet.id !== sourceWallet?.id &&
      wallet.currency === sourceWallet?.currency
  );
  const selectedWalletTarget = walletTargets.find(
    wallet => String(wallet.verto_wallet_id) === walletTargetId
  );
  const selectedPurpose = PAYMENT_PURPOSES.find(
    purpose => purpose.code === purposeId
  );
  const destinationLabel =
    destination === "payout"
      ? selectedRecipient
        ? recipientName(selectedRecipient)
        : "Select approved beneficiary"
      : destination === "business"
        ? businessId
          ? `Verto business ${businessId}`
          : "Enter business ID"
        : walletTargetMode === "wallet"
          ? selectedWalletTarget
            ? `${selectedWalletTarget.currency} Wallet (${selectedWalletTarget.verto_wallet_id})`
            : "Select destination wallet"
          : externalWalletId
            ? `Verto wallet ${externalWalletId}`
            : "Enter Verto wallet ID";

  useEffect(() => {
    if (
      requestedWalletId &&
      sourceWallets.some(wallet => wallet.id === requestedWalletId)
    ) {
      setSourceId(requestedWalletId);
      return;
    }
    if (!sourceId && sourceWallets.length) setSourceId(sourceWallets[0].id);
  }, [requestedWalletId, sourceId, sourceWallets]);

  useEffect(() => {
    setBeneficiaries(getLocalBeneficiaries(sourceWallet?.company));
    setRecipientId("");
  }, [sourceWallet?.company]);

  useEffect(() => {
    setRecipientId("");
    setBusinessId("");
    setWalletTargetId("");
    setExternalWalletId("");
    setPurposeId(destination === "wallet" ? "" : PAYMENT_PURPOSES[0].code);
  }, [destination, sourceId]);

  useEffect(() => {
    if (
      currencyRecipients.length > 0 &&
      !currencyRecipients.some(
        recipient => String(recipient.id) === recipientId
      )
    ) {
      setRecipientId(String(currencyRecipients[0].id));
    }
  }, [currencyRecipients, recipientId]);

  const addBeneficiary = (beneficiary: LocalBeneficiary) => {
    const updated = [beneficiary, ...beneficiaries];
    setBeneficiaries(updated);
    saveLocalBeneficiaries(sourceWallet?.company, updated);
    setRecipientId(beneficiary.id);
    setPaymentId("");
    setTransferRef("");
  };

  const recentOutgoing = useMemo<RecentOutgoing[]>(() => {
    const walletByLocalId = new Map(wallets.map(wallet => [wallet.id, wallet]));
    const paymentRows: RecentOutgoing[] = (paymentsQuery.data ?? []).map(
      (payment: VertoPayment) => {
        const source = payment.source_wallet
          ? walletByLocalId.get(payment.source_wallet)
          : undefined;
        const targetLabel =
          payment.payment_type === "WALLET_PAYOUT"
            ? beneficiaries.find(
                recipient => String(recipient.id) === payment.target_account_id
              )
              ? recipientName(
                  beneficiaries.find(
                    recipient =>
                      String(recipient.id) === payment.target_account_id
                  ) as LocalBeneficiary
                )
              : "Bank payout"
            : payment.payment_type === "WALLET_TO_BUSINESS"
              ? `Business ${payment.target_company_id || "payment"}`
              : "Wallet payment";
        return {
          id: payment.id,
          createdAt: payment.created_at,
          amount: payment.source_amount ?? "0",
          currency: source?.currency ?? "",
          state: payment.state,
          label: targetLabel,
          reference:
            payment.custom_payment_reference ||
            payment.verto_reference ||
            payment.payment_id,
        };
      }
    );
    const transferRows: RecentOutgoing[] = (transfersQuery.data ?? []).map(
      transfer => ({
        id: `transfer-${transfer.id}`,
        createdAt: transfer.created_at,
        amount: transfer.amount,
        currency: transfer.currency,
        state: transfer.state,
        label: transfer.target_wallet
          ? walletByLocalId.get(transfer.target_wallet)
              ?.custom_reference_label || "Wallet transfer"
          : `Verto wallet ${transfer.target_wallet_id ?? "transfer"}`,
        reference:
          transfer.verto_reference || transfer.description || transfer.id,
      })
    );
    return [...paymentRows, ...transferRows].sort(
      (left, right) =>
        new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
    );
  }, [paymentsQuery.data, transfersQuery.data, wallets, beneficiaries]);

  const visibleOutgoing = recentOutgoing.filter(
    row =>
      (currencyFilter === "all" || row.currency === currencyFilter) &&
      (statusFilter === "all" || row.state.toLowerCase() === statusFilter)
  );

  const resetPaymentKey = () => {
    setPaymentId("");
    setTransferRef("");
  };

  const validatePayment = (): boolean => {
    if (!sourceWallet?.verto_wallet_id) {
      toast.error("Select an active standard wallet");
      return false;
    }
    if (!amountIsValid(amount, sourceWallet.currency)) {
      toast.error(`Enter a valid ${sourceWallet.currency} amount`);
      return false;
    }
    if (Number(amount) > Number(sourceWallet.available_balance)) {
      toast.error("Amount exceeds the available wallet balance");
      return false;
    }
    if (destination === "payout" && (!selectedRecipient || !purposeId)) {
      toast.error("Choose an approved beneficiary and payment purpose");
      return false;
    }
    if (
      destination === "business" &&
      (!/^\d+$/.test(businessId) || !purposeId)
    ) {
      toast.error("Enter a valid Verto business ID and payment purpose");
      return false;
    }
    if (destination === "wallet") {
      const targetId =
        walletTargetMode === "wallet"
          ? selectedWalletTarget?.verto_wallet_id
          : Number(externalWalletId);
      if (
        !targetId ||
        !Number.isSafeInteger(targetId) ||
        targetId <= 0 ||
        targetId === sourceWallet.verto_wallet_id
      ) {
        toast.error(
          "Choose a destination wallet or enter a valid Verto wallet ID"
        );
        return false;
      }
    }
    return true;
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!validatePayment()) return;
    setReviewOpen(true);
  };

  const confirmPayment = () => {
    if (!validatePayment() || !sourceWallet?.verto_wallet_id) return;
    setReviewOpen(false);
    if (destination === "wallet") {
      const targetId =
        walletTargetMode === "wallet"
          ? selectedWalletTarget?.verto_wallet_id
          : Number(externalWalletId);
      if (!targetId) return;
      const externalUniqueRef = transferRef || crypto.randomUUID();
      setTransferRef(externalUniqueRef);
      createTransfer.mutate(
        {
          amount: Number(amount).toFixed(2),
          currency: sourceWallet.currency,
          sourceWalletId: sourceWallet.verto_wallet_id,
          targetWalletId: targetId,
          externalUniqueRef,
          ...(reference.trim() ? { description: reference.trim() } : {}),
        },
        {
          onSuccess: () => {
            toast.success("Wallet transfer submitted");
            setAmount("");
            setReference("");
            resetPaymentKey();
          },
          onError: error =>
            toast.error("Transfer could not be confirmed", {
              description: error.message,
            }),
        }
      );
      return;
    }

    const nextPaymentId = paymentId || crypto.randomUUID();
    setPaymentId(nextPaymentId);
    createPayment.mutate(
      {
        paymentType:
          destination === "payout" ? "WALLET_PAYOUT" : "WALLET_TO_BUSINESS",
        paymentId: nextPaymentId,
        sourceWalletId: String(sourceWallet.verto_wallet_id),
        sourceAmount: Number(amount).toFixed(2),
        purposeId,
        ...(destination === "payout" && selectedRecipient
          ? { targetAccountId: String(selectedRecipient.id) }
          : {}),
        ...(destination === "business" ? { targetCompanyId: businessId } : {}),
        ...(reference.trim()
          ? { customPaymentReference: reference.trim() }
          : {}),
      },
      {
        onSuccess: payment => {
          toast.success(
            payment.state
              ? `Payment ${humanize(payment.state)}`
              : "Payment submitted"
          );
          setAmount("");
          setReference("");
          setPaymentId("");
        },
        onError: error =>
          toast.error("Payment could not be confirmed", {
            description: error.message,
          }),
      }
    );
  };

  const submitting = createPayment.isPending || createTransfer.isPending;
  const sourceAmount = Number(sourceWallet?.available_balance ?? 0);
  const amountExceedsBalance =
    Boolean(sourceWallet) &&
    amount.trim() !== "" &&
    Number.isFinite(Number(amount)) &&
    Number(amount) > sourceAmount;
  const currencyOptions = [
    ...new Set(recentOutgoing.map(row => row.currency).filter(Boolean)),
  ];
  const selectedWalletTargetId =
    walletTargetMode === "wallet"
      ? selectedWalletTarget?.verto_wallet_id
      : Number(externalWalletId);
  const paymentReady =
    Boolean(sourceWallet?.verto_wallet_id) &&
    amountIsValid(amount, sourceWallet?.currency ?? "") &&
    Number(amount) <= Number(sourceWallet?.available_balance ?? 0) &&
    (destination === "payout"
      ? Boolean(selectedRecipient && purposeId)
      : destination === "business"
        ? /^\d+$/.test(businessId) && Boolean(purposeId)
        : Number.isSafeInteger(selectedWalletTargetId) &&
          Number(selectedWalletTargetId) > 0 &&
          Number(selectedWalletTargetId) !== sourceWallet?.verto_wallet_id);

  if (walletsQuery.isLoading)
    return <SectionLoading label="Loading wallet payment options" />;
  if (walletsQuery.isError) {
    return (
      <SectionError
        message="We couldn't load your wallets."
        onRetry={() => void walletsQuery.refetch()}
      />
    );
  }

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(340px,0.9fr)]">
      <div className="space-y-5">
        <Card>
          <CardHeader className="pb-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Step 1 · Transfer type
            </p>
            <CardTitle className="text-xl">
              Select payment destination
            </CardTitle>
            <CardDescription>
              Choose how to route funds from your Ubuntu Wallet.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            {(
              [
                {
                  key: "payout",
                  title: "Wallet to Payout",
                  detail: "Withdraw to an approved beneficiary bank account",
                  icon: Building2,
                },
                {
                  key: "business",
                  title: "Wallet to Business",
                  detail: "Transfer to another verified business wallet",
                  icon: Briefcase,
                },
                {
                  key: "wallet",
                  title: "Wallet to Wallet",
                  detail: "Transfer between internal or platform wallets",
                  icon: Wallet,
                },
              ] as const
            ).map(option => {
              const Icon = option.icon;
              const active = destination === option.key;
              return (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => {
                    setDestination(option.key);
                    resetPaymentKey();
                  }}
                  className={`min-h-48 rounded-2xl border p-4 text-left transition-colors ${active ? "border-emerald-500 bg-emerald-50/70 ring-1 ring-emerald-400" : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"}`}
                >
                  <span
                    className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${active ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-700"}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span
                    className={`mb-2 inline-flex rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700 ${active ? "visible" : "invisible"}`}
                    aria-hidden={!active}
                  >
                    Active
                  </span>
                  <span className="block font-bold text-slate-900">
                    {option.title}
                  </span>
                  <span className="mt-1 block text-sm leading-5 text-slate-500">
                    {option.detail}
                  </span>
                </button>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Step 2 · Payment details
            </p>
            <CardTitle className="text-xl">
              {destination === "payout"
                ? "Wallet to Payout Details"
                : destination === "business"
                  ? "Wallet to Business Details"
                  : "Wallet to Wallet Details"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {sourceWallets.length === 0 ? (
              <EmptyState
                title="No active payment wallet"
                description="An active standard wallet is needed to send funds."
              />
            ) : (
              <form onSubmit={submit} className="space-y-5">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <Label htmlFor="payment-source">
                      Source wallet to debit *
                    </Label>
                    {sourceWallet && (
                      <span className="text-xs text-slate-500">
                        Available:{" "}
                        <strong className="font-mono text-slate-800">
                          {formatMoney(
                            sourceWallet.available_balance,
                            sourceWallet.currency
                          )}
                        </strong>
                      </span>
                    )}
                  </div>
                  <Select
                    value={sourceId}
                    onValueChange={value => {
                      setSourceId(value);
                      setAmount("");
                      setReference("");
                      resetPaymentKey();
                    }}
                  >
                    <SelectTrigger id="payment-source">
                      <SelectValue placeholder="Select source wallet" />
                    </SelectTrigger>
                    <SelectContent>
                      {sourceWallets.map(wallet => (
                        <SelectItem key={wallet.id} value={wallet.id}>
                          {wallet.currency} Wallet ({wallet.verto_wallet_id}) —
                          Available:{" "}
                          {formatMoney(
                            wallet.available_balance,
                            wallet.currency
                          )}{" "}
                          [Total:{" "}
                          {formatMoney(wallet.total_balance, wallet.currency)}]
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {destination === "payout" && (
                  <div className="space-y-2 border-t border-slate-200 pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Label htmlFor="payout-beneficiary">
                        Beneficiary account (approved only) *
                      </Label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-8 text-emerald-700"
                        onClick={() => setAddBeneficiaryOpen(true)}
                        disabled={!sourceWallet}
                      >
                        <Plus className="mr-1 h-4 w-4" /> Add beneficiary
                      </Button>
                    </div>
                    <Select
                      value={recipientId}
                      onValueChange={value => {
                        setRecipientId(value);
                        resetPaymentKey();
                      }}
                      disabled={
                        !sourceWallet || currencyRecipients.length === 0
                      }
                    >
                      <SelectTrigger id="payout-beneficiary">
                        <SelectValue placeholder="Select approved beneficiary" />
                      </SelectTrigger>
                      <SelectContent>
                        {currencyRecipients.map(recipient => (
                          <SelectItem key={recipient.id} value={recipient.id}>
                            {recipientName(recipient)} — {recipient.bankName} (
                            {recipientCurrency(recipient)})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {selectedRecipient ? (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-3 text-sm">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-900">
                            {recipientName(selectedRecipient)}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {selectedRecipient.bankName} ·{" "}
                            {selectedRecipient.accountNumber
                              ? `•••• ${selectedRecipient.accountNumber.slice(-4)}`
                              : "Account on file"}{" "}
                            · {recipientCurrency(selectedRecipient)}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Approved
                        </span>
                      </div>
                    ) : (
                      currencyRecipients.length === 0 &&
                      sourceWallet && (
                        <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                          Add a beneficiary for {sourceWallet.currency} to
                          continue.
                        </p>
                      )
                    )}
                  </div>
                )}

                {destination === "business" && (
                  <div className="space-y-2 border-t border-slate-200 pt-4">
                    <Label htmlFor="payment-business-id">
                      Verified Verto business ID *
                    </Label>
                    <Input
                      id="payment-business-id"
                      inputMode="numeric"
                      value={businessId}
                      onChange={event => {
                        setBusinessId(event.target.value);
                        resetPaymentKey();
                      }}
                      placeholder="Enter the business ID"
                      required
                    />
                  </div>
                )}

                {destination === "wallet" && (
                  <div className="space-y-4 border-t border-slate-200 pt-4">
                    <div className="space-y-2">
                      <Label htmlFor="wallet-recipient-mode">
                        Wallet destination *
                      </Label>
                      <Select
                        value={walletTargetMode}
                        onValueChange={value => {
                          setWalletTargetMode(value as typeof walletTargetMode);
                          setWalletTargetId("");
                          setExternalWalletId("");
                          resetPaymentKey();
                        }}
                      >
                        <SelectTrigger id="wallet-recipient-mode">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="wallet">My wallet</SelectItem>
                          <SelectItem value="verto">
                            Another Verto wallet
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {walletTargetMode === "wallet" ? (
                      <div className="space-y-2">
                        <Label htmlFor="wallet-recipient">
                          Destination wallet *
                        </Label>
                        <Select
                          value={walletTargetId}
                          onValueChange={value => {
                            setWalletTargetId(value);
                            resetPaymentKey();
                          }}
                          disabled={!sourceWallet || walletTargets.length === 0}
                        >
                          <SelectTrigger id="wallet-recipient">
                            <SelectValue placeholder="Select destination wallet" />
                          </SelectTrigger>
                          <SelectContent>
                            {walletTargets.map(wallet => (
                              <SelectItem
                                key={wallet.id}
                                value={String(wallet.verto_wallet_id)}
                              >
                                {wallet.currency} Wallet (
                                {wallet.verto_wallet_id}) —{" "}
                                {formatMoney(
                                  wallet.available_balance,
                                  wallet.currency
                                )}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {sourceWallet && walletTargets.length === 0 && (
                          <p className="text-xs text-slate-500">
                            No other {sourceWallet.currency} wallet is
                            available. Choose another Verto wallet.
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Label htmlFor="external-wallet-id">
                          Verto wallet ID *
                        </Label>
                        <Input
                          id="external-wallet-id"
                          inputMode="numeric"
                          value={externalWalletId}
                          onChange={event => {
                            setExternalWalletId(event.target.value);
                            resetPaymentKey();
                          }}
                          placeholder="e.g. 85330"
                        />
                      </div>
                    )}
                  </div>
                )}

                {destination !== "wallet" && (
                  <div className="space-y-2 border-t border-slate-200 pt-4">
                    <Label htmlFor="payment-purpose">Payment purpose *</Label>
                    <Select
                      value={purposeId}
                      onValueChange={value => {
                        setPurposeId(value);
                        resetPaymentKey();
                      }}
                      disabled={!sourceWallet}
                    >
                      <SelectTrigger id="payment-purpose">
                        <SelectValue placeholder="Select payment purpose" />
                      </SelectTrigger>
                      <SelectContent>
                        {PAYMENT_PURPOSES.map(purpose => (
                          <SelectItem key={purpose.id} value={purpose.code}>
                            {purpose.label} — {purpose.description}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="space-y-2 border-t border-slate-200 pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Label htmlFor="payment-amount">
                      Amount to send *
                      {sourceWallet ? ` (${sourceWallet.currency})` : ""}
                    </Label>
                    <div className="flex items-center gap-1">
                      {[25, 50, 100].map(percent => (
                        <Button
                          key={percent}
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 px-2 text-xs"
                          onClick={() => {
                            setAmount(
                              roundQuickAmount(
                                (sourceAmount * percent) / 100,
                                sourceWallet?.currency ?? "USD"
                              )
                            );
                            resetPaymentKey();
                          }}
                          disabled={!sourceWallet}
                        >
                          {percent === 100 ? "Max" : `${percent}%`}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <Input
                    id="payment-amount"
                    inputMode="decimal"
                    value={amount}
                    aria-invalid={amountExceedsBalance}
                    onChange={event => {
                      setAmount(event.target.value);
                      resetPaymentKey();
                    }}
                    placeholder="0.00"
                    required
                  />
                  {amountExceedsBalance && sourceWallet && (
                    <p
                      className="text-sm font-medium text-red-600"
                      role="alert"
                    >
                      Amount exceeds available wallet balance of{" "}
                      {formatMoney(
                        String(sourceWallet.available_balance ?? 0),
                        sourceWallet.currency
                      )}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="payment-reference">
                    Payment reference (optional)
                  </Label>
                  <Input
                    id="payment-reference"
                    value={reference}
                    onChange={event => {
                      setReference(event.target.value);
                      resetPaymentKey();
                    }}
                    maxLength={destination === "payout" ? 35 : 100}
                    placeholder="e.g. Supplier invoice 1024"
                  />
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-slate-900">
                      Payment summary
                    </h3>
                    <span
                      className={`text-xs font-medium ${paymentReady ? "text-emerald-700" : "text-slate-500"}`}
                    >
                      {paymentReady
                        ? "Ready for review"
                        : "Complete required details"}
                    </span>
                  </div>
                  <dl className="space-y-2 text-xs sm:text-sm">
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500">Transfer type</dt>
                      <dd className="text-right font-medium text-slate-800">
                        {destination === "payout"
                          ? "Wallet to Payout"
                          : destination === "business"
                            ? "Wallet to Business"
                            : "Wallet to Wallet"}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500">Source debit</dt>
                      <dd className="text-right font-medium text-slate-800">
                        {sourceWallet
                          ? `${sourceWallet.currency} Wallet (${sourceWallet.verto_wallet_id})`
                          : "—"}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500">Destination</dt>
                      <dd className="max-w-[65%] truncate text-right font-medium text-slate-800">
                        {destinationLabel}
                      </dd>
                    </div>
                    {destination !== "wallet" && (
                      <div className="flex justify-between gap-4">
                        <dt className="text-slate-500">Payment purpose</dt>
                        <dd className="max-w-[65%] truncate text-right font-medium text-slate-800">
                          {selectedPurpose
                            ? selectedPurpose.label
                            : "Select payment purpose"}
                        </dd>
                      </div>
                    )}
                    <div className="flex justify-between gap-4 border-t border-slate-200 pt-2">
                      <dt className="text-slate-500">Amount to send</dt>
                      <dd className="font-mono font-bold text-slate-950">
                        {sourceWallet
                          ? formatMoney(amount || "0", sourceWallet.currency)
                          : "—"}
                      </dd>
                    </div>
                    {reference.trim() && (
                      <div className="flex justify-between gap-4">
                        <dt className="text-slate-500">Reference</dt>
                        <dd className="max-w-[65%] truncate text-right font-medium text-slate-800">
                          {reference.trim()}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>

                <div className="flex justify-end border-t border-slate-200 pt-4">
                  <Button type="submit" disabled={submitting || !paymentReady}>
                    {submitting ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="mr-2 h-4 w-4" />
                    )}
                    {destination === "wallet"
                      ? "Review transfer"
                      : "Review & Authorise Payment"}
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="xl:sticky xl:top-6">
        <CardHeader className="border-b border-slate-200">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle>Recent outgoing payments</CardTitle>
              <CardDescription>
                History of payouts and wallet transfers
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => downloadOutgoingCsv(visibleOutgoing)}
                disabled={!visibleOutgoing.length}
              >
                <Download className="mr-2 h-4 w-4" />
                CSV
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  void paymentsQuery.refetch();
                  void transfersQuery.refetch();
                }}
                disabled={paymentsQuery.isFetching || transfersQuery.isFetching}
              >
                {paymentsQuery.isFetching || transfersQuery.isFetching ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <ArrowRightLeft className="mr-2 h-4 w-4" />
                )}
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 p-0">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 p-4">
            <Select value={currencyFilter} onValueChange={setCurrencyFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Currencies" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All currencies</SelectItem>
                {currencyOptions.map(currency => (
                  <SelectItem key={currency} value={currency}>
                    {currency}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="All status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All status</SelectItem>
                {[
                  ...new Set(
                    recentOutgoing
                      .map(row => row.state.toLowerCase())
                      .filter(Boolean)
                  ),
                ].map(state => (
                  <SelectItem key={state} value={state}>
                    {humanize(state)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {paymentsQuery.isLoading || transfersQuery.isLoading ? (
            <div className="p-6">
              <SectionLoading label="Loading outgoing payments" />
            </div>
          ) : paymentsQuery.isError || transfersQuery.isError ? (
            <div className="p-4">
              <SectionError
                message="Some outgoing payment history could not be loaded."
                onRetry={() => {
                  void paymentsQuery.refetch();
                  void transfersQuery.refetch();
                }}
              />
            </div>
          ) : visibleOutgoing.length === 0 ? (
            <div className="p-5">
              <EmptyState
                title="No outgoing payments yet"
                description="Payouts and wallet transfers will appear here."
              />
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {visibleOutgoing.slice(0, 10).map(row => (
                <div
                  key={row.id}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {row.label}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {formatWalletDate(row.createdAt)} · {row.reference}
                    </p>
                    <div className="mt-1">
                      <StatusBadge status={row.state} />
                    </div>
                  </div>
                  <p className="shrink-0 text-sm font-bold text-slate-900">
                    {row.currency
                      ? formatMoney(row.amount, row.currency)
                      : row.amount}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <AddBeneficiaryDialog
        open={addBeneficiaryOpen}
        onOpenChange={setAddBeneficiaryOpen}
        sourceWallet={sourceWallet}
        onAddBeneficiary={addBeneficiary}
      />

      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {destination === "wallet"
                ? "Review wallet transfer"
                : "Review and authorise payment"}
            </DialogTitle>
            <DialogDescription>
              Check the payment details before sending this instruction to
              Ubuntu Africa Trade Bank.
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-slate-700">
                Payment summary
              </span>
              <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                {destination === "wallet"
                  ? "Ready to confirm"
                  : "Ready to authorise"}
              </span>
            </div>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Transfer type</dt>
                <dd className="text-right font-medium text-slate-900">
                  {destination === "payout"
                    ? "Wallet to Payout"
                    : destination === "business"
                      ? "Wallet to Business"
                      : "Wallet to Wallet"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Source wallet</dt>
                <dd className="text-right font-medium text-slate-900">
                  {sourceWallet
                    ? `${sourceWallet.currency} Wallet (${sourceWallet.verto_wallet_id})`
                    : "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Destination</dt>
                <dd className="text-right font-medium text-slate-900">
                  {destinationLabel}
                </dd>
              </div>
              {destination !== "wallet" && (
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Payment purpose</dt>
                  <dd className="text-right font-medium text-slate-900">
                    {selectedPurpose ? selectedPurpose.label : "—"}
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-4 border-t border-slate-200 pt-3">
                <dt className="text-slate-500">Amount to send</dt>
                <dd className="font-mono text-base font-bold text-slate-950">
                  {sourceWallet
                    ? formatMoney(amount || "0", sourceWallet.currency)
                    : amount}
                </dd>
              </div>
              {reference.trim() && (
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Payment reference</dt>
                  <dd className="max-w-[65%] text-right font-medium text-slate-900">
                    {reference.trim()}
                  </dd>
                </div>
              )}
            </dl>
          </div>
          <p className="text-xs text-slate-500">
            Any applicable bank fees and final processing status are confirmed
            by UATB.
          </p>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setReviewOpen(false)}
              disabled={submitting}
            >
              Back to edit
            </Button>
            <Button
              type="button"
              onClick={confirmPayment}
              disabled={submitting}
            >
              {submitting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Send className="mr-2 h-4 w-4" />
              )}
              {destination === "wallet"
                ? "Confirm transfer"
                : "Authorise payment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
