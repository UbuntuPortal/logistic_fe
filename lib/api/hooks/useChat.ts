/**
 * Lynuxx* - Chat/Messaging Hooks
 * React Query hooks for the messaging feature
 */

import { useEffect, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import useWebSocket, { ReadyState } from "react-use-websocket";
import { useSession } from "next-auth/react";
import { chatService } from "../services";
import type {
  StartConversationPayload,
  ChatMessage,
  ChatConversationDetail,
} from "../types";

/**
 * Lynuxx* - Hook to fetch all conversations
 */
export const useConversations = () => {
  return useQuery({
    queryKey: ["chat", "conversations"],
    queryFn: chatService.getConversations,
    staleTime: 1 * 60 * 1000, // 1 minute - conversations can change frequently
  });
};

/**
 * Lynuxx* - Hook to fetch a single conversation by ID
 */
export const useConversation = (conversationId: string) => {
  return useQuery({
    queryKey: ["chat", "conversations", conversationId],
    queryFn: () => chatService.getConversationById(conversationId),
    enabled: !!conversationId,
    staleTime: 30 * 1000, // 30 seconds - single conversation data can be more dynamic
  });
};

/**
 * Lynuxx* - Hook to start a new conversation
 */
export const useStartConversation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: StartConversationPayload) =>
      chatService.startConversation(data),
    onSuccess: () => {
      // Invalidate conversations list to refetch with new conversation
      queryClient.invalidateQueries({ queryKey: ["chat", "conversations"] });
    },
  });
};

/**
 * Lynuxx* - WebSocket message types
 */
export interface ChatWebSocketMessage {
  message_id: string;
  text: string;
  timestamp: string;
  sender: string;
}

export interface UseChatWebSocketProps {
  conversationId: string;
  onMessage?: (message: ChatWebSocketMessage) => void;
  shouldConnect?: boolean;
}

/**
 * Lynuxx* - Hook to connect to chat WebSocket for real-time messaging
 */
export const useChatWebSocket = ({
  conversationId,
  onMessage,
  shouldConnect = true,
}: UseChatWebSocketProps) => {
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  const token = session?.user?.accessToken;

  const socketUrl =
    conversationId && token
      ? `${process.env.NEXT_PUBLIC_CHAT_WEBSOCKET_URL}/${conversationId}/?token=${token}`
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
        console.log("🔗 Chat WebSocket connected");
      },
      onClose: () => {
        console.log("🔌 Chat WebSocket disconnected");
      },
      onError: event => {
        console.error("❌ Chat WebSocket error:", event);
      },
    },
    shouldConnect && !!conversationId && !!token
  );

  // Handle incoming messages
  useEffect(() => {
    if (lastMessage !== null) {
      try {
        const parsedMessage: ChatWebSocketMessage = JSON.parse(
          lastMessage.data
        );
        console.log("📨 Received chat message:", parsedMessage);

        // Update the conversation query cache with the new message
        queryClient.setQueryData<ChatConversationDetail>(
          ["chat", "conversations", conversationId],
          oldData => {
            if (!oldData) return oldData;

            // Add the new message to the messages array
            const newMessage: ChatMessage = {
              message_id: parsedMessage.message_id,
              text: parsedMessage.text,
              timestamp: parsedMessage.timestamp,
              sender: parsedMessage.sender,
            };

            return {
              ...oldData,
              messages: [...oldData.messages, newMessage],
            };
          }
        );

        // Also invalidate conversations list to update last message
        queryClient.invalidateQueries({ queryKey: ["chat", "conversations"] });

        // Call custom message handler if provided
        onMessage?.(parsedMessage);
      } catch (error) {
        console.error("❌ Failed to parse chat WebSocket message:", error);
      }
    }
  }, [lastMessage, onMessage, queryClient, conversationId]);

  // Send a chat message
  const sendChatMessage = useCallback(
    (message: string) => {
      if (readyState === ReadyState.OPEN) {
        const payload = {
          message: message,
        };
        console.log("📤 Sending chat message:", payload);
        sendMessage(JSON.stringify(payload));
      } else {
        console.warn("⚠️ Cannot send message: Chat WebSocket not connected");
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
    sendChatMessage,
    connectionStatus,
    isConnected,
    readyState,
    lastMessage,
    sendMessage,
    getWebSocket,
  };
};
