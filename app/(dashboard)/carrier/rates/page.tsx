"use client";
import CarrierRates from "@/components/logistics/carrier/CarrierRates";
import { useLogisticsHydrate } from "@/lib/logistics/useLogisticsHydrate";

export default function Page() {
  // `carrierRates` routes `GET /logistics/rates/` through the stripping adapter,
  // so Ubuntu's margin never reaches this page's store.
  useLogisticsHydrate({ carrierRates: true });
  return <CarrierRates />;
}
