"use client";
import AdminMarkupPolicies from "@/components/logistics/admin/AdminMarkupPolicies";
import { useLogisticsHydrate } from "@/lib/logistics/useLogisticsHydrate";

export default function Page() {
  useLogisticsHydrate({ markupPolicies: true });
  return <AdminMarkupPolicies />;
}
