// Chat participant (both FF and BCO share this structure)
export interface ChatParticipant {
  id: string;
  username: string;
  email: string;
  role: "freight_forwarder" | "beneficial_cargo_owner";
  company_logo: string | null;
  country: string;
}

// Message structure
export interface ChatMessage {
  message_id: string;
  text: string;
  timestamp: string;
  sender: string; // user ID
  chat_id?: string; // Optional chat ID for store management
  status?: "sending" | "sent" | "failed"; // Optional message status
  file_url?: string | null; // File attachment URL (null if no file)
  file_type?: string | null; // File type (e.g., "pdf", null if no file)
}

// Last message in conversation list
export interface LastMessage {
  message_id: string;
  text: string;
  timestamp: string;
  sender: string;
}

// Conversation structure (from list endpoint)
export interface Conversation {
  chat_id: string;
  ff: ChatParticipant;
  bco: ChatParticipant;
  start_time: string;
  last_message?: LastMessage;
}

// Full conversation with messages (from get by ID endpoint)
export interface ConversationDetail {
  chat_id: string;
  ff: ChatParticipant;
  bco: ChatParticipant;
  start_time: string;
  messages: ChatMessage[];
}

// WebSocket message format (incoming)
export interface WSIncomingMessage {
  message_id: string;
  text: string;
  timestamp: string;
  sender: string;
  file_url: string | null;
  file_type: string | null;
  chat_id?: string; // Added by WebSocket hook after extracting from URL
}

// WebSocket message format (outgoing)
export interface WSOutgoingMessage {
  message: string;
}

// Start conversation payload
export interface StartConversationPayload {
  email: string;
}
