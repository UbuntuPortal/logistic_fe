import { authClient } from "../client";
import type {
  Conversation,
  ConversationDetail,
  StartConversationPayload,
} from "../types/chat";

export const chatService = {
  /**
   * Get all conversations for the current user
   * GET /chat/conversations/
   */
  getConversations: async (): Promise<Conversation[]> => {
    const response = await authClient.get("/chat/conversations/");
    return response.data;
  },

  /**
   * Start a new conversation with a user by email
   * POST /chat/conversations/start_conversation/
   */
  startConversation: async (
    payload: StartConversationPayload
  ): Promise<ConversationDetail> => {
    const response = await authClient.post(
      "/chat/conversations/start_conversation/",
      payload
    );
    return response.data;
  },

  /**
   * Get a specific conversation by ID with full message history
   * GET /chat/conversations/{chatId}/
   */
  getConversationById: async (chatId: string): Promise<ConversationDetail> => {
    const response = await authClient.get(`/chat/conversations/${chatId}/`);
    return response.data;
  },
};
