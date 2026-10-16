"use client";
import { useLogisticsHydrate } from "@/lib/logistics/useLogisticsHydrate";
import BookingPage from "@/components/logistics/booking/BookingPage";

export default function Page() {
  // The booking wizard resolves rates for the lane it is on, so the rate
  // catalogue is loaded up front.
  useLogisticsHydrate({ rates: true });
  return <BookingPage />;
}
