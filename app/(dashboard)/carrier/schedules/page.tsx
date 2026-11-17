"use client";
import { ComingSoon } from "@/components/logistics/carrier/CarrierStates";

// FE-10: no carrier-facing schedules endpoint. Not linked from the menu.
export default function Page() {
  return (
    <ComingSoon section="Schedules" title="Sailing Schedules">
      Managing sailing schedules from the carrier workspace is not available
      yet. Ubuntu Africa operations maintains schedules on your behalf.
    </ComingSoon>
  );
}
