"use client";
import CarrierSchedules from "@/components/logistics/carrier/CarrierSchedules";
import { useLogisticsHydrate } from "@/lib/logistics/useLogisticsHydrate";

export default function Page() {
  useLogisticsHydrate({ schedules: true });
  return <CarrierSchedules />;
}
