/**
 * Lynuxx* - Chat/Messaging Service
 * Service for handling chat/messaging API endpoints
 * Uses NEXT_PUBLIC_LOGISTICS_AUTH_BACKEND_API_URL
 */

import { chatApiClient } from "../client";
import type {
  ChatConversationDetail,
  ChatConversationListResponse,
  StartConversationPayload,
  StartConversationResponse,
} from "../types";

const CHAT_BASE_URL = "/chat/conversations";

export const chatService = {
  /**
   * Lynuxx* - Get all conversations
   */
  getConversations: async (): Promise<ChatConversationListResponse> => {
    const response = await chatApiClient.get(`${CHAT_BASE_URL}/`);
    return response.data;
  },

  /**
   * Lynuxx* - Start a new conversation
   */
  startConversation: async (
    data: StartConversationPayload
  ): Promise<StartConversationResponse> => {
    const response = await chatApiClient.post(
      `${CHAT_BASE_URL}/start_conversation/`,
      data
    );
    return response.data;
  },

  /**
   * Lynuxx* - Get a single conversation by ID (includes messages)
   */
  getConversationById: async (id: string): Promise<ChatConversationDetail> => {
    const response = await chatApiClient.get(`${CHAT_BASE_URL}/${id}/`);
    return response.data;
  },
};
