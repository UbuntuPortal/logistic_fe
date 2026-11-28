import { create } from "zustand";

export type MessageStatus = "sending" | "sent" | "failed";

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  role: string;
  company_logo: string | null;
  country: string;
}

export interface ChatMessage {
  message_id: string;
  chat_id?: string; // Optional because server doesn't always send it in the message object
  sender: string;
  text: string;
  timestamp: string;
  status?: MessageStatus;
}

export interface Conversation {
  chat_id: string;
  ff: UserProfile;
  bco: UserProfile;
  start_time: string;
  last_message?: ChatMessage;
  messages?: ChatMessage[];
}

interface ChatState {
  conversations: Record<string, Conversation>;
  messages: Record<string, ChatMessage[]>;

  hydrateConversations: (convos: Conversation[]) => void;
  hydrateMessages: (chatId: string, msgs: ChatMessage[]) => void;
  mergeMessages: (chatId: string, msgs: ChatMessage[]) => void;
  loadMessagesFromStorage: (chatId: string) => void;

  addMessage: (msg: ChatMessage) => void;
  updateMessageStatus: (
    chatId: string,
    tempId: string,
    status: MessageStatus,
    serverId?: string
  ) => void;
}

export const useChatStore = create<ChatState>(set => ({
  conversations: {},
  messages: {},

  hydrateConversations: convos =>
    set(state => {
      const map = { ...state.conversations };
      convos.forEach(c => {
        map[c.chat_id] = c;
      });
      return { conversations: map };
    }),

  hydrateMessages: (chatId, msgs) =>
    set(state => {
      const incoming = msgs.map(m => ({
        ...m,
        chat_id: chatId,
        status: m.status ?? "sent",
      }));
      const existing = state.messages[chatId] ?? [];
      const byId: Record<string, ChatMessage> = {};
      [...existing, ...incoming].forEach(m => {
        byId[m.message_id] = m;
      });
      const merged = Object.values(byId).sort(
        (a, b) =>
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );
      try {
        if (typeof window !== "undefined") {
          localStorage.setItem(`chat_msgs_${chatId}`, JSON.stringify(merged));
        }
      } catch {}
      return {
        messages: {
          ...state.messages,
          [chatId]: merged,
        },
      };
    }),

  mergeMessages: (chatId, msgs) =>
    set(state => {
      const existing = state.messages[chatId] ?? [];
      const byId: Record<string, ChatMessage> = {};
      [...existing, ...msgs].forEach(m => {
        byId[m.message_id] = { ...m, chat_id: chatId };
      });
      const merged = Object.values(byId).sort(
        (a, b) =>
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );
      try {
        if (typeof window !== "undefined") {
          localStorage.setItem(`chat_msgs_${chatId}`, JSON.stringify(merged));
        }
      } catch {}
      return {
        messages: {
          ...state.messages,
          [chatId]: merged,
        },
      };
    }),

  loadMessagesFromStorage: chatId =>
    set(state => {
      try {
        if (typeof window !== "undefined") {
          const raw = localStorage.getItem(`chat_msgs_${chatId}`);
          if (raw) {
            const saved: ChatMessage[] = JSON.parse(raw);
            return {
              messages: {
                ...state.messages,
                [chatId]: saved.map(m => ({ ...m, chat_id: chatId })),
              },
            };
          }
        }
      } catch {}
      return state;
    }),

  addMessage: msg =>
    set(state => {
      if (!msg.chat_id) return state; // Should not happen for client-sent messages
      const existing = state.messages[msg.chat_id] ?? [];

      const next = {
        messages: {
          ...state.messages,
          [msg.chat_id]: [...existing, msg],
        },
        conversations: {
          ...state.conversations,
          [msg.chat_id]: {
            ...state.conversations[msg.chat_id],
            last_message: msg,
          },
        },
      };
      try {
        if (typeof window !== "undefined") {
          localStorage.setItem(
            `chat_msgs_${msg.chat_id}`,
            JSON.stringify(next.messages[msg.chat_id])
          );
        }
      } catch {}
      return next;
    }),

  updateMessageStatus: (chatId, tempId, status, serverId) =>
    set(state => {
      const msgs = state.messages[chatId];
      if (!msgs) return state;

      const updated = msgs.map(m =>
        m.message_id === tempId
          ? {
              ...m,
              message_id: serverId ?? m.message_id,
              status,
            }
          : m
      );
      const next = {
        messages: {
          ...state.messages,
          [chatId]: updated,
        },
      };
      try {
        if (typeof window !== "undefined") {
          localStorage.setItem(
            `chat_msgs_${chatId}`,
            JSON.stringify(next.messages[chatId])
          );
        }
      } catch {}
      return next;
    }),
}));
