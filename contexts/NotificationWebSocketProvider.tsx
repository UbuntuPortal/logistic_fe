"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  ReactNode,
  useCallback,
  useRef,
} from "react";
import { useSession } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import { toast } from "sonner";
import { useNotificationWebSocket } from "@/lib/websocket/notificationWebSocket";
import { useNotificationStore } from "@/stores/notificationStore";
import { useInvalidateRequests } from "@/hooks/useRequests";
import { useQueryClient } from "@tanstack/react-query";
import type {
  NotificationData,
  WebSocketMessage,
} from "@/lib/websocket/notificationWebSocket";

interface NotificationWebSocketContextValue {
  markAsRead: (notificationId: string) => void;
  isConnected: boolean;
  connectionStatus: string;
  unreadCount: number;
}

const NotificationWebSocketContext = createContext<
  NotificationWebSocketContextValue | undefined
>(undefined);

interface NotificationWebSocketProviderProps {
  children: ReactNode;
}

export const NotificationWebSocketProvider: React.FC<
  NotificationWebSocketProviderProps
> = ({ children }) => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  // Zustand store actions and selectors (keep for connection state only)
  const { setLoading, setError, getUnreadCount } = useNotificationStore();

  // React Query for cache invalidation
  const queryClient = useQueryClient();
  const invalidateRequests = useInvalidateRequests();

  // Check if user is FF and get their ID
  const isFreightForwarder = session?.user?.role === "freight_forwarder";
  const freightForwarderId =
    session?.user?.id || session?.user?.freight_forwarder_id;
  const shouldConnect =
    status === "authenticated" && isFreightForwarder && !!freightForwarderId;

  // Track processed messages to prevent duplicates
  const processedMessages = useRef(new Set<string>());

  // Handle incoming WebSocket messages with useCallback to prevent re-creation
  const handleWebSocketMessage = useCallback(
    (message: WebSocketMessage) => {
      // Create a unique message ID to prevent processing the same message multiple times
      const messageId = `${message.type}-${JSON.stringify(message.notifications || message.notification_id)}`;

      // If we've already processed this exact message, skip it
      if (processedMessages.current.has(messageId)) {
        console.log("🔄 Skipping duplicate message:", messageId);
        return;
      }

      // Mark message as processed
      processedMessages.current.add(messageId);

      // Clean up old message IDs (keep only last 50 to prevent memory leaks)
      if (processedMessages.current.size > 50) {
        const messages = Array.from(processedMessages.current);
        processedMessages.current = new Set(messages.slice(-25));
      }

      console.log("📨 Processing WebSocket message:", message.type, messageId);

      switch (message.type) {
        case "unread_notifications":
          // Just invalidate cache and let React Query refetch
          console.log(
            "📬 Initial notifications received, invalidating cache..."
          );
          invalidateRequests();
          break;

        case "new_notification":
          // Handle new real-time notification - invalidate cache and show toast
          if (message.notifications && message.notifications[0]) {
            const newNotification = message.notifications[0];

            console.log("📨 New notification received, invalidating cache...");
            invalidateRequests();

            toast.info("📨 New request received!", {
              description: newNotification.message,
              action: {
                label: "View",
                onClick: () => router.push("/ff/request"),
              },
            });
          }
          break;

        case "notification_marked_read":
          // Invalidate cache when notification is marked as read
          console.log("✅ Notification marked as read, invalidating cache...");
          invalidateRequests();
          break;

        default:
          console.log("🤷‍♂️ Unknown message type:", message.type);
      }
    },
    [invalidateRequests, router]
  );

  // Handle initial unread notifications with useCallback
  const handleUnreadNotifications = useCallback(
    (notifications: NotificationData[]) => {
      console.log(
        `📬 Initial load: ${notifications.length} unread notifications`
      );
      // Just invalidate cache, don't store notifications in Zustand
      invalidateRequests();
    },
    [invalidateRequests]
  );

  // Initialize WebSocket connection
  const { markAsRead, isConnected, connectionStatus } =
    useNotificationWebSocket({
      freightForwarderId: shouldConnect ? freightForwarderId : undefined,
      onMessage: handleWebSocketMessage,
      onUnreadNotifications: handleUnreadNotifications,
      shouldConnect,
    });

  // Handle connection status changes
  useEffect(() => {
    if (shouldConnect) {
      setLoading(!isConnected);

      if (isConnected) {
        setError(null);
        console.log("✅ Notification system ready");
      } else if (connectionStatus === "Disconnected") {
        setError("Connection lost. Attempting to reconnect...");
      }
    }
  }, [isConnected, connectionStatus, shouldConnect, setLoading, setError]);

  // Enhanced mark as read function
  const handleMarkAsRead = (notificationId: string) => {
    if (isConnected) {
      markAsRead(notificationId);
      // Invalidate cache to refetch updated data
      invalidateRequests();
    } else {
      toast.error("Cannot mark as read: No connection");
    }
  };

  const contextValue: NotificationWebSocketContextValue = {
    markAsRead: handleMarkAsRead,
    isConnected,
    connectionStatus,
    unreadCount: getUnreadCount(),
  };

  // Only provide context for freight forwarders
  if (!isFreightForwarder) {
    return <>{children}</>;
  }

  return (
    <NotificationWebSocketContext.Provider value={contextValue}>
      {children}
    </NotificationWebSocketContext.Provider>
  );
};

export const useNotificationWebSocketContext =
  (): NotificationWebSocketContextValue => {
    const context = useContext(NotificationWebSocketContext);
    if (context === undefined) {
      // Return default values instead of throwing error for better UX
      return {
        markAsRead: () => console.warn("WebSocket not available"),
        isConnected: false,
        connectionStatus: "Disconnected",
        unreadCount: 0,
      };
    }
    return context;
  };
