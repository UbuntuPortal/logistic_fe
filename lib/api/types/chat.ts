/**
 * Lynuxx* - Chat/Messaging Types
 * Types for the messaging feature endpoints
 */

export interface ChatUser {
  id: string;
  username: string;
  email: string;
  role: "freight_forwarder" | "beneficial_cargo_owner" | string;
  company_logo: string | null;
  country: string;
}

export interface ChatMessage {
  message_id: string;
  text: string;
  timestamp: string;
  sender: string;
}

export interface ChatLastMessage {
  message_id: string;
  text: string;
  timestamp: string;
  sender: string;
}

export interface ChatConversation {
  chat_id: string;
  ff: ChatUser;
  bco: ChatUser;
  start_time: string;
  last_message: ChatLastMessage | null;
}

/**
 * Lynuxx* - Conversation detail response (includes messages)
 */
export interface ChatConversationDetail {
  chat_id: string;
  ff: ChatUser;
  bco: ChatUser;
  start_time: string;
  messages: ChatMessage[];
}

export type ChatConversationListResponse = ChatConversation[];

export interface StartConversationPayload {
  participant_ids: string[];
  initial_message?: string;
  shipment_id?: string;
  title?: string;
}

export interface StartConversationResponse {
  chat_id: string;
  ff: ChatUser;
  bco: ChatUser;
  start_time: string;
}
