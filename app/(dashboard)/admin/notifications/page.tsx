"use client";
import AdminNotifications from "@/components/logistics/admin/AdminNotifications";
import { useLogisticsHydrate } from "@/lib/logistics/useLogisticsHydrate";

export default function Page() {
  useLogisticsHydrate({ notifications: true });
  return <AdminNotifications />;
}
