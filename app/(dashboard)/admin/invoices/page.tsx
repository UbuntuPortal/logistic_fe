"use client";
import AdminInvoices from "@/components/logistics/admin/AdminInvoices";

// Server-backed: the screen loads invoices itself; no store hydration.
export default function Page() {
  return <AdminInvoices />;
}
