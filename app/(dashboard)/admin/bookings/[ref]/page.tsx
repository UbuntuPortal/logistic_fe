"use client";
import BookingDetail from "@/components/logistics/bookings/BookingDetail";
import { useLogisticsHydrate } from "@/lib/logistics/useLogisticsHydrate";

export default function Page({ params }: { params: { ref: string } }) {
  useLogisticsHydrate({ bookingRef: params.ref, documentRef: params.ref });
  return <BookingDetail id={params.ref} />;
}
