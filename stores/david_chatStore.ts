import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type {
  Conversation,
  Message,
  ChatParticipant,
} from "@/lib/api/types/chat";

interface ChatState {
  // Conversations
  conversations: Conversation[];
  setConversations: (conversations: Conversation[]) => void;
  updateConversation: (chatId: string, updates: Partial<Conversation>) => void;

  // Messages cache (in-memory only)
  messages: Record<string, Message[]>;
  getMessages: (chatId: string) => Message[];
  setMessages: (chatId: string, messages: Message[]) => void;
  addMessage: (message: Message) => void;
  mergeMessages: (chatId: string, messages: Message[]) => void;
  addOptimisticMessage: (message: Message) => void;
  updateMessageStatus: (
    chatId: string,
    messageId: string,
    status: "sending" | "sent" | "failed"
  ) => void;
  removeOptimisticMessage: (chatId: string, messageId: string) => void;

  // UI State
  selectedChatId: string | null;
  setSelectedChatId: (chatId: string | null) => void;

  // Sync state
  isSyncing: Record<string, boolean>;
  setSyncing: (chatId: string, syncing: boolean) => void;

  // Clear cache
  clearCache: () => void;
}

export const useDavidChatStore = create<ChatState>()(
  devtools(
    (set, get) => ({
      // Initial state
      conversations: [],
      messages: {},
      selectedChatId: null,
      isSyncing: {},

      // Conversations
      setConversations: conversations => {
        set({ conversations }, false, "setConversations");
      },

      updateConversation: (chatId, updates) => {
        set(
          state => ({
            conversations: state.conversations.map(conv =>
              conv.chat_id === chatId ? { ...conv, ...updates } : conv
            ),
          }),
          false,
          "updateConversation"
        );
      },

      // Messages
      getMessages: chatId => {
        const state = get();
        const messages = state.messages[chatId] || [];
        return messages;
      },

      setMessages: (chatId, messages) => {
        set(
          state => ({
            messages: {
              ...state.messages,
              [chatId]: messages,
            },
          }),
          false,
          "setMessages"
        );
      },

      addMessage: message => {
        const { chat_id } = message;
        set(
          state => {
            const existingMessages = state.messages[chat_id] || [];

            // Check if message already exists (prevent duplicates)
            const messageExists = existingMessages.some(
              m => m.message_id === message.message_id
            );

            if (messageExists) {
              return state;
            }

            return {
              messages: {
                ...state.messages,
                [chat_id]: [...existingMessages, message],
              },
            };
          },
          false,
          "addMessage"
        );
      },

      mergeMessages: (chatId, messages) => {
        set(
          state => {
            const existingMessages = state.messages[chatId] || [];
            const existingIds = new Set(
              existingMessages.map(m => m.message_id)
            );

            // Only add messages that don't exist yet
            const newMessages = messages.filter(
              m => !existingIds.has(m.message_id)
            );

            // Combine and sort by timestamp
            const combined = [...existingMessages, ...newMessages].sort(
              (a, b) =>
                new Date(a.timestamp).getTime() -
                new Date(b.timestamp).getTime()
            );

            return {
              messages: {
                ...state.messages,
                [chatId]: combined,
              },
            };
          },
          false,
          "mergeMessages"
        );
      },

      addOptimisticMessage: message => {
        const { chat_id } = message;

        if (!chat_id) {
          console.error(
            "❌ [Store] chat_id is undefined in optimistic message!"
          );
          return;
        }

        set(
          state => {
            const existingMessages = state.messages[chat_id] || [];

            // Check if message already exists (prevent duplicates)
            const messageExists = existingMessages.some(
              m => m.message_id === message.message_id
            );

            if (messageExists) {
              return state;
            }

            return {
              messages: {
                ...state.messages,
                [chat_id]: [...existingMessages, message],
              },
            };
          },
          false,
          "addOptimisticMessage"
        );
      },

      updateMessageStatus: (chatId, messageId, status) => {
        set(
          state => {
            const messages = state.messages[chatId] || [];
            return {
              messages: {
                ...state.messages,
                [chatId]: messages.map(msg =>
                  msg.message_id === messageId ? { ...msg, status } : msg
                ),
              },
            };
          },
          false,
          "updateMessageStatus"
        );
      },

      removeOptimisticMessage: (chatId, messageId) => {
        set(
          state => {
            const messages = state.messages[chatId] || [];
            return {
              messages: {
                ...state.messages,
                [chatId]: messages.filter(msg => msg.message_id !== messageId),
              },
            };
          },
          false,
          "removeOptimisticMessage"
        );
      },

      // UI State
      setSelectedChatId: chatId => {
        set({ selectedChatId: chatId }, false, "setSelectedChatId");
      },

      // Sync state
      setSyncing: (chatId, syncing) => {
        set(
          state => ({
            isSyncing: {
              ...state.isSyncing,
              [chatId]: syncing,
            },
          }),
          false,
          "setSyncing"
        );
      },

      // Clear cache
      clearCache: () => {
        set(
          {
            messages: {},
            conversations: [],
            selectedChatId: null,
            isSyncing: {},
          },
          false,
          "clearCache"
        );
      },
    }),
    { name: "david-chat-store" }
  )
);
