"use client";
import AdminOverview from "@/components/logistics/admin/AdminOverview";

// Server state via lib/logistics/admin/queries.ts — no store hydration and no
// seed-data fallback (admin FE guide, global done criteria).
export default function Page() {
  return <AdminOverview />;
}
