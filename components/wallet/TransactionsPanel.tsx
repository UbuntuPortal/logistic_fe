"use client";
// Transactions: payment requests as recorded by the bank. Read-only — the
// published API exposes payment listing but no create-payment route.

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { usePayments, useWallets } from "@/hooks/useFintechData";
import { formatMoney, formatWalletDate, humanize } from "@/lib/fintech/format";
import {
  EmptyState,
  SectionError,
  SectionLoading,
  StatusBadge,
} from "./walletUi";

export function TransactionsPanel() {
  const paymentsQuery = usePayments();
  const walletsQuery = useWallets();
  const payments = paymentsQuery.data ?? [];
  const currencyByWalletId = new Map(
    (walletsQuery.data ?? []).map(wallet => [wallet.id, wallet.currency])
  );

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Transactions</h2>
        <p className="text-sm text-gray-600">
          Payment activity on your bank account.
        </p>
      </div>

      {paymentsQuery.isLoading ? (
        <SectionLoading label="Loading transactions" />
      ) : paymentsQuery.isError ? (
        <SectionError
          message="We couldn't load your transactions."
          onRetry={() => void paymentsQuery.refetch()}
        />
      ) : payments.length === 0 ? (
        <EmptyState
          title="No transactions yet"
          description="Payments made to or from your wallets will appear here."
        />
      ) : (
        <Card>
          <CardContent className="overflow-x-auto pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>State</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map(payment => {
                  const currency =
                    (payment.source_wallet &&
                      currencyByWalletId.get(payment.source_wallet)) ??
                    "";
                  return (
                    <TableRow key={payment.id}>
                      <TableCell className="text-sm text-gray-600">
                        {formatWalletDate(payment.created_at)}
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {payment.custom_payment_reference ||
                          payment.verto_reference ||
                          payment.payment_id}
                      </TableCell>
                      <TableCell className="text-sm">
                        {humanize(payment.payment_type)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={payment.state} />
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {payment.source_amount
                          ? formatMoney(payment.source_amount, currency)
                          : "—"}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Payment requests</CardTitle>
          <CardDescription>
            The bank publishes payment listing to this dashboard. Creating
            payouts still happens in the bank&apos;s payment flow and is not
            exposed here yet.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}

export default TransactionsPanel;
