// components/LogoutButton.tsx
"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { clearFintechSession } from "@/lib/fintech/store";

export default function LogoutButton() {
  // This component can be styled or customized further if needed

  // Wallet state is local to this browser session; clear it before sign-out so
  // no fintech token survives in memory. The backend has no fintech revoke
  // route yet, and the fintech refresh token lives only in the JWT, which
  // signOut discards.
  const handleSignOut = () => {
    clearFintechSession();
    void signOut({ callbackUrl: "/login" });
  };

  return (
    <button
      onClick={handleSignOut}
      className="flex w-full items-center gap-3 px-4 py-2 text-sm text-red-700 transition-colors hover:bg-red-50"
    >
      <LogOut className="h-4 w-4" />
      Sign Out
    </button>
  );
}
