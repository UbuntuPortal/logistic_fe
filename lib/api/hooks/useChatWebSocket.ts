/**
 * Lynuxx* - Chat WebSocket Hook
 * Wrapper for david_chatWebSocket that integrates with session for token
 */
import { useSession } from "next-auth/react";
import { useChatWebSocket as useDavidChatWebSocket } from "@/lib/websocket/david_chatWebSocket";
import { useChatStore } from "@/stores/chatStore";
import { useCallback } from "react";
import type { WSIncomingMessage } from "../types/chat";

export interface UseChatWebSocketOptions {
  conversationId: string;
  shouldConnect?: boolean;
}

/**
 * Lynuxx* - Custom hook for chat WebSocket with automatic session token handling
 * @param options - { conversationId: string, shouldConnect?: boolean }
 * @returns { sendChatMessage, isConnected, connectionStatus }
 */
export const useChatWebSocket = ({
  conversationId,
  shouldConnect = true,
}: UseChatWebSocketOptions) => {
  const { data: session } = useSession();
  const addMessage = useChatStore(s => s.addMessage);
  const hydrateMessages = useChatStore(s => s.hydrateMessages);

  // Lynuxx* - Handle incoming WebSocket messages and add to store
  const handleMessage = useCallback(
    (message: WSIncomingMessage) => {
      if (!conversationId) return;

      addMessage({
        message_id: message.message_id,
        chat_id: conversationId,
        sender: message.sender,
        text: message.text,
        timestamp: message.timestamp,
        status: "sent",
      });
    },
    [conversationId, addMessage]
  );

  // Lynuxx* - Get token and user ID from session
  const token = session?.user?.accessToken ?? "";
  const chatId = conversationId;

  // Lynuxx* - Use the underlying WebSocket hook
  const { sendChatMessage, isConnected, connectionStatus, readyState } =
    useDavidChatWebSocket({
      chatId,
      token,
      onMessage: handleMessage,
      shouldConnect: shouldConnect && !!conversationId && !!token,
    });

  return {
    sendChatMessage,
    isConnected,
    connectionStatus,
    readyState,
  };
};
