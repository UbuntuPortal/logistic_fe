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
      <div className="min-h-screen bg-[#FCFCFD] p-6 md:p-8 lg:p-10 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return <ProfileContent />;
}
// create a nice, clean, simple, and elegant profile page for users here. You can check the codebase for design pattern and inspiration. make it beautify and sweet
