"use client";
import AdminCarriers from "@/components/logistics/admin/AdminCarriers";
import { useLogisticsHydrate } from "@/lib/logistics/useLogisticsHydrate";

export default function Page() {
  useLogisticsHydrate({ adminCarriers: true });
  return <AdminCarriers />;
}
