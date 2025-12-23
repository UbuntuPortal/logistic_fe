"use client";

import { signOut, useSession } from "next-auth/react";
import { useEffect } from "react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();

  useEffect(() => {
    console.log(session);
    if (
      session?.user.accessTokenExpires &&
      Date.now() > session.user.accessTokenExpires
    ) {
      signOut({ callbackUrl: "/login" });
    }
  }, [session]);

  if (status === "loading") return null;

  return <>{children}</>;
}
