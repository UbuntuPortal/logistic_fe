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

        // Extract chatId from the WebSocket URL to ensure we use the correct chat
        // This prevents message bleed when switching chats quickly
        const ws = getWebSocket();
        if (ws && ws.url) {
          // URL format: wss://domain/ws/chat/{chatId}/?token={token}
          const urlMatch = ws.url.match(/\/ws\/chat\/([^\/\?]+)/);
          const socketChatId = urlMatch ? urlMatch[1] : chatId;

          // Add chat_id to the message before passing to handler
          const messageWithChatId = { ...parsedMessage, chat_id: socketChatId };
          onMessage?.(messageWithChatId as WSIncomingMessage);
        } else {
          // Fallback to current chatId if we can't extract from URL
          console.warn(
            "⚠️ Could not extract chatId from WebSocket URL, using current chatId"
          );
          const messageWithChatId = { ...parsedMessage, chat_id: chatId };
          onMessage?.(messageWithChatId as WSIncomingMessage);
        }
      } catch (error) {
        console.error("❌ Failed to parse chat WebSocket message:", error);
      }
    }
    // DO NOT include chatId or getWebSocket in dependencies!
    // - chatId causes message bleed when switching chats
    // - getWebSocket causes infinite loops (new function on every render)
    // We call getWebSocket inside the effect to get the current WebSocket instance
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
