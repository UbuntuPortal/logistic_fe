"use client";
import AdminRates from "@/components/logistics/admin/AdminRates";
import { useLogisticsHydrate } from "@/lib/logistics/useLogisticsHydrate";

export default function Page() {
  useLogisticsHydrate({ adminRates: true });
  return <AdminRates />;
}
