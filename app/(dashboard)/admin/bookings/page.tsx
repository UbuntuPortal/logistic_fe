"use client";
import AdminBookings from "@/components/logistics/admin/AdminBookings";

// Server-backed (ADM-10): the screen loads its own rows; no store hydration.
export default function Page() {
  return <AdminBookings />;
}
