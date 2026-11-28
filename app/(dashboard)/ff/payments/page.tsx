"use client";
import { useLogisticsHydrate } from "@/lib/logistics/useLogisticsHydrate";
import PaymentsList from "@/components/logistics/payments/PaymentsList";

export default function Page() {
  useLogisticsHydrate({ bookings: true, payments: true });
  return <PaymentsList />;
}
