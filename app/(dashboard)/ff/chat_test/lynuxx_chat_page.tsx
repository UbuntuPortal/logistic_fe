"use client";

/**
 * Lynuxx* - FF Messaging Page Component
 * Integrates with existing chat hooks and WebSocket for real-time messaging
 * Uses: useConversations, useConversation, useChatWebSocket from @/lib/api
 */

import React, { useEffect, useRef, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  AlertCircle,
  Bell,
  Calendar,
  CheckCheck,
  Clock,
  FileText,
  MoreVertical,
  Package,
  Paperclip,
  Phone,
  Plus,
  Search,
  Send,
  Truck,
  Users,
  Video,
  X,
  MessageCircle,
  Wifi,
  WifiOff,
} from "lucide-react";
import {
  useConversations,
  useConversation,
  useChatWebSocket,
  useStartConversation,
} from "@/lib/api";
import { useChatStore } from "@/stores/chatStore";
import { Skeleton } from "@/components/ui/skeleton";
import type { Conversation, ChatMessage } from "@/lib/api/types/chat";

// Lynuxx* - Conversation List Skeleton Component
const ConversationListSkeleton = () => (
  <div className="space-y-2 p-2">
    {[1, 2, 3, 4, 5].map(i => (
      <div key={i} className="flex items-start space-x-3 rounded-lg p-3">
        <Skeleton className="h-12 w-12 rounded-full" />
        <div className="flex-1 space-y-2">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-16" />
          </div>
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-20" />
        </div>
      </div>
    ))}
  </div>
);

// Lynuxx* - Messages Skeleton Component
const MessagesSkeleton = () => (
  <div className="flex-1 space-y-4 overflow-y-auto p-6">
    {/* Left message */}
    <div className="flex justify-start">
      <div className="max-w-xs space-y-1">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-16 w-48 rounded-lg" />
        <Skeleton className="h-3 w-12" />
      </div>
    </div>
    {/* Right message */}
    <div className="flex justify-end">
      <div className="max-w-xs space-y-1">
        <Skeleton className="h-20 w-56 rounded-lg" />
        <div className="flex justify-end">
          <Skeleton className="h-3 w-12" />
        </div>
      </div>
    </div>
    {/* Left message */}
    <div className="flex justify-start">
      <div className="max-w-xs space-y-1">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-12 w-40 rounded-lg" />
        <Skeleton className="h-3 w-12" />
      </div>
    </div>
    {/* Right message */}
    <div className="flex justify-end">
      <div className="max-w-xs space-y-1">
        <Skeleton className="h-14 w-52 rounded-lg" />
        <div className="flex justify-end">
          <Skeleton className="h-3 w-12" />
        </div>
      </div>
    </div>
  </div>
);

// Lynuxx* - Helper function to format timestamp
const formatTimestamp = (timestamp: string): string => {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  return date.toLocaleDateString();
};

// Lynuxx* - Helper function to format message time
const formatMessageTime = (timestamp: string): string => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

// Lynuxx* - Helper function to get user initials for avatar fallback
const getInitials = (name: string): string => {
  return name
    .split(" ")
    .map(n => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

/**
 * Lynuxx* - FF Messaging Page Component
 * Uses real API data with WebSocket for real-time messaging
 */
const LynuxxFFMessaging = () => {
  // Lynuxx* - Session for current user info
  const { data: session } = useSession();
  const currentUserId = session?.user?.id ?? "";

  // Lynuxx* - Get chatId from URL query params (for direct navigation from requests)
  const searchParams = useSearchParams();
  const chatIdFromUrl = searchParams.get("chatId");

  // Lynuxx* - Zustand store for real-time messages
  const storeMessages = useChatStore(s => s.messages);
  const hydrateMessages = useChatStore(s => s.hydrateMessages);

  // Lynuxx* - Fetch conversations from API
  const {
    data: conversations = [],
    isLoading,
    error,
    refetch: refetchConversations,
  } = useConversations();

  const [selectedConversation, setSelectedConversation] =
    useState<Conversation | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [messageInput, setMessageInput] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [showShipmentDetails, setShowShipmentDetails] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Lynuxx* - Fetch conversation details (including messages) when a conversation is selected
  const { data: conversationDetail, isLoading: isLoadingMessages } =
    useConversation(selectedConversation?.chat_id ?? null);

  // Lynuxx* - WebSocket connection for real-time messaging
  const { sendChatMessage, isConnected, connectionStatus } = useChatWebSocket({
    conversationId: selectedConversation?.chat_id ?? "",
    shouldConnect: !!selectedConversation?.chat_id,
  });

  // Lynuxx* - Start conversation mutation (for initiating chats from requests page)
  const startConversationMutation = useStartConversation();

  // Lynuxx* - Hydrate store with API messages when conversation detail loads
  useEffect(() => {
    if (conversationDetail?.messages && selectedConversation?.chat_id) {
      hydrateMessages(
        selectedConversation.chat_id,
        conversationDetail.messages
      );
    }
  }, [
    conversationDetail?.messages,
    selectedConversation?.chat_id,
    hydrateMessages,
  ]);

  // Lynuxx* - Get messages from store (includes real-time updates)
  const currentMessages = selectedConversation?.chat_id
    ? (storeMessages[selectedConversation.chat_id] ?? [])
    : [];

  // Lynuxx* - Set conversation from URL param or default to first when data loads
  useEffect(() => {
    if (conversations.length > 0 && !selectedConversation) {
      if (chatIdFromUrl) {
        const conversationFromUrl = conversations.find(
          conv => conv.chat_id === chatIdFromUrl
        );
        if (conversationFromUrl) {
          setSelectedConversation(conversationFromUrl);
          return;
        }
      }
      setSelectedConversation(conversations[0]);
    }
  }, [conversations, selectedConversation, chatIdFromUrl]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [currentMessages, scrollToBottom]);

  // Lynuxx* - Filter conversations based on search query and filter type
  const filteredConversations = React.useMemo(() => {
    let filtered = conversations;

    if (searchQuery) {
      filtered = filtered.filter(
        conv =>
          conv.bco.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
          conv.ff.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
          conv.bco.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
          conv.ff.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (filterType === "bco") {
      filtered = filtered.filter(
        conv => conv.bco.role === "beneficial_cargo_owner"
      );
    } else if (filterType === "ff") {
      filtered = filtered.filter(conv => conv.ff.role === "freight_forwarder");
    }

    return filtered;
  }, [conversations, searchQuery, filterType]);

  // Lynuxx* - For FF view, show BCO as the conversation partner
  const getConversationPartner = (conv: Conversation) => conv.bco;

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "beneficial_cargo_owner":
        return "👤";
      case "freight_forwarder":
        return "🚛";
      default:
        return "👤";
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case "beneficial_cargo_owner":
        return "BCO";
      case "freight_forwarder":
        return "FF";
      default:
        return role;
    }
  };

  const handleSendMessage = useCallback(() => {
    if (messageInput.trim() && isConnected) {
      sendChatMessage(messageInput.trim());
      setMessageInput("");
    }
  }, [messageInput, isConnected, sendChatMessage]);

  const handleKeyPress = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSendMessage();
      }
    },
    [handleSendMessage]
  );

  // Lynuxx* - Full page skeleton loading state
  if (isLoading) {
    return (
      <div className="relative flex h-[90vh] bg-gray-50">
        {/* Sidebar Skeleton */}
        <div className="flex w-80 flex-col border-r border-gray-200 bg-white">
          <div className="border-b border-gray-200 p-4">
            <div className="mb-4 flex items-center justify-between">
              <Skeleton className="h-6 w-24" />
              <div className="flex space-x-2">
                <Skeleton className="h-8 w-8 rounded-lg" />
                <Skeleton className="h-8 w-8 rounded-lg" />
              </div>
            </div>
            <Skeleton className="h-10 w-full rounded-lg" />
            <div className="mt-3 flex space-x-1 rounded-lg bg-gray-100 p-1">
              <Skeleton className="h-8 flex-1 rounded-md" />
              <Skeleton className="h-8 flex-1 rounded-md" />
              <Skeleton className="h-8 flex-1 rounded-md" />
            </div>
          </div>
          <ConversationListSkeleton />
        </div>

        {/* Main Chat Area Skeleton */}
        <div className="flex flex-1 flex-col">
          <div className="border-b border-gray-200 bg-white px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-3 w-48" />
                </div>
              </div>
              <div className="flex space-x-2">
                <Skeleton className="h-8 w-8 rounded-lg" />
                <Skeleton className="h-8 w-8 rounded-lg" />
                <Skeleton className="h-8 w-8 rounded-lg" />
              </div>
            </div>
          </div>
          <MessagesSkeleton />
          <div className="border-t border-gray-200 bg-white p-4">
            <div className="flex items-center space-x-4">
              <Skeleton className="h-8 w-8 rounded-lg" />
              <Skeleton className="h-24 flex-1 rounded-lg" />
              <Skeleton className="h-10 w-10 rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Lynuxx* - Error state
  if (error) {
    return (
      <div className="flex h-[90vh] items-center justify-center bg-gray-50">
        <div className="text-center">
          <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-500" />
          <h2 className="text-xl font-semibold text-gray-900">
            Failed to load conversations
          </h2>
          <p className="text-gray-600">Please try again later.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-[90vh] bg-gray-50">
      {/* Sidebar */}
      <div className="flex w-80 flex-col border-r border-gray-200 bg-white">
        {/* Sidebar Header */}
        <div className="border-b border-gray-200 p-4">
          <div className="mb-4 flex items-center justify-between">
            <h1 className="text-xl font-semibold text-gray-900">Messages</h1>
            <div className="flex items-center space-x-2">
              {/* Lynuxx* - Connection status indicator */}
              <div className="flex items-center space-x-1">
                {isConnected ? (
                  <Wifi className="h-4 w-4 text-green-500" />
                ) : (
                  <WifiOff className="h-4 w-4 text-gray-400" />
                )}
                <span className="text-xs text-gray-500">
                  {connectionStatus}
                </span>
              </div>
              <button className="rounded-lg p-2 hover:bg-gray-100">
                <Bell className="h-5 w-5 text-gray-500" />
              </button>
              <button className="rounded-lg p-2 hover:bg-gray-100">
                <Plus className="h-5 w-5 text-gray-500" />
              </button>
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 focus:border-transparent focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Lynuxx* - Filter Tabs */}
          <div className="mt-3 flex space-x-1 rounded-lg bg-gray-100 p-1">
            {[
              { key: "all", label: "All", icon: Users },
              { key: "bco", label: "BCO", icon: Users },
              { key: "ff", label: "FF", icon: Truck },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setFilterType(key)}
                className={`flex flex-1 items-center justify-center space-x-1 rounded px-2 py-1.5 text-xs font-medium transition-colors ${
                  filterType === key
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <Icon className="h-3 w-3" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Lynuxx* - Conversations List */}
        <div className="flex-1 overflow-y-auto">
          {filteredConversations.length === 0 ? (
            <div className="flex h-full items-center justify-center p-4">
              <p className="text-center text-gray-500">
                No conversations found
              </p>
            </div>
          ) : (
            filteredConversations.map(conversation => {
              const partner = getConversationPartner(conversation);
              return (
                <div
                  key={conversation.chat_id}
                  onClick={() => setSelectedConversation(conversation)}
                  className={`cursor-pointer border-b border-l-4 border-gray-100 border-l-primary/30 p-4 hover:bg-gray-50 ${
                    selectedConversation?.chat_id === conversation.chat_id
                      ? "bg-blue-50"
                      : ""
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <div className="relative">
                      {partner.company_logo ? (
                        <img
                          src={partner.company_logo}
                          alt={partner.username}
                          className="h-12 w-12 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white">
                          {getInitials(partner.username)}
                        </div>
                      )}
                      <div className="absolute -bottom-1 -right-1 text-xs">
                        {getRoleIcon(partner.role)}
                      </div>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <h3 className="truncate text-sm font-semibold text-gray-900">
                            {partner.username}
                          </h3>
                          <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-600">
                            {getRoleLabel(partner.role)}
                          </span>
                        </div>
                        <span className="text-xs text-gray-500">
                          {conversation.last_message
                            ? formatTimestamp(
                                conversation.last_message.timestamp
                              )
                            : formatTimestamp(conversation.start_time)}
                        </span>
                      </div>

                      <p className="mb-1 text-xs text-gray-600">
                        {partner.email}
                      </p>

                      <div className="flex items-center justify-between">
                        <p className="flex-1 truncate text-sm text-gray-600">
                          {conversation.last_message?.text || "No messages yet"}
                        </p>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-xs font-medium text-gray-500">
                          {partner.country}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Lynuxx* - Main Chat Area */}
      <div className="flex flex-1 flex-col">
        {selectedConversation ? (
          <>
            {/* Chat Header */}
            <div className="border-b border-gray-200 bg-white px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    {getConversationPartner(selectedConversation)
                      .company_logo ? (
                      <img
                        src={
                          getConversationPartner(selectedConversation)
                            .company_logo!
                        }
                        alt={
                          getConversationPartner(selectedConversation).username
                        }
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white">
                        {getInitials(
                          getConversationPartner(selectedConversation).username
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center space-x-2">
                      <h2 className="text-lg font-semibold text-gray-900">
                        {getConversationPartner(selectedConversation).username}
                      </h2>
                      <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-600">
                        {getRoleLabel(
                          getConversationPartner(selectedConversation).role
                        )}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      {getConversationPartner(selectedConversation).email}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setShowShipmentDetails(!showShipmentDetails)}
                    className="rounded-lg p-2 hover:bg-gray-100"
                  >
                    <Package className="h-5 w-5 text-gray-500" />
                  </button>
                  <button className="rounded-lg p-2 hover:bg-gray-100">
                    <Phone className="h-5 w-5 text-gray-500" />
                  </button>
                  <button className="rounded-lg p-2 hover:bg-gray-100">
                    <Video className="h-5 w-5 text-gray-500" />
                  </button>
                  <button className="rounded-lg p-2 hover:bg-gray-100">
                    <MoreVertical className="h-5 w-5 text-gray-500" />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-1 overflow-hidden">
              {/* Messages Area */}
              <div className="flex flex-1 flex-col">
                <div className="flex-1 space-y-4 overflow-y-auto p-6">
                  {isLoadingMessages ? (
                    <MessagesSkeleton />
                  ) : currentMessages.length > 0 ? (
                    currentMessages
                      .sort(
                        (a, b) =>
                          new Date(a.timestamp).getTime() -
                          new Date(b.timestamp).getTime()
                      )
                      .map(message => {
                        const isOwn = message.sender === currentUserId;
                        const senderUser = isOwn
                          ? conversationDetail?.ff
                          : conversationDetail?.bco;

                        return (
                          <div
                            key={message.message_id}
                            className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
                          >
                            <div
                              className={`max-w-xs lg:max-w-md ${isOwn ? "order-2" : "order-1"}`}
                            >
                              {!isOwn && senderUser && (
                                <p className="mb-1 ml-1 text-xs text-gray-500">
                                  {senderUser.username}
                                </p>
                              )}

                              <div
                                className={`rounded-lg px-4 py-2 ${
                                  isOwn
                                    ? "bg-primary text-white"
                                    : "bg-gray-100 text-gray-900"
                                }`}
                              >
                                <p className="text-sm">{message.text}</p>
                              </div>

                              <div
                                className={`mt-1 flex items-center space-x-1 ${
                                  isOwn ? "justify-end" : "justify-start"
                                }`}
                              >
                                <span className="text-xs text-gray-500">
                                  {formatMessageTime(message.timestamp)}
                                </span>
                                {isOwn && message.status === "sending" && (
                                  <Clock className="h-3 w-3 text-gray-400" />
                                )}
                                {isOwn && message.status === "sent" && (
                                  <CheckCheck className="h-4 w-4 text-primary" />
                                )}
                                {isOwn && message.status === "failed" && (
                                  <AlertCircle className="h-4 w-4 text-red-500" />
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <div className="text-center">
                        <MessageCircle className="mx-auto mb-4 h-12 w-12 text-gray-300" />
                        <p className="text-gray-500">
                          No messages yet. Start a conversation!
                        </p>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input */}
                <div className="border-t border-gray-200 bg-white p-4">
                  <div className="flex items-end space-x-4">
                    <button className="rounded-lg p-2 hover:bg-gray-100">
                      <Paperclip className="h-5 w-5 text-gray-500" />
                    </button>

                    <div className="flex-1">
                      <textarea
                        value={messageInput}
                        onChange={e => setMessageInput(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder={
                          isConnected ? "Type your message..." : "Connecting..."
                        }
                        disabled={!isConnected}
                        className="w-full resize-none rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                        rows={1}
                      />
                    </div>

                    <button
                      onClick={handleSendMessage}
                      disabled={!messageInput.trim() || !isConnected}
                      className="rounded-lg bg-primary p-2 text-white transition-colors hover:bg-blue-600 disabled:bg-gray-300"
                    >
                      <Send className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Lynuxx* - Conversation Details Sidebar */}
              {showShipmentDetails && selectedConversation && (
                <div className="w-80 overflow-y-auto border-l border-gray-200 bg-white p-6">
                  <div className="mb-6 flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900">
                      Conversation Details
                    </h3>
                    <button
                      onClick={() => setShowShipmentDetails(false)}
                      className="rounded p-1 hover:bg-gray-100"
                    >
                      <X className="h-4 w-4 text-gray-500" />
                    </button>
                  </div>

                  <div className="space-y-6">
                    {/* Participant Info */}
                    <div>
                      <h4 className="mb-3 text-sm font-medium text-gray-900">
                        Participant
                      </h4>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Name</span>
                          <span className="text-sm font-medium">
                            {
                              getConversationPartner(selectedConversation)
                                .username
                            }
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Email</span>
                          <span className="max-w-[150px] truncate text-sm font-medium">
                            {getConversationPartner(selectedConversation).email}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Role</span>
                          <span className="rounded-full bg-gray-100 px-2 py-1 text-xs font-medium text-gray-800">
                            {getRoleLabel(
                              getConversationPartner(selectedConversation).role
                            )}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Country</span>
                          <span className="text-sm font-medium">
                            {
                              getConversationPartner(selectedConversation)
                                .country
                            }
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Conversation Info */}
                    <div>
                      <h4 className="mb-3 text-sm font-medium text-gray-900">
                        Conversation
                      </h4>
                      <div className="space-y-3">
                        <div className="flex items-center space-x-2">
                          <Calendar className="h-4 w-4 text-primary" />
                          <div>
                            <p className="text-sm font-medium">Started</p>
                            <p className="text-xs text-gray-500">
                              {new Date(
                                selectedConversation.start_time
                              ).toLocaleString()}
                            </p>
                          </div>
                        </div>
                        {selectedConversation.last_message && (
                          <div className="flex items-center space-x-2">
                            <Clock className="h-4 w-4 text-orange-500" />
                            <div>
                              <p className="text-sm font-medium">
                                Last Activity
                              </p>
                              <p className="text-xs text-gray-500">
                                {formatTimestamp(
                                  selectedConversation.last_message.timestamp
                                )}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Quick Actions */}
                    <div>
                      <h4 className="mb-3 text-sm font-medium text-gray-900">
                        Quick Actions
                      </h4>
                      <div className="space-y-2">
                        <button className="flex w-full items-center space-x-2 rounded-lg p-2 text-left hover:bg-gray-50">
                          <FileText className="h-4 w-4 text-gray-500" />
                          <span className="text-sm">View Documents</span>
                        </button>
                        <button className="flex w-full items-center space-x-2 rounded-lg p-2 text-left hover:bg-gray-50">
                          <AlertCircle className="h-4 w-4 text-gray-500" />
                          <span className="text-sm">Report Issue</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center">
            <div className="text-center">
              <MessageCircle className="mx-auto mb-4 h-16 w-16 text-gray-300" />
              <p className="text-gray-500">
                Select a conversation to start messaging
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LynuxxFFMessaging;
