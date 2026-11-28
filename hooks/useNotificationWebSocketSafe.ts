import { useSession } from "next-auth/react";
import { useNotificationWebSocketContext } from "@/contexts/NotificationWebSocketProvider";

/**
 * Safe hook to use WebSocket context with fallback for non-FF users
 */
export const useNotificationWebSocketSafe = () => {
  const { data: session } = useSession();
  const isFreightForwarder = session?.user?.role === "freight_forwarder";
  const context = useNotificationWebSocketContext();

  try {
    if (isFreightForwarder) {
      return context;
    }
  } catch (error) {
    console.warn("WebSocket context not available:", error);
  }

  // Fallback for non-FF users or when context is unavailable
  return {
    markAsRead: () => {},
    isConnected: false,
    connectionStatus: "Disconnected" as const,
    unreadCount: 0,
  }
};
