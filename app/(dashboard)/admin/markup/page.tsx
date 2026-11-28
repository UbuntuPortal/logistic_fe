"use client";
import AdminMarkup from "@/components/logistics/admin/AdminMarkup";
import { useLogisticsHydrate } from "@/lib/logistics/useLogisticsHydrate";

export default function Page() {
  const { reload } = useLogisticsHydrate({ adminRates: true });
  return <AdminMarkup onRefresh={reload} />;
}
