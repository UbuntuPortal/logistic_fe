"use client";

import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { handleUnauthorized } from "@/lib/logistics/api/client";

// The auth service has no token-refresh endpoint (admin FE guide, ADM-00): an
// expired or failed session ends here. `handleUnauthorized` signs out once —
// which revokes the refresh token server-side (auth.ts `events.signOut`) — and
// returns the user to this page after they sign in again.
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();

  useEffect(() => {
    if (!session) return;
    const expired =
      !!session.user?.accessTokenExpires &&
      Date.now() >= session.user.accessTokenExpires;
    if (session.error || expired) {
      handleUnauthorized();
      return;
    }
    // Sign out at the moment of expiry, not on the next request that 401s.
    const ms = (session.user?.accessTokenExpires ?? 0) - Date.now();
    if (ms > 0 && ms < 2 ** 31) {
      const timer = setTimeout(handleUnauthorized, ms);
      return () => clearTimeout(timer);
    }
  }, [session]);

  if (status === "loading") return null;

  return <>{children}</>;
}
