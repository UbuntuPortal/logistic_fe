"use client";
import { ComingSoon } from "@/components/logistics/carrier/CarrierStates";

// User administration (admin FE guide Phase 5) has no platform API: there is no
// endpoint to list, invite, change the role of, deactivate or reset users, and
// `PATCH /auth/users/{id}/approve/` is broken on the backend. The original
// design's seeded user table and its local "invite" are not ported, because
// they would show invented people and report invitations that were never sent.
export default function Page() {
  return (
    <ComingSoon area="Admin" section="Users" title="User Management">
      Managing users needs a user-administration API, which the platform does
      not have yet. Customers and carriers can still register themselves from
      the sign-up page.
    </ComingSoon>
  );
}
