"use client";
import CarrierVessels from "@/components/logistics/carrier/CarrierVessels";
import { useLogisticsHydrate } from "@/lib/logistics/useLogisticsHydrate";

export default function Page() {
  // Vessels are derived from schedules, so this hydrates the same domain.
  useLogisticsHydrate({ schedules: true });
  return <CarrierVessels />;
}
