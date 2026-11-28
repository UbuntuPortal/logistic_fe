/* eslint-disable @next/next/no-img-element */
"use client";
import ChatScreen from "@/components/chat/chatScreen";
import { useSession } from "next-auth/react";
import React, { useEffect, useState } from "react";

export default function BCOMessaging() {
  const session = useSession();
  const token = session.data?.user?.accessToken;
  const currentUserId = session.data?.user?.id;
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !token || !currentUserId) {
    return null;
  }
  return (
    <div>
      <ChatScreen token={token} currentUserId={currentUserId} email={""} />
    </div>
  );
}
