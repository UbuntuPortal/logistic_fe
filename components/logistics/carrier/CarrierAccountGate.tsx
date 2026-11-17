"use client";
import { useEffect, type ReactNode } from "react";
import { signOut } from "next-auth/react";
import { Link2Off } from "lucide-react";
import { handleUnauthorized } from "@/lib/logistics/api/client";
import { useCarrierSession } from "@/lib/logistics/carrier/queries";
import { LoadingState } from "./CarrierStates";

/**
 * FE-01: the carrier workspace renders only for a session that carries a
 * platform-assigned `carrier_id`. Middleware already enforces the role; this
 * enforces the link, and never lets the user type or choose a carrier.
 */
export function CarrierAccountGate({ children }: { children: ReactNode }) {
  const { status, carrierId, sessionError } = useCarrierSession();

  // The access token could not be renewed: end the session cleanly rather
  // than firing requests that will all 401.
  useEffect(() => {
    if (sessionError) handleUnauthorized();
  }, [sessionError]);

  if (status === "loading" || sessionError) {
    return <LoadingState label="Checking your session…" />;
  }

  if (!carrierId) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-warning/15 text-warning-foreground">
          <Link2Off className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-xl font-black text-foreground">
          Your account isn&apos;t linked to a carrier yet
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Ubuntu Africa operations links each carrier account to its carrier
          record. Until that is done, rates and bookings are unavailable. If
          your account was linked recently, sign out and sign back in.
        </p>
        <button
          onClick={() => void signOut({ callbackUrl: "/login" })}
          className="mt-6 rounded-xl border border-border bg-card px-4 py-2 text-sm font-bold hover:bg-muted"
        >
          Sign out
        </button>
      </div>
    );
  }

  return <>{children}</>;
}
