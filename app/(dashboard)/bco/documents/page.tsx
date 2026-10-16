"use client";
// Hydration is a side effect on the shared store, so it lives in a thin client
// wrapper rather than the page itself.

import { useLogisticsHydrate } from "@/lib/logistics/useLogisticsHydrate";
import DocumentsPage from "@/components/logistics/documents/DocumentsPage";

export default function Page() {
  useLogisticsHydrate({ bookings: true });
  return <DocumentsPage />;
}
