"use client";
import CarrierVessels from "@/components/logistics/carrier/CarrierVessels";

// ADM-09: every carrier's vessel records, on the same screen carriers use for
// their own fleet. Server state only; DELETE is a soft deactivation.
export default function Page() {
  return <CarrierVessels mode="admin" />;
}
