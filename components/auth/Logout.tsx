// components/LogoutButton.tsx
"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export default function LogoutButton() {
  // This component can be styled or customized further if needed

  return (
    <button
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="flex w-full items-center gap-3 px-4 py-2 text-sm text-red-700 transition-colors hover:bg-red-50"
    >
      <LogOut className="h-4 w-4" />
      Sign Out
    </button>
  );
}
