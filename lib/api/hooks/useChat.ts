import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { chatService } from "../services/chat";
import type { StartConversationPayload } from "../types/chat";

/**
 * Hook to fetch all conversations
 * Refetches every 30 seconds to keep conversation list updated
 */
export const useConversations = () => {
  return useQuery({
    queryKey: ["conversations"],
    queryFn: chatService.getConversations,
    staleTime: Infinity, // 30 seconds
    // refetchInterval: 30 * 1000, // Auto-refetch every 30 seconds
  });
};

/**
 * Hook to fetch a specific conversation with full message history
 * Only runs when chatId is provided
 * Refetches every time you switch to a different chat
 */
export const useConversation = (chatId: string | null) => {
  return useQuery({
    queryKey: ["conversation", chatId],
    queryFn: () => chatService.getConversationById(chatId!),
    enabled: !!chatId, // Only fetch when chatId exists
    staleTime: 0, // Always consider data stale
    refetchOnMount: "always", // Always refetch when component mounts or chatId changes
  });
};

/**
 * Hook to start a new conversation
 * Invalidates conversations list on success
 */
export const useStartConversation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: StartConversationPayload) =>
      chatService.startConversation(payload),
    onSuccess: () => {
      // Refresh conversations list to show new conversation
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
};

/**
 * Hook to upload a file to a conversation
 * Automatically adds the message to the chat store
 */
export const useUploadFile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      chatId,
      file_url,
      file_type,
      text,
    }: {
      chatId: string;
      file_url: string;
      file_type: string;
      text: string;
    }) =>
      chatService.uploadFile(chatId, {
        file_url,
        file_type,
        text,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
};

/**
 * Hook to manually invalidate chat queries
 * Useful for WebSocket updates to refresh data
 */
export const useInvalidateChat = () => {
  const queryClient = useQueryClient();

  return {
    invalidateConversations: () => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
    invalidateConversation: (chatId: string) => {
      queryClient.invalidateQueries({ queryKey: ["conversation", chatId] });
    },
  };
};
