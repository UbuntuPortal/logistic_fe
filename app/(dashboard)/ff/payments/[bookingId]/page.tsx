"use client";
import PaymentDetail from "@/components/logistics/payments/PaymentDetail";
import { useLogisticsHydrate } from "@/lib/logistics/useLogisticsHydrate";

export default function Page({ params }: { params: { bookingId: string } }) {
  useLogisticsHydrate({ bookingRef: params.bookingId });
  return <PaymentDetail bookingId={params.bookingId} />;
}
