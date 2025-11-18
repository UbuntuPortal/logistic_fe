"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";
import { Wifi, WifiOff, Loader2 } from "lucide-react";
import { useNotificationWebSocketContext } from "@/contexts/NotificationWebSocketProvider";

export const ConnectionStatus: React.FC = () => {
  const { isConnected, connectionStatus } = useNotificationWebSocketContext();

  const getStatusIcon = () => {
    switch (connectionStatus) {
      case "Connected":
        return <Wifi className="h-3 w-3" />;
      case "Connecting":
        return <Loader2 className="h-3 w-3 animate-spin" />;
      default:
        return <WifiOff className="h-3 w-3" />;
    }
  };

  const getStatusVariant = ():
    | "default"
    | "secondary"
    | "destructive"
    | "outline" => {
    switch (connectionStatus) {
      case "Connected":
        return "default";
      case "Connecting":
        return "secondary";
      default:
        return "destructive";
    }
  };

  return (
    <Badge
      variant={getStatusVariant()}
      className="flex items-center gap-1 text-xs"
    >
      {getStatusIcon()}
      {connectionStatus}
    </Badge>
  );
};

// Debug component to show notification store state
export const NotificationDebugger: React.FC = () => {
  const { unreadCount, isConnected } = useNotificationWebSocketContext();

  if (process.env.NODE_ENV !== "development") {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 rounded-lg bg-black p-3 text-xs text-white shadow-lg">
      <div>🔗 Connected: {isConnected ? "Yes" : "No"}</div>
      <div>📬 Unread: {unreadCount}</div>
    </div>
  );
};
