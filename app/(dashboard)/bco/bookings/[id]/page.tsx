"use client";
import BookingDetail from "@/components/logistics/bookings/BookingDetail";
import { useLogisticsHydrate } from "@/lib/logistics/useLogisticsHydrate";

export default function Page({ params }: { params: { id: string } }) {
  useLogisticsHydrate({ bookingRef: params.id, documentRef: params.id });
  return <BookingDetail id={params.id} />;
}
