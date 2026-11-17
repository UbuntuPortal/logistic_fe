"use client";
import { ComingSoon } from "@/components/logistics/carrier/CarrierStates";

// FE-10: the platform has no vessels endpoint. Not linked from the menu.
export default function Page() {
  return (
    <ComingSoon section="Vessels" title="Fleet">
      Vessel management is not available in the carrier workspace yet.
    </ComingSoon>
  );
}
