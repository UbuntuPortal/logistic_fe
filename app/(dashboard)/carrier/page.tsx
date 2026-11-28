"use client";
import CarrierOverview from "@/components/logistics/carrier/CarrierOverview";
import { useLogisticsHydrate } from "@/lib/logistics/useLogisticsHydrate";

export default function Page() {
  useLogisticsHydrate({
    carrierRates: true,
    bookings: true,
    schedules: true,
    // For a carrier, `GET /logistics/carriers/` answers with its own record, so
    // this is where the dashboard learns its own name.
    adminCarriers: true,
  });
  return <CarrierOverview />;
}
