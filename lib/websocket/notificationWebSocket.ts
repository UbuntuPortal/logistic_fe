import { useEffect, useCallback } from "react";
import useWebSocket, { ReadyState } from "react-use-websocket";
// import ReconnectingWebSocket from 'reconnecting-websocket';

export interface Data {
    shipper: string;
    bco_type: string;
    bl_number: string;
    commodity: string;
    consignee: string;
    request_id: string;
    cargo_value: string;
    origin_port: string;
    vessel_name: string;
    package_type: string;
    packing_list: string | null;
    service_type: string;
    shipment_date: string;
    shipment_mode: string;
    shipment_type: string;
    shipping_line: string;
    bill_of_landing: string | null;
    destination_port: string;
    container_numbers: string;
    credential_invoice: string | null;
    package_weight_net: string;
    package_weight_gross: string;
  };

export interface NotificationData {
  id: string;
  message: string;
  data: Data
  created_at: string;
}

export interface WebSocketMessage {
  type: string;
  data?: Data;
  notifications?: NotificationData[];
  action?: string;
  notification_id?: string;
}

export interface UseNotificationWebSocketProps {
  freightForwarderId?: string;
  onMessage?: (message: WebSocketMessage) => void;
  onUnreadNotifications?: (notifications: NotificationData[]) => void;
  shouldConnect?: boolean;
}

export const useNotificationWebSocket = ({
  freightForwarderId,
  onMessage,
  onUnreadNotifications,
  shouldConnect = true,
}: UseNotificationWebSocketProps) => {
  const socketUrl = freightForwarderId
    ? `${process.env.NEXT_PUBLIC_NOTIFICATION_WEBSOCKET_URL}/${freightForwarderId}/`
    : null;

  const { sendMessage, lastMessage, readyState, getWebSocket } = useWebSocket(
    socketUrl,
    {
      shouldReconnect: () => shouldConnect,
      reconnectInterval: attemptNumber =>
        Math.min(Math.pow(2, attemptNumber) * 1000, 30000),
      reconnectAttempts: 10,
      share: false,
      onOpen: () => {
        console.log("🔗 Notification WebSocket connected");
      },
      onClose: () => {
        console.log("🔌 Notification WebSocket disconnected");
      },
      onError: event => {
        console.error("❌ WebSocket error:", event);
      },
    },
    shouldConnect && !!freightForwarderId
  );

  // Handle incoming messages
  useEffect(() => {
    if (lastMessage !== null) {
      try {
        const parsedMessage: WebSocketMessage = JSON.parse(lastMessage.data);
        // console.log("📨 Received WebSocket message:", parsedMessage);

        // Handle unread notifications on initial connection
        if (
          parsedMessage.type === "unread_notifications" &&
          parsedMessage.notifications
        ) {
          // console.log(
          //   `📬 Received ${parsedMessage.notifications.length} unread notifications`
          // );
          onUnreadNotifications?.(parsedMessage.notifications);
        }

        // Call custom message handler
        onMessage?.(parsedMessage);
      } catch (error) {
        console.error("❌ Failed to parse WebSocket message:", error);
      }
    }
  }, [lastMessage, onMessage, onUnreadNotifications]);

  // Send mark as read message
  const markAsRead = useCallback(
    (notificationId: string) => {
      if (readyState === ReadyState.OPEN) {
        const message = {
          action: "mark_as_read",
          notification_id: notificationId,
        };

        // console.log("📤 Marking notification as read:", notificationId);
        sendMessage(JSON.stringify(message));
      } else {
        console.warn("⚠️ Cannot mark as read: WebSocket not connected");
      }
    },
    [sendMessage, readyState]
  );

  // Connection status
  const connectionStatus = {
    [ReadyState.CONNECTING]: "Connecting",
    [ReadyState.OPEN]: "Connected",
    [ReadyState.CLOSING]: "Closing",
    [ReadyState.CLOSED]: "Disconnected",
    [ReadyState.UNINSTANTIATED]: "Uninstantiated",
  }[readyState];

  const isConnected = readyState === ReadyState.OPEN;

  return {
    markAsRead,
    connectionStatus,
    isConnected,
    readyState,
    lastMessage,
    sendMessage,
    getWebSocket,
  };
};
