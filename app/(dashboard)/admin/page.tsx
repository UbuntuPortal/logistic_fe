"use client";
import AdminOverview from "@/components/logistics/admin/AdminOverview";
import { useLogisticsHydrate } from "@/lib/logistics/useLogisticsHydrate";

export default function Page() {
  useLogisticsHydrate({ bookings: true, rates: true, notifications: true });
  return <AdminOverview />;
}
