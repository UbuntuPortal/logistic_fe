/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import {
  MoreVertical,
  Package,
  Paperclip,
  Send,
  Users,
  X,
  Loader2,
  Search,
  ArrowLeft,
  FileText,
  Download,
  Eye,
} from "lucide-react";
import {
  useConversations,
  useConversation,
  useStartConversation,
  useUploadFile,
} from "@/lib/api/hooks/useChat";
import { useChatWebSocket } from "@/lib/websocket/david_chatWebSocket";
import type {
  ChatMessage,
  ChatParticipant,
  Conversation,
} from "@/lib/api/types/chat";
import type { WSIncomingMessage } from "@/lib/api/types/chat";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useDavidChatStore } from "@/stores/david_chatStore";
import { uploadToCloudinary } from "@/lib/cloudinary";

// Helper function to get other participant
const getOtherParticipant = (
  conversation: Conversation,
  currentUserId: string
): ChatParticipant => {
  return conversation.ff.id === currentUserId
    ? conversation.bco
    : conversation.ff;
};

// Helper function to check if message is from current user
const isOwnMessage = (message: ChatMessage, currentUserId: string): boolean => {
  return message.sender === currentUserId;
};

// Helper function to format relative time
const formatRelativeTime = (timestamp: string): string => {
  try {
    return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
  } catch {
    return timestamp;
  }
};

// Helper function to format message time
const formatMessageTime = (timestamp: string): string => {
  try {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return timestamp;
  }
};

// const getShipmentIcon = (type: string) => {
//   switch (type) {
//     case "sea":
//       return <Ship className="h-4 w-4" />;
//     case "air":
//       return <Plane className="h-4 w-4" />;
//     case "land":
//       return <Truck className="h-4 w-4" />;
//     default:
//       return <Package className="h-4 w-4" />;
//   }
// };

// const getStatusColor = (status: string) => {
//   switch (status) {
//     case "in-transit":
//       return "bg-blue-100 text-blue-800";
//     case "arrived":
//       return "bg-green-100 text-green-800";
//     case "customs-hold":
//       return "bg-red-100 text-red-800";
//     case "out-for-delivery":
//       return "bg-purple-100 text-purple-800";
//     case "documentation":
//       return "bg-yellow-100 text-yellow-800";
//     default:
//       return "bg-gray-100 text-gray-800";
//   }
// };

// const getPriorityColor = (priority: string) => {
//   switch (priority) {
//     case "high":
//       return "border-l-red-500";
//     case "medium":
//       return "border-l-yellow-500";
//     case "low":
//       return "border-l-green-500";
//     default:
//       return "border-l-gray-300";
//   }
// };

// const getTypeIcon = (type: string) => {
//   switch (type) {
//     case "customer":
//       return "👤";
//     case "freight-forwarder":
//       return "🚛";
//     case "port-agent":
//       return "⚓";
//     case "customs-agent":
//       return "📋";
//     case "delivery-agent":
//       return "📦";
//     default:
//       return "👤";
//   }
// };

const FileMessage = ({
  message,
  isOwn,
}: {
  message: ChatMessage;
  isOwn: boolean;
}) => (
  <div
    className={`flex items-center space-x-3 rounded-lg border p-3 ${isOwn ? "border-primary/20 bg-gradient-to-br from-purple-600 to-purple-700 text-white" : "border-gray-200 bg-gray-100 text-gray-900"}`}
  >
    <div className="flex-shrink-0">
      <FileText
        className={`h-8 w-8 ${isOwn ? "text-white" : "text-gray-700"}`}
      />
    </div>
    <div className="min-w-0 flex-1">
      <p
        className={`truncate text-sm font-medium ${isOwn ? "text-white" : "text-gray-900"}`}
      >
        {message.file_type?.toUpperCase()} Document
      </p>
      {message.text === "Sent a document" && (
        <p className={`text-sm ${isOwn ? "text-white/80" : "text-gray-600"}`}>
          {message.text}
        </p>
      )}
    </div>
    <div className="flex space-x-2">
      <a
        href={message.file_url || "#"}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded p-1 hover:bg-gray-200"
      >
        <Eye className={`h-4 w-4 ${isOwn ? "text-white" : "text-gray-700"}`} />
      </a>
      <a
        href={message.file_url || "#"}
        download
        className="rounded p-1 hover:bg-gray-200"
      >
        <Download
          className={`h-4 w-4 ${isOwn ? "text-white" : "text-gray-700"}`}
        />
      </a>
    </div>
  </div>
);

const LogisticsMessaging = () => {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const emailParam = searchParams.get("email");

  const [searchQuery, setSearchQuery] = useState("");
  const [messageInput, setMessageInput] = useState("");
  const [showShipmentDetails, setShowShipmentDetails] = useState(false);
  const [hasStartedConversation, setHasStartedConversation] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Chat store - single source of truth
  const chatStore = useDavidChatStore();
  const selectedChatId = chatStore.selectedChatId;
  const setSelectedChatId = chatStore.setSelectedChatId;

  // Get messages directly from store (includes optimistic messages)
  const localMessages = chatStore.getMessages(selectedChatId || "");
  const isSyncing = chatStore.isSyncing[selectedChatId || ""] || false;

  // Fetch conversations
  const { data: conversations = [], isLoading: loadingConversations } =
    useConversations();

  // Fetch selected conversation details (background sync)
  const { data: conversationData, isFetching: isFetchingConversation } =
    useConversation(selectedChatId);

  // Track syncing status
  useEffect(() => {
    if (selectedChatId) {
      chatStore.setSyncing(selectedChatId, isFetchingConversation);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedChatId, isFetchingConversation]);

  // Start conversation mutation
  const { mutate: startConversation, isPending: isStartingConversation } =
    useStartConversation();

  // Upload file mutation
  const { mutate: uploadFile } = useUploadFile();

  const currentUserId = session?.user?.id || "";
  const accessToken = session?.user?.accessToken || "";

  // Handle incoming WebSocket messages
  const handleWebSocketMessage = useCallback(
    (wsMessage: WSIncomingMessage) => {
      console.log("📨 WebSocket message received:", wsMessage);

      if (!wsMessage.chat_id) {
        console.error("❌ Received message without chat_id");
        return;
      }

      const newMessage: ChatMessage = {
        message_id: wsMessage.message_id,
        text: wsMessage.text,
        timestamp: wsMessage.timestamp,
        sender: wsMessage.sender,
        chat_id: wsMessage.chat_id,
        file_url: wsMessage.file_url || null,
        file_type: wsMessage.file_type || null,
      };

      // If this is our own message, remove the optimistic version
      if (wsMessage.sender === currentUserId) {
        const currentMessages = chatStore.getMessages(wsMessage.chat_id);
        const optimisticMessage = currentMessages.find(
          m =>
            m.message_id.startsWith("temp_") &&
            m.text === wsMessage.text &&
            m.sender === wsMessage.sender
        );

        if (optimisticMessage) {
          chatStore.removeOptimisticMessage(
            wsMessage.chat_id,
            optimisticMessage.message_id
          );
        }
      }

      // Add confirmed message to store
      chatStore.addMessage(newMessage);
    },
    // chatStore is a Zustand store - don't add to dependencies
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentUserId]
  );

  // WebSocket connection
  const { sendChatMessage, isConnected } = useChatWebSocket({
    chatId: selectedChatId || "",
    token: accessToken,
    onMessage: handleWebSocketMessage,
    shouldConnect: !!selectedChatId && !!accessToken,
  });

  // Background sync: Merge API messages with cached messages
  useEffect(() => {
    if (!conversationData?.messages || !selectedChatId) return;

    // Guard: only merge if API response belongs to selected chat
    if (conversationData.chat_id !== selectedChatId) {
      console.warn(
        `⚠️ Ignoring stale conversation data for ${conversationData.chat_id} (current: ${selectedChatId})`
      );
      return;
    }

    // Merge fresh messages from API with cached
    chatStore.mergeMessages(selectedChatId, conversationData.messages);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationData, selectedChatId]);

  // Handle email parameter - start conversation if provided
  useEffect(() => {
    if (emailParam && !hasStartedConversation && !isStartingConversation) {
      // Check if conversation already exists with this email
      const existingConversation = conversations.find(conv => {
        const otherParticipant = getOtherParticipant(conv, currentUserId);
        return otherParticipant.email === emailParam;
      });

      if (existingConversation) {
        // Conversation exists, just select it
        setSelectedChatId(existingConversation.chat_id);
        setHasStartedConversation(true);
      } else {
        // Start new conversation
        startConversation(
          { email: emailParam },
          {
            onSuccess: newConversation => {
              setSelectedChatId(newConversation.chat_id);
              setHasStartedConversation(true);
              toast.success("Conversation started!");
            },
            onError: error => {
              console.error("Failed to start conversation:", error);
              toast.error("Failed to start conversation");
              setHasStartedConversation(true); // Prevent retry loop
            },
          }
        );
      }
    }
  }, [
    emailParam,
    conversations,
    currentUserId,
    hasStartedConversation,
    isStartingConversation,
    startConversation,
    setSelectedChatId,
  ]);

  // Auto-select first conversation (only if no email param)
  useEffect(() => {
    if (conversations.length > 0 && !selectedChatId && !emailParam) {
      setSelectedChatId(conversations[0].chat_id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversations, selectedChatId, emailParam]);

  // Scroll to bottom when messages change
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [localMessages]);

  // Filter conversations by search query
  const filteredConversations = conversations.filter(conv => {
    const otherParticipant = getOtherParticipant(conv, currentUserId);
    const matchesSearch =
      otherParticipant.username
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      otherParticipant.email.toLowerCase().includes(searchQuery.toLowerCase());

    // Filter by type is commented out as requested
    // const matchesFilter = filterType === "all" || otherParticipant.role === filterType;

    return matchesSearch;
  });

  const selectedConversation = conversations.find(
    c => c.chat_id === selectedChatId
  );
  const otherParticipant = selectedConversation
    ? getOtherParticipant(selectedConversation, currentUserId)
    : null;

  const handleSendMessage = async () => {
    if (!isConnected || !selectedChatId) {
      toast.error("Not connected to chat server");
      return;
    }

    // If there's a selected file, upload it with the text
    if (selectedFile) {
      setIsUploadingFile(true);

      try {
        // Upload to Cloudinary
        const fileUrl = await uploadToCloudinary(
          selectedFile,
          "chat_attachments"
        );

        // Create optimistic message with file and "sending" status
        const optimisticMessage: ChatMessage = {
          message_id: `temp_${Date.now()}`,
          text: messageInput.trim() || "Sent a document",
          timestamp: new Date().toISOString(),
          sender: currentUserId,
          chat_id: selectedChatId,
          file_url: fileUrl,
          file_type: "pdf",
          status: "sending",
        };

        chatStore.addOptimisticMessage(optimisticMessage);

        // Upload file via API
        uploadFile(
          {
            chatId: selectedChatId,
            file_url: fileUrl,
            file_type: "pdf",
            text: messageInput.trim() || "Sent a document",
          },
          {
            onSuccess: data => {
              // Remove optimistic message
              chatStore.removeOptimisticMessage(
                selectedChatId,
                optimisticMessage.message_id
              );

              // Add confirmed message to store with chat_id
              chatStore.addMessage({
                ...data,
                chat_id: selectedChatId,
              });

              setMessageInput("");
              setSelectedFile(null);
            },
            onError: error => {
              console.error("File upload failed:", error);
              toast.error("Failed to upload file");

              // Remove optimistic message on error
              chatStore.removeOptimisticMessage(
                selectedChatId,
                optimisticMessage.message_id
              );
            },
          }
        );

        // Scroll to bottom
        setTimeout(scrollToBottom, 100);
      } catch (error) {
        console.error("Cloudinary upload failed:", error);
        toast.error("Failed to upload file to storage");
      } finally {
        setIsUploadingFile(false);
      }
    } else if (messageInput.trim()) {
      // No file, just send text message
      const optimisticMessage: ChatMessage = {
        message_id: `temp_${Date.now()}`,
        text: messageInput.trim(),
        timestamp: new Date().toISOString(),
        sender: currentUserId,
        chat_id: selectedChatId,
        status: "sending",
      };

      chatStore.addOptimisticMessage(optimisticMessage);

      // Send via WebSocket
      sendChatMessage(messageInput.trim());
      setMessageInput("");

      // Scroll to bottom
      setTimeout(scrollToBottom, 100);
    }
  };

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file || !selectedChatId) return;

    // Only allow PDF files
    if (file.type !== "application/pdf") {
      toast.error("Only PDF files are allowed");
      return;
    }

    // Just store the file for preview, don't upload yet
    setSelectedFile(file);

    // Reset file input so same file can be selected again if needed
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Handle canceling file selection
  const handleCancelFile = () => {
    setSelectedFile(null);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getInitials = (name: string) => {
    const [firstName, lastName] = name.split(" ");
    const firstInitial = firstName ? firstName.charAt(0).toUpperCase() : "";
    const lastInitial = lastName ? lastName.charAt(0).toUpperCase() : "";

    return `${firstInitial}${lastInitial}`;
  };

  // Loading state
  if (loadingConversations) {
    return (
      <div className="flex h-[90vh] items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="mx-auto mb-4 h-12 w-12 animate-spin text-primary" />
          <p className="text-gray-600">Loading conversations...</p>
        </div>
      </div>
    );
  }

  // Empty state
  if (!loadingConversations && conversations.length === 0) {
    return (
      <div className="flex h-[90vh] items-center justify-center bg-gray-50">
        <div className="text-center">
          <Users className="mx-auto mb-4 h-16 w-16 text-gray-400" />
          <h2 className="mb-2 text-xl font-semibold text-gray-900">
            No conversations yet
          </h2>
          <p className="text-gray-600">
            Start a conversation to begin messaging
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-[90vh] bg-gray-50">
      {/* Sidebar */}
      <div
        className={`${isMobile ? "translate-x-0" : "max-md:-translate-x-full"} z-25 z-10 flex w-80 transform flex-col border-r border-gray-200 bg-white transition-transform duration-300 max-md:fixed max-md:h-screen`}
      >
        {/* Sidebar Header */}
        <div className="border-b border-gray-200 p-4">
          <div className="mb-4 flex items-center justify-between">
            <h1 className="text-xl font-semibold text-gray-900">Messages</h1>
            <div className="flex items-center space-x-2">
              {/* Connection Status */}
              {/* <div className="flex items-center space-x-1">
                <div
                  className={`h-2 w-2 rounded-full ${
                    isConnected ? "bg-green-500" : "bg-red-500"
                  }`}
                ></div>
                <span className="text-xs text-gray-500">
                  {connectionStatus}
                </span>
              </div> */}
              <button
                onClick={() => setIsMobile(prev => !prev)}
                className="md:hidden"
              >
                <X className="size-5" />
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

          {/* Filter Tabs - Commented out as requested */}
          {/* <div className="mt-3 flex space-x-1 rounded-lg bg-gray-100 p-1">
            {[
              { key: "all", label: "All", icon: Users },
              { key: "beneficial_cargo_owner", label: "BCO", icon: Users },
              { key: "logistics_service_provider", label: "LSP", icon: Truck },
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
          </div> */}
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto">
          {filteredConversations.map(conversation => {
            const participant = getOtherParticipant(
              conversation,
              currentUserId
            );
            const isSelected = selectedChatId === conversation.chat_id;

            return (
              <div
                key={conversation.chat_id}
                onClick={() => {
                  setSelectedChatId(conversation.chat_id);
                  setIsMobile(false);
                }}
                className={`cursor-pointer border-b border-gray-100 p-4 hover:bg-gray-50 ${
                  isSelected
                    ? "bg-gradient-to-r from-purple-100 to-transparent"
                    : ""
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div className="relative">
                    <Avatar>
                      <AvatarImage
                        src={
                          participant.company_logo || "/api/placeholder/40/40"
                        }
                        alt={participant.username}
                        className="h-12 w-12 rounded-full object-cover"
                      />
                      <AvatarFallback className="bg-primary-50 text-sm">
                        {getInitials(participant.username)}{" "}
                      </AvatarFallback>
                    </Avatar>

                    <div className="absolute -bottom-1 -right-1 text-xs">
                      {participant.role === "beneficial_cargo_owner"
                        ? "👤"
                        : "🚛"}
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center justify-between">
                      <h3 className="truncate text-sm font-semibold text-gray-900">
                        {participant.username}
                      </h3>
                      <span className="text-xs text-gray-500">
                        {conversation.last_message
                          ? formatRelativeTime(
                              conversation.last_message.timestamp
                            )
                          : formatRelativeTime(conversation.start_time)}
                      </span>
                    </div>

                    <p className="mb-1 text-xs text-gray-600">
                      {participant.email}
                    </p>

                    <div className="flex items-center justify-between">
                      <p className="flex-1 truncate text-sm text-gray-600">
                        {conversation.last_message?.text || "No messages yet"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex flex-1 flex-col">
        {!selectedConversation || !otherParticipant ? (
          <div className="flex flex-1 items-center justify-center">
            <div className="text-center">
              <Users className="mx-auto mb-4 h-16 w-16 text-gray-400" />
              <h2 className="mb-2 text-xl font-semibold text-gray-900">
                Select a conversation
              </h2>
              <p className="text-gray-600">
                Choose a conversation from the list to start messaging
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div className="border-b border-gray-200 bg-white px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => setIsMobile(true)}
                    className="rounded-full"
                  >
                    <ArrowLeft className="size-5" />
                  </button>
                  <div className="relative">
                    <Avatar>
                      <AvatarImage
                        src={
                          otherParticipant.company_logo ||
                          "/api/placeholder/40/40"
                        }
                        alt={otherParticipant.username}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                      <AvatarFallback className="bg-primary-50 text-sm">
                        {getInitials(otherParticipant.username)}{" "}
                      </AvatarFallback>
                    </Avatar>
                  </div>

                  <div>
                    <div className="flex items-center space-x-2">
                      <h2 className="text-lg font-semibold text-gray-900">
                        {otherParticipant.username}
                      </h2>
                      <span className="text-xs text-gray-500">
                        {otherParticipant.role === "beneficial_cargo_owner"
                          ? "BCO"
                          : "LSP"}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      {otherParticipant.email}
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
                    <MoreVertical className="h-5 w-5 text-gray-500" />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-1 overflow-hidden">
              {/* Messages Area */}
              <div className="flex flex-1 flex-col">
                {/* Messages */}
                <div className="relative flex-1 space-y-4 overflow-y-auto p-6">
                  {localMessages.length === 0 ? (
                    <div className="flex flex-1 items-center justify-center">
                      <p className="text-sm text-gray-500">
                        No messages yet. Start the conversation.
                      </p>
                    </div>
                  ) : (
                    localMessages.map(message => {
                      const isOwn = isOwnMessage(message, currentUserId);
                      const hasFile = message.file_url && message.file_type;

                      return (
                        <div
                          key={message.message_id}
                          className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`max-w-xs lg:max-w-md ${isOwn ? "order-2" : "order-1"}`}
                          >
                            {!isOwn && (
                              <p className="mb-1 ml-1 text-xs text-gray-500">
                                {otherParticipant?.username}
                              </p>
                            )}

                            {hasFile ? (
                              <div className="space-y-2">
                                <FileMessage message={message} isOwn={isOwn} />
                                {message.text &&
                                  message.text !== "Sent a document" && (
                                    <div
                                      className={`rounded-lg px-4 py-2 ${
                                        isOwn
                                          ? "bg-gradient-to-br from-purple-600 to-purple-700 text-white"
                                          : "bg-gray-100 text-gray-900"
                                      }`}
                                    >
                                      <p className="text-sm">{message.text}</p>
                                    </div>
                                  )}
                              </div>
                            ) : (
                              <div
                                className={`rounded-lg px-4 py-2 ${
                                  isOwn
                                    ? "bg-gradient-to-br from-purple-600 to-purple-700 text-white"
                                    : "bg-gray-100 text-gray-900"
                                }`}
                              >
                                <p className="text-sm">{message.text}</p>
                              </div>
                            )}

                            <div
                              className={`mt-1 flex items-center space-x-1 ${
                                isOwn ? "justify-end" : "justify-start"
                              }`}
                            >
                              <span className="text-xs text-gray-500">
                                {formatMessageTime(message.timestamp)}
                              </span>
                              {isOwn &&
                                message.message_id.startsWith("temp_") && (
                                  <span className="flex items-center space-x-1">
                                    <Loader2 className="h-3 w-3 animate-spin text-gray-400" />
                                    <span className="text-xs text-gray-400">
                                      Sending...
                                    </span>
                                  </span>
                                )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Syncing Indicator - Bottom Center */}
                {isSyncing && (
                  <div className="flex justify-center py-1">
                    <div className="animate-pulse rounded-full text-xs text-gray-400">
                      Syncing messages...
                    </div>
                  </div>
                )}

                {/* Message Input */}
                <div className="border-t border-gray-200 bg-white p-4">
                  {/* File Preview */}
                  {selectedFile && (
                    <div className="mb-3 flex items-center justify-between rounded-lg border border-gray-300 bg-gray-50 p-3">
                      <div className="flex items-center space-x-3">
                        <div className="rounded bg-blue-100 p-2">
                          <FileText className="h-5 w-5 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900">
                            {selectedFile.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {(selectedFile.size / 1024).toFixed(2)} KB
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={handleCancelFile}
                        className="rounded p-1 hover:bg-gray-200"
                        disabled={isUploadingFile}
                      >
                        <X className="h-4 w-4 text-gray-500" />
                      </button>
                    </div>
                  )}

                  <div className="flex items-end space-x-4">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/pdf"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploadingFile || !isConnected}
                      className="rounded-lg p-2 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isUploadingFile ? (
                        <Loader2 className="h-5 w-5 animate-spin text-gray-500" />
                      ) : (
                        <Paperclip className="h-5 w-5 text-gray-500" />
                      )}
                    </button>

                    <div className="flex-1">
                      <textarea
                        value={messageInput}
                        onChange={e => setMessageInput(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="Type your message..."
                        className="hide-scrollbar w-full resize-none rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                        rows={1}
                        disabled={!isConnected || isUploadingFile}
                      />
                    </div>

                    <button
                      onClick={handleSendMessage}
                      disabled={
                        (!messageInput.trim() && !selectedFile) ||
                        !isConnected ||
                        isUploadingFile
                      }
                      className="rounded-lg bg-primary p-2 text-white transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-gray-300"
                    >
                      <Send className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Shipment Details Sidebar */}
              {showShipmentDetails && (
                <div className="w-80 overflow-y-auto border-l border-gray-200 bg-white p-6">
                  <div className="mb-6 flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900">
                      Shipment Details
                    </h3>
                    <button
                      onClick={() => setShowShipmentDetails(false)}
                      className="rounded p-1 hover:bg-gray-100"
                    >
                      <X className="h-4 w-4 text-gray-500" />
                    </button>
                  </div>

                  <div className="space-y-6">
                    <div className="text-center text-gray-500">
                      <Package className="mx-auto mb-2 h-12 w-12 text-gray-400" />
                      <p className="text-sm">
                        Shipment details will be available soon
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default LogisticsMessaging;
