"use client";
import AdminRates from "@/components/logistics/admin/AdminRates";

// Server state via lib/logistics/admin/queries.ts — no store hydration and no
// seed-data fallback (admin FE guide, global done criteria).
export default function Page() {
  return <AdminRates />;
}
