"use client";

import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { ProfileContent } from "./ProfileContent";
export default function UserProfile() {
  const { status } = useSession({
    required: true,
    onUnauthenticated() {
      redirect("/login");
    },
  });

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FCFCFD] p-6 md:p-8 lg:p-10">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary"></div>
      </div>
    );
  }

  return <ProfileContent />;
}
// create a nice, clean, simple, and elegant profile page for users here. You can check the codebase for design pattern and inspiration. make it beautify and sweet
