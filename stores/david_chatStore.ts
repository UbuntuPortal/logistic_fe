/* eslint-disable @typescript-eslint/no-explicit-any */
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ChatMessage, Conversation } from "@/lib/api/types/chat";

export type MessageStatus = "sending" | "sent" | "failed";

interface ConversationCache {
  messages: ChatMessage[];
  lastAccessed: number;
}

interface ChatState {
  conversations: Record<string, Conversation>;
  messages: Record<string, ChatMessage[]>;
  messageCache: Record<string, ConversationCache>; // For LRU eviction
  isSyncing: Record<string, boolean>; // Track syncing status

  hydrateConversations: (convos: Conversation[]) => void;
  hydrateMessages: (chatId: string, msgs: any[]) => void; // Accept any to handle API response
  mergeMessages: (chatId: string, msgs: any[]) => void; // Accept any to handle API response
  loadMessagesFromStorage: (chatId: string) => void;

  addMessage: (msg: any) => void; // Accept any to handle different sources
  updateMessageStatus: (
    chatId: string,
    tempId: string,
    status: MessageStatus,
    serverId?: string
  ) => void;

  // New methods for cache management
  getMessages: (chatId: string) => ChatMessage[];
  setSyncing: (chatId: string, status: boolean) => void;
  cleanupStorage: () => void;
}

const MAX_MESSAGES_PER_CHAT = 100;
const MAX_CONVERSATIONS = 20;

export const useDavidChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      conversations: {},
      messages: {},
      messageCache: {},
      isSyncing: {},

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

          // Trim to last MAX_MESSAGES_PER_CHAT messages
          const trimmed = merged.slice(-MAX_MESSAGES_PER_CHAT);

          try {
            if (typeof window !== "undefined") {
              localStorage.setItem(
                `chat_msgs_${chatId}`,
                JSON.stringify(trimmed)
              );
            }
          } catch {}

          const result = {
            messages: {
              ...state.messages,
              [chatId]: trimmed,
            },
            messageCache: {
              ...state.messageCache,
              [chatId]: {
                messages: trimmed,
                lastAccessed: Date.now(),
              },
            },
          };

          // Cleanup after hydrate
          setTimeout(() => get().cleanupStorage(), 0);

          return result;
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

          // Trim to last MAX_MESSAGES_PER_CHAT messages
          const trimmed = merged.slice(-MAX_MESSAGES_PER_CHAT);

          try {
            if (typeof window !== "undefined") {
              localStorage.setItem(
                `chat_msgs_${chatId}`,
                JSON.stringify(trimmed)
              );
            }
          } catch {}

          const result = {
            messages: {
              ...state.messages,
              [chatId]: trimmed,
            },
            messageCache: {
              ...state.messageCache,
              [chatId]: {
                messages: trimmed,
                lastAccessed: Date.now(),
              },
            },
          };

          // Cleanup after merge
          setTimeout(() => get().cleanupStorage(), 0);

          return result;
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

          // Check if message already exists (handle duplicates)
          // Match by ID OR by temp message (text + sender for optimistic updates)
          const tempMessageIndex = existing.findIndex(
            m =>
              m.message_id === msg.message_id || // Exact ID match
              (m.message_id.startsWith("temp_") && // Optimistic message
                m.text === msg.text &&
                m.sender === msg.sender)
          );

          const updatedMessages =
            tempMessageIndex !== -1
              ? // Replace existing message (optimistic or duplicate)
                existing.map((m, idx) => (idx === tempMessageIndex ? msg : m))
              : // Add new message
                [...existing, msg];

          const next: Partial<ChatState> = {
            messages: {
              ...state.messages,
              [msg.chat_id]: updatedMessages,
            },
          };

          // Only update conversations if it exists
          if (state.conversations[msg.chat_id]) {
            next.conversations = {
              ...state.conversations,
              [msg.chat_id]: {
                ...state.conversations[msg.chat_id],
                last_message: msg,
              },
            };
          }

          try {
            if (typeof window !== "undefined") {
              localStorage.setItem(
                `chat_msgs_${msg.chat_id}`,
                JSON.stringify(updatedMessages)
              );
            }
          } catch {}
          return next;
        }),

      updateMessageStatus: (chatId, tempId, status, serverId) =>
        set((state): Partial<ChatState> => {
          const msgs = state.messages[chatId];
          if (!msgs) return {};

          const updated = msgs.map(m =>
            m.message_id === tempId
              ? {
                  ...m,
                  message_id: serverId ?? m.message_id,
                  status,
                }
              : m
          );

          try {
            if (typeof window !== "undefined") {
              localStorage.setItem(
                `chat_msgs_${chatId}`,
                JSON.stringify(updated)
              );
            }
          } catch {}

          return {
            messages: {
              ...state.messages,
              [chatId]: updated,
            },
          };
        }),

      // Get messages for a chat (returns empty array if no cache)
      getMessages: (chatId: string) => {
        const state = get();
        return state.messages[chatId] ?? [];
      },

      // Set syncing status
      setSyncing: (chatId: string, status: boolean) => {
        set(state => {
          // Only update if the status actually changed
          if (state.isSyncing[chatId] === status) return state;

          return {
            isSyncing: {
              ...state.isSyncing,
              [chatId]: status,
            },
          };
        });
      },

      // LRU eviction - keeps last MAX_CONVERSATIONS based on lastAccessed
      cleanupStorage: () => {
        const state = get();
        const cache = state.messageCache;
        const chatIds = Object.keys(cache);

        // Only cleanup if we exceed MAX_CONVERSATIONS
        if (chatIds.length <= MAX_CONVERSATIONS) return;

        // Sort by lastAccessed (oldest first)
        const sortedChats = chatIds.sort(
          (a, b) => cache[a].lastAccessed - cache[b].lastAccessed
        );

        // Remove oldest chats to get down to MAX_CONVERSATIONS
        const toRemove = sortedChats.slice(
          0,
          chatIds.length - MAX_CONVERSATIONS
        );

        set(state => {
          const newMessages = { ...state.messages };
          const newCache = { ...state.messageCache };

          toRemove.forEach(chatId => {
            delete newMessages[chatId];
            delete newCache[chatId];

            // Also remove from localStorage
            try {
              if (typeof window !== "undefined") {
                localStorage.removeItem(`chat_msgs_${chatId}`);
              }
            } catch {}
          });

          return {
            messages: newMessages,
            messageCache: newCache,
          };
        });
      },
    }),
    {
      name: "david-chat-storage", // localStorage key
      partialize: state => ({
        // Persist messages and messageCache, not syncing status
        messages: state.messages,
        messageCache: state.messageCache,
      }),
    }
  )
);
