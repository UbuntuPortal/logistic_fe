"use client";

import type React from "react";

import { useCallback, useEffect, useState, useRef } from "react";
import { useChatStore, type Conversation } from "@/stores/chatStore";
import { useChatSocket } from "@/hooks/useChatSocket";
import { useShallow } from "zustand/react/shallow";
import { Send, Plus, MessageCircle } from "lucide-react";

// whatare there

interface Props {
  token: string;
  currentUserId: string;
  email: string;
}

export default function ChatScreen({ token, currentUserId, email }: Props) {
  const conversations = useChatStore(
    useShallow(s => Object.values(s.conversations))
  );

  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [isCreatingChat, setIsCreatingChat] = useState(false);
  const [newChatEmail, setNewChatEmail] = useState("");

  const messages = useChatStore(
    useShallow(s => s.messages[selectedChatId ?? ""] || [])
  );

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_AUTH_API_URL}/chat/conversations/`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(data => useChatStore.getState().hydrateConversations(data));
  }, [token]);

  useEffect(() => {
    if (!selectedChatId) return;

    // load locally persisted messages first (to avoid appearing to lose today's messages)
    useChatStore.getState().loadMessagesFromStorage(selectedChatId);

    fetch(
      `${process.env.NEXT_PUBLIC_AUTH_API_URL}/chat/conversations/${selectedChatId}/`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    )
      .then(r => r.json())
      .then(data => {
        useChatStore.getState().hydrateMessages(selectedChatId, data.messages);
      });
  }, [selectedChatId, token]);

  const { sendMessage } = useChatSocket({
    chatId: selectedChatId,
    token,
    currentUserId,
    enabled: !!selectedChatId,
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const getOtherParticipant = (c: Conversation) => {
    if (c.ff?.id === currentUserId) return c.bco;
    return c.ff;
  };

  const handleStartChat = useCallback(
    async (email: string) => {
      if (!email) return;
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_AUTH_API_URL}/chat/conversations/start_conversation/`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ email }),
          }
        );
        const data = await res.json();
        if (data.chat_id) {
          useChatStore.getState().hydrateConversations([data]);
          setSelectedChatId(data.chat_id);
          setIsCreatingChat(false);
        }
      } catch (err) {
        console.error("Failed to create chat", err);
      }
    },
    [token]
  );

  // I want to start a chat when there is email
  useEffect(() => {
    if (!email) return;
    handleStartChat(email);
  }, [email, handleStartChat]);

  const handleCreateChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChatEmail.trim()) return;

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_AUTH_API_URL}/chat/conversations/start_conversation/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ email: newChatEmail }),
        }
      );
      const data = await res.json();
      if (data.chat_id) {
        useChatStore.getState().hydrateConversations([data]);
        setSelectedChatId(data.chat_id);
        setIsCreatingChat(false);
        setNewChatEmail("");
      }
    } catch (err) {
      console.error("Failed to create chat", err);
    }
  };

  return (
    <div className="flex h-[92vh] overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Sidebar */}
      <aside className="flex w-80 flex-shrink-0 flex-col border-r border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <div className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-purple-600" />
            <h2 className="text-xl font-semibold text-slate-900">Messages</h2>
          </div>
          <button
            onClick={() => setIsCreatingChat(!isCreatingChat)}
            className="rounded-lg bg-gradient-to-r from-purple-600 to-purple-700 p-2 text-white transition-all hover:shadow-md active:scale-95"
            title="Start new chat"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>

        {isCreatingChat && (
          <form
            onSubmit={handleCreateChat}
            className="border-b border-slate-200 bg-gradient-to-b from-purple-50 to-transparent p-4"
          >
            <input
              className="mb-3 w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-500 outline-none transition-all focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
              placeholder="Enter user email..."
              value={newChatEmail}
              onChange={e => setNewChatEmail(e.target.value)}
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-gradient-to-r from-purple-600 to-purple-700 py-2.5 text-sm font-medium text-white transition-all hover:shadow-md active:scale-95"
            >
              Start Chat
            </button>
          </form>
        )}

        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="flex h-full items-center justify-center p-4 text-center text-slate-500">
              <div>
                <MessageCircle className="mx-auto mb-2 h-8 w-8 opacity-50" />
                <p className="text-sm">No conversations yet</p>
              </div>
            </div>
          ) : (
            conversations.map(c => {
              const other = getOtherParticipant(c);
              return (
                <button
                  key={c.chat_id}
                  onClick={() => setSelectedChatId(c.chat_id)}
                  className={`block w-full border-b border-slate-200 px-4 py-4 text-left transition-all ${
                    selectedChatId === c.chat_id
                      ? "bg-gradient-to-r from-purple-100 to-transparent"
                      : "hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold text-slate-900">
                        {other?.username || other?.email || "Unknown User"}
                      </div>
                      <div className="mt-0.5 truncate text-sm text-slate-600">
                        {c.last_message?.text || "No messages yet"}
                      </div>
                      <div className="mt-1 text-xs uppercase tracking-wide text-slate-400">
                        {other?.role?.replace("_", " ") || "User"}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Chat Area */}
      <main className="flex flex-1 flex-col overflow-hidden bg-white">
        {selectedChatId ? (
          <>
            <div className="h-full flex-1 space-y-3 overflow-y-auto px-6 py-6">
              {messages.map(m => (
                <div
                  key={m.message_id}
                  className={`flex ${m.sender === currentUserId ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[65%] rounded-xl px-5 py-3 shadow-sm ${
                      m.sender === currentUserId
                        ? "bg-gradient-to-br from-purple-600 to-purple-700 text-white"
                        : "bg-slate-100 text-slate-900"
                    }`}
                  >
                    <div className="text-sm leading-relaxed">{m.text}</div>
                    <div
                      className={`mt-1.5 flex items-center gap-1 text-xs ${
                        m.sender === currentUserId
                          ? "text-purple-100"
                          : "text-slate-500"
                      }`}
                    >
                      {m.status && (
                        <span suppressHydrationWarning>{m.status}</span>
                      )}
                      <span suppressHydrationWarning>
                        {new Date(m.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                const form = e.target as HTMLFormElement;
                const input = form.elements.namedItem(
                  "message"
                ) as HTMLInputElement;

                if (!input.value.trim()) return;
                sendMessage(input.value);
                input.value = "";
              }}
              className="flex gap-3 border-t border-slate-200 bg-white px-6 py-4"
            >
              <input
                name="message"
                className="flex-1 rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder-slate-500 outline-none transition-all focus:border-purple-500 focus:bg-white focus:ring-2 focus:ring-purple-100"
                placeholder="Type a message..."
                autoComplete="off"
              />
              <button className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-purple-700 px-4 py-3 font-medium text-white transition-all hover:shadow-md active:scale-95">
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <MessageCircle className="mb-4 h-12 w-12 text-slate-300" />
            <p className="text-lg font-medium text-slate-600">
              Select a conversation
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Choose a chat from the sidebar to start messaging
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
