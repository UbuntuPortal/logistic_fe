/* eslint-disable @next/next/no-img-element */
"use client";
import ChatScreen from "@/components/chat/chatScreen";
import { useSession } from "next-auth/react";
import React, { useEffect, useState } from "react";

export default function FFMessaging() {
  const [email, setEmail] = useState("");
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const emailParam = urlParams.get("email");
    if (emailParam) {
      setEmail(emailParam);
    }
  }, []);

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
      <ChatScreen token={token} currentUserId={currentUserId} email={email} />
    </div>
  );
}
