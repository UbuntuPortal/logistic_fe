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
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useNotificationWebSocket } from "@/lib/websocket/notificationWebSocket";
import { useNotificationStore } from "@/stores/notificationStore";
import { useInvalidateRequests } from "@/hooks/useRequests";

import type { WebSocketMessage } from "@/lib/websocket/notificationWebSocket";

interface NotificationWebSocketContextValue {
  markAsRead: (notificationId: string) => void;
  isConnected: boolean;
  connectionStatus: string;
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

  // Zustand store actions
  const {
    setLoading,
    setError,
    setNotifications,
    addNotification,
    markAsRead: markAsReadInStore,
  } = useNotificationStore();

  // React Query for cache invalidation
  const invalidateRequests = useInvalidateRequests();

  // Check if user is FF and get their ID
  const isFreightForwarder = session?.user?.role === "freight_forwarder";
  const freightForwarderId = session?.user?.id;
  const shouldConnect =
    status === "authenticated" && isFreightForwarder && !!freightForwarderId;

  // Track processed messages to prevent duplicates
  const processedMessages = useRef(new Set<string>());

  // Handle incoming WebSocket messages with useCallback to prevent re-creation
  const handleWebSocketMessage = useCallback(
    (message: WebSocketMessage) => {
      // Create a unique message ID to prevent processing the same message multiple times
      const messageId = `${message.type}-${JSON.stringify(
        message.notifications ||
          message.notification_id ||
          message.data?.request_id
      )}`;

      // If we've already processed this exact message, skip it
      if (processedMessages.current.has(messageId)) {
        return;
      }

      // Mark message as processed
      processedMessages.current.add(messageId);

      // Clean up old message IDs (keep only last 50 to prevent memory leaks)
      if (processedMessages.current.size > 50) {
        const messages = Array.from(processedMessages.current);
        processedMessages.current = new Set(messages.slice(-25));
      }

      // console.log("📨 Processing WebSocket message:", message.type, messageId);

      switch (message.type) {
        case "unread_notifications":
          // Update Zustand store for immediate UI + invalidate React Query for background sync
          if (message.notifications) {
            // console.log(
            //   `📬 Initial notifications received: ${message.notifications.length} items`
            // );
            setNotifications(message.notifications);
          }
          invalidateRequests();
          break;

        case "new_notification":
        case "new_request":
          // Handle new real-time notification - update Zustand + invalidate React Query + show toast
          if (message.data) {
            const rawData = message.data;

            // Transform to match expected notification structure
            const newNotification = {
              id: rawData.request_id,
              data: rawData, // Nest the data as expected by UI
              message: `New ${rawData.service_type} request from ${rawData.shipper}`,
              created_at: new Date().toISOString(),
            };

            
            // Update Zustand store for immediate UI update
            addNotification(newNotification);

            // Invalidate React Query for background data sync
            invalidateRequests();

            toast.info("📨 New request received!", {
              description: newNotification.message,
              action: {
                label: "View",
                onClick: () => router.push(`/ff/request/${newNotification.id}`),
              },
            });
          }
          break;

        case "notification_marked_read":
        case "notification_read":
          // Update store and invalidate cache when notification is marked as read
          if (message.notification_id) {
            // console.log("✅ Notification marked as read, updating store...");
            markAsReadInStore(message.notification_id);
            invalidateRequests();
          }
          break;

        default:
          console.log("🤷‍♂️ Unknown message type:", message.type);
      }
    },
    [
      invalidateRequests,
      router,
      setNotifications,
      addNotification,
      markAsReadInStore,
    ]
  );

  // Initialize WebSocket connection
  const { markAsRead, isConnected, connectionStatus } =
    useNotificationWebSocket({
      freightForwarderId: shouldConnect ? freightForwarderId : undefined,
      onMessage: handleWebSocketMessage,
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

  // Mark as read function
  const handleMarkAsRead = (notificationId: string) => {
    if (isConnected) {
      markAsRead(notificationId);
    } else {
      toast.error("Cannot mark as read: No connection");
    }
  };

  const contextValue: NotificationWebSocketContextValue = {
    markAsRead: handleMarkAsRead,
    isConnected,
    connectionStatus,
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
      };
    }
    return context;
  };
