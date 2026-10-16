"use client";
import CarrierBookings from "@/components/logistics/carrier/CarrierBookings";
import { useLogisticsHydrate } from "@/lib/logistics/useLogisticsHydrate";

export default function Page() {
  useLogisticsHydrate({ bookings: true });
  return <CarrierBookings />;
}
