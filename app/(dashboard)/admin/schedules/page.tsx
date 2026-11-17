"use client";
import AdminSchedules from "@/components/logistics/admin/AdminSchedules";
import { useLogisticsHydrate } from "@/lib/logistics/useLogisticsHydrate";

export default function Page() {
  useLogisticsHydrate({ schedules: true });
  return <AdminSchedules />;
}
