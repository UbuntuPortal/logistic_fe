"use client";
import AdminAuditLogs from "@/components/logistics/admin/AdminAuditLogs";
import { useLogisticsHydrate } from "@/lib/logistics/useLogisticsHydrate";

export default function Page() {
  useLogisticsHydrate({ auditLogs: true });
  return <AdminAuditLogs />;
}
