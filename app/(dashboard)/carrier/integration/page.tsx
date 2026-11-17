"use client";
import { ComingSoon } from "@/components/logistics/carrier/CarrierStates";

// FE-10: no carrier self-service integration workflow. The admin-only
// carrier-integration key endpoint is deliberately not wired here, and no API
// key, endpoint test or go-live approval is simulated.
export default function Page() {
  return (
    <ComingSoon section="Integration" title="API Integration">
      Direct carrier API integration is not available yet. Submit rates on the
      My Rates page; bookings routed to you appear under Bookings.
    </ComingSoon>
  );
}
