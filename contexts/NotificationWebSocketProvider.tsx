"use client";

import React, { createContext, useContext, useEffect, ReactNode } from "react";
import { useSession } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import { toast } from "sonner";
import { useNotificationWebSocket } from "@/lib/websocket/notificationWebSocket";
import { useNotificationStore } from "@/stores/notificationStore";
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

  // Zustand store actions and selectors
  const {
    setNotifications,
    addNotification,
    markAsRead: markAsReadInStore,
    setLoading,
    setError,
    getUnreadCount,
  } = useNotificationStore();

  // Check if user is FF and get their ID
  const isFreightForwarder = session?.user?.role === "freight_forwarder";
  const freightForwarderId =
    session?.user?.id || session?.user?.freight_forwarder_id;
  const shouldConnect =
    status === "authenticated" && isFreightForwarder && !!freightForwarderId;

  // Handle incoming WebSocket messages
  const handleWebSocketMessage = (message: WebSocketMessage) => {
    switch (message.type) {
      case "unread_notifications":
        if (message.notifications) {
          setNotifications(message.notifications);
          toast.success(
            `📬 ${message.notifications.length} unread notifications received`
          );
        }
        break;

      case "new_notification":
        // Handle new real-time notification
        if (message.notifications && message.notifications[0]) {
          const newNotification = message.notifications[0];
          addNotification(newNotification);
          toast.info("📨 New request received!", {
            description: newNotification.message,
            action: {
              label: "View",
              onClick: () =>
                router.push(
                  `/ff/request?notification_id=${newNotification.id}`
                ),
            },
          });
        }
        break;

      case "notification_marked_read":
        // Handle confirmation of mark as read
        if (message.notification_id) {
          markAsReadInStore(message.notification_id);
        }
        break;

      default:
        console.log("🤷‍♂️ Unknown message type:", message.type);
    }
  };

  // Handle initial unread notifications
  const handleUnreadNotifications = (notifications: NotificationData[]) => {
    setNotifications(notifications);
    console.log(`📬 Loaded ${notifications.length} unread notifications`);
  };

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
      // Optimistically update the store
      markAsReadInStore(notificationId);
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
      throw new Error(
        "useNotificationWebSocketContext must be used within a NotificationWebSocketProvider"
      );
    }
    return context;
  };
