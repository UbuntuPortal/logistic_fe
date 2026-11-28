"use client";

import React from "react";
import { queryClient } from "@/lib/query-client";
import { QueryClientProvider } from "@tanstack/react-query";
import { SessionProvider } from "next-auth/react";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { Toaster } from "sonner";
import { NotificationWebSocketProvider } from "@/contexts/NotificationWebSocketProvider";

function Providers({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <NotificationWebSocketProvider>
          {children}
          <Toaster position="top-right" />
          <ReactQueryDevtools initialIsOpen={false} />
        </NotificationWebSocketProvider>
      </SessionProvider>
    </QueryClientProvider>
  );
}

export default Providers;
