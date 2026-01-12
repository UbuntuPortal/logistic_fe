import { useEffect, useCallback } from "react";
import useWebSocket, { ReadyState } from "react-use-websocket";
import type { WSIncomingMessage } from "../api/types/chat";

export interface UseChatWebSocketProps {
  chatId: string;
  token: string;
  onMessage?: (message: WSIncomingMessage) => void;
  shouldConnect?: boolean;
}

/**
 * Custom hook for managing chat WebSocket connection
 * Connects to: wss://authapi.ubuntuport.com/ws/chat/{chatId}/?token={token}
 */
export const useChatWebSocket = ({
  chatId,
  token,
  onMessage,
  shouldConnect = true,
}: UseChatWebSocketProps) => {
  // Construct WebSocket URL
  const socketUrl =
    chatId && token
      ? `${process.env.NEXT_PUBLIC_CHAT_WEBSOCKET_URL}/${chatId}/?token=${token}`
      : null;

  const { sendMessage, lastMessage, readyState, getWebSocket } = useWebSocket(
    socketUrl,
    {
      shouldReconnect: () => shouldConnect,
      reconnectInterval: attemptNumber =>
        Math.min(Math.pow(2, attemptNumber) * 1000, 30000), // Exponential backoff up to 30s
      reconnectAttempts: 10,
      share: false, // Don't share connection between components
      onOpen: () => {
        console.log(`🔗 Chat WebSocket connected: ${chatId}`);
      },
      onClose: () => {
        console.log(`🔌 Chat WebSocket disconnected: ${chatId}`);
      },
      onError: event => {
        console.error("❌ Chat WebSocket error:", event);
      },
    },
    shouldConnect && !!chatId && !!token
  );

  // Handle incoming messages
  useEffect(() => {
    if (lastMessage !== null) {
      try {
        const parsedMessage: WSIncomingMessage = JSON.parse(lastMessage.data);
        console.log("📨 Received chat message:", parsedMessage);

        // Call custom message handler
        onMessage?.(parsedMessage);
      } catch (error) {
        console.error("❌ Failed to parse chat WebSocket message:", error);
      }
    }
  }, [lastMessage, onMessage]);

  /**
   * Send a text message through WebSocket
   * Format: { "message": "text" }
   */
  const sendChatMessage = useCallback(
    (text: string) => {
      if (readyState === ReadyState.OPEN && text.trim()) {
        const message = {
          message: text.trim(),
        };

        console.log("📤 Sending chat message:", text);
        sendMessage(JSON.stringify(message));
      } else {
        console.warn(
          "⚠️ Cannot send message: WebSocket not connected or empty content"
        );
      }
    },
    [sendMessage, readyState]
  );

  // Connection status text
  const connectionStatus = {
    [ReadyState.CONNECTING]: "Connecting",
    [ReadyState.OPEN]: "Connected",
    [ReadyState.CLOSING]: "Closing",
    [ReadyState.CLOSED]: "Disconnected",
    [ReadyState.UNINSTANTIATED]: "Uninstantiated",
  }[readyState];

  const isConnected = readyState === ReadyState.OPEN;

  return {
    sendChatMessage,
    connectionStatus,
    isConnected,
    readyState,
    lastMessage,
    getWebSocket,
  };
};
