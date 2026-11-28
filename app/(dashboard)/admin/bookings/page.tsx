"use client";
import AdminBookings from "@/components/logistics/admin/AdminBookings";
import { useLogisticsHydrate } from "@/lib/logistics/useLogisticsHydrate";

export default function Page() {
  useLogisticsHydrate({ bookings: true });
  return <AdminBookings />;
}
