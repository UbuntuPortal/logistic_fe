"use client";
import AdminBookingDetail from "@/components/logistics/admin/AdminBookingDetail";

// Server-backed (ADM-10 … ADM-13): the booking, its documents and the
// submission route are each loaded from the platform; no store hydration.
export default function Page({ params }: { params: { ref: string } }) {
  return <AdminBookingDetail bookingRef={params.ref} />;
}
