"use client";
import Link from "next/link";
import { Download } from "lucide-react";
import {
  StatusBadge,
  type Tone,
} from "@/components/logistics/common/StatusBadge";
import { dt } from "@/lib/logistics/format";
import { describeAdminError } from "@/lib/logistics/admin/queries";
import {
  invoicePdfHref,
  invoiceStatus,
  useAdminInvoices,
} from "@/lib/logistics/admin/records";
import { bookingMoney } from "./AdminBookings";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/logistics/carrier/CarrierStates";

// Invoices as finance issued them (`GET /logistics/invoices/`). Read-only:
// numbers, amounts, due dates and status are the server's, with overdue taken
// from `effective_status` rather than worked out from dates here. The PDF is
// the platform's, fetched through the same-origin proxy that attaches the
// session token.

const TONE: Record<string, Tone> = {
  paid: "green",
  pending: "amber",
  overdue: "red",
};

export default function AdminInvoices() {
  const list = useAdminInvoices();
  const page = list.data;

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 lg:px-8">
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Admin / Invoices
        </div>
        <h1 className="mt-1 text-2xl font-black text-foreground">Invoices</h1>
        <p className="text-sm text-muted-foreground">
          Issued by the platform when a customer checks out. Read-only.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        {list.isLoading ? (
          <LoadingState label="Loading invoices…" />
        ) : list.isError ? (
          <ErrorState
            error={list.error}
            onRetry={() => list.refetch()}
            retrying={list.isFetching}
            describe={describeAdminError}
          />
        ) : !page || page.rows.length === 0 ? (
          <EmptyState>No invoices have been issued yet.</EmptyState>
        ) : (
          <>
            {page.partial && (
              <p className="border-b border-border px-5 py-2 text-xs text-muted-foreground">
                Showing {page.rows.length}
                {page.total !== null ? ` of ${page.total}` : ""} invoices.
              </p>
            )}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-surface text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3 text-left">Invoice</th>
                    <th className="px-5 py-3 text-left">Booking</th>
                    <th className="px-5 py-3 text-right">Amount</th>
                    <th className="px-5 py-3 text-left">Issued</th>
                    <th className="px-5 py-3 text-left">Due</th>
                    <th className="px-5 py-3 text-left">Paid</th>
                    <th className="px-5 py-3 text-left">Status</th>
                    <th className="px-5 py-3 text-right" />
                  </tr>
                </thead>
                <tbody>
                  {page.rows.map(i => {
                    const status = invoiceStatus(i);
                    return (
                      <tr
                        key={i.ref}
                        className="border-t border-border hover:bg-surface"
                      >
                        <td className="px-5 py-3 font-mono text-xs font-bold text-foreground">
                          {i.ref}
                        </td>
                        <td className="px-5 py-3 font-mono text-xs">
                          {i.booking_ref ? (
                            <Link
                              href={`/admin/bookings/${encodeURIComponent(i.booking_ref)}`}
                              className="font-bold text-primary hover:underline"
                            >
                              {i.booking_ref}
                            </Link>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="px-5 py-3 text-right font-bold">
                          {bookingMoney(i.amount, i.currency)}
                        </td>
                        <td className="px-5 py-3 text-muted-foreground">
                          {i.issued_at ? dt(i.issued_at) : "—"}
                        </td>
                        <td className="px-5 py-3 text-muted-foreground">
                          {i.due_at ? dt(i.due_at) : "—"}
                        </td>
                        <td className="px-5 py-3 text-muted-foreground">
                          {i.paid_at ? dt(i.paid_at) : "—"}
                        </td>
                        <td className="px-5 py-3">
                          <StatusBadge tone={TONE[status] ?? "slate"}>
                            {status}
                          </StatusBadge>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <a
                            href={invoicePdfHref(i.ref)}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Download ${i.ref}`}
                            className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                          >
                            <Download className="h-3 w-3" /> PDF
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
