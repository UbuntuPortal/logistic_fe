"use client";
import { ComingSoon } from "@/components/logistics/carrier/CarrierStates";
import { SUPPORT } from "@/lib/logistics/constants";

// There is no support-ticket API, so there is no inbox to show (admin FE
// guide §04). The seeded inbox from the original design is not ported, and the
// customer "send a message" page is not shown here either: an admin would be
// messaging themselves.
export default function Page() {
  return (
    <ComingSoon area="Admin" section="Support" title="Support Inbox">
      A support inbox needs a ticket API, which the platform does not have yet.
      Customer messages currently arrive at {SUPPORT.email}.
    </ComingSoon>
  );
}
