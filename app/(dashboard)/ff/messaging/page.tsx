/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import {
  AlertCircle,
  Bell,
  Calendar,
  Check,
  CheckCheck,
  Clock,
  Download,
  Eye,
  FileText,
  MapPin,
  MoreVertical,
  Package,
  Paperclip,
  Phone,
  Plane,
  Plus,
  Search,
  Send,
  Ship,
  Truck,
  Users,
  Video,
  X,
  Loader2,
} from "lucide-react";
import {
  useConversations,
  useConversation,
  useInvalidateChat,
} from "@/lib/api/hooks/useChat";
import { useChatWebSocket } from "@/lib/websocket/chatWebSocket";
import type {
  ChatMessage,
  ChatParticipant,
  Conversation,
} from "@/lib/api/types/chat";
import type { WSIncomingMessage } from "@/lib/api/types/chat";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";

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

// Mock data for conversations (REMOVED - using real API)
const mockConversations = [
  {
    id: 1,
    name: "Lisa Jerardo",
    company: "Global Trade Corp",
    avatar: "/api/placeholder/40/40",
    lastMessage: "The shipment has been cleared at customs. ETA tomorrow 2 PM.",
    timestamp: "2 min ago",
    unread: 2,
    shipmentId: "SH001",
    priority: "high",
    status: "in-transit",
    type: "customer",
    online: true,
    shipmentType: "sea",
  },
  {
    id: 2,
    name: "Mike Chen",
    company: "FastTrack Logistics",
    avatar: "/api/placeholder/40/40",
    lastMessage:
      "Documents are ready for pickup. Please confirm collection time.",
    timestamp: "15 min ago",
    unread: 0,
    shipmentId: "SH002",
    priority: "medium",
    status: "documentation",
    type: "freight-forwarder",
    online: true,
    shipmentType: "air",
  },
  {
    id: 3,
    name: "Sarah Wilson",
    company: "Port Authority",
    avatar: "/api/placeholder/40/40",
    lastMessage:
      "Container MSCU1234567 has been discharged. Ready for collection.",
    timestamp: "1 hour ago",
    unread: 1,
    shipmentId: "SH003",
    priority: "low",
    status: "arrived",
    type: "port-agent",
    online: false,
    shipmentType: "sea",
  },
  {
    id: 4,
    name: "David Rodriguez",
    company: "Customs Clearing",
    avatar: "/api/placeholder/40/40",
    lastMessage: "Additional documentation required for clearance process.",
    timestamp: "2 hours ago",
    unread: 0,
    shipmentId: "SH004",
    priority: "high",
    status: "customs-hold",
    type: "customs-agent",
    online: false,
    shipmentType: "land",
  },
  {
    id: 5,
    name: "Emma Thompson",
    company: "Express Delivery Co",
    avatar: "/api/placeholder/40/40",
    lastMessage:
      "Delivery scheduled for tomorrow morning. Driver will call 30 min before arrival.",
    timestamp: "3 hours ago",
    unread: 0,
    shipmentId: "SH005",
    priority: "medium",
    status: "out-for-delivery",
    type: "delivery-agent",
    online: true,
    shipmentType: "land",
  },
];

// Mock messages for selected conversation
const messages = [
  {
    id: 1,
    senderId: 1,
    senderName: "Lisa Jerardo",
    content:
      "Hi! I wanted to check on the status of shipment SH001. The containers left Shanghai port yesterday.",
    timestamp: "10:30 AM",
    type: "text",
    isOwn: false,
  },
  {
    id: 2,
    senderId: "me",
    senderName: "You",
    content:
      "Hello Lisa! Let me check the latest tracking information for you.",
    timestamp: "10:32 AM",
    type: "text",
    isOwn: true,
    status: "read",
  },
  {
    id: 3,
    senderId: "me",
    senderName: "You",
    content:
      "Good news! Your shipment has cleared customs in Singapore and is now en route to the final destination. ETA is tomorrow at 2 PM.",
    timestamp: "10:35 AM",
    type: "text",
    isOwn: true,
    status: "read",
  },
  {
    id: 4,
    senderId: 1,
    senderName: "Lisa Jerardo",
    content:
      "That's great! Could you send me the bill of lading and customs clearance documents?",
    timestamp: "10:37 AM",
    type: "text",
    isOwn: false,
  },
  {
    id: 5,
    senderId: "me",
    senderName: "You",
    content: "Absolutely! I'm attaching the documents now.",
    timestamp: "10:38 AM",
    type: "text",
    isOwn: true,
    status: "delivered",
  },
  {
    id: 6,
    senderId: "me",
    senderName: "You",
    content: "",
    timestamp: "10:39 AM",
    type: "file",
    isOwn: true,
    status: "read",
    attachment: {
      name: "Bill_of_Lading_SH001.pdf",
      size: "245 KB",
      type: "pdf",
    },
  },
  {
    id: 7,
    senderId: "me",
    senderName: "You",
    content: "",
    timestamp: "10:39 AM",
    type: "file",
    isOwn: true,
    status: "read",
    attachment: {
      name: "Customs_Clearance_SH001.pdf",
      size: "128 KB",
      type: "pdf",
    },
  },
  {
    id: 8,
    senderId: 1,
    senderName: "Lisa Jerardo",
    content:
      "Perfect! Thank you so much. The shipment has been cleared at customs. ETA tomorrow 2 PM.",
    timestamp: "2 min ago",
    type: "text",
    isOwn: false,
  },
];

const LogisticsMessaging = () => {
  const { data: session } = useSession();
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [messageInput, setMessageInput] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [showShipmentDetails, setShowShipmentDetails] = useState(false);
  const [localMessages, setLocalMessages] = useState<ChatMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch conversations
  const { data: conversations = [], isLoading: loadingConversations } =
    useConversations();

  // Fetch selected conversation details
  const { data: conversationData, isLoading: loadingConversation } =
    useConversation(selectedChatId);

  // Chat invalidation helpers
  const { invalidateConversations, invalidateConversation } =
    useInvalidateChat();

  const currentUserId = session?.user?.id || "";
  const accessToken = session?.user?.accessToken || "";

  // Handle incoming WebSocket messages
  const handleWebSocketMessage = useCallback((wsMessage: WSIncomingMessage) => {
    console.log("📨 WebSocket message received:", wsMessage);

    const newMessage: ChatMessage = {
      message_id: wsMessage.message_id,
      text: wsMessage.text,
      timestamp: wsMessage.timestamp,
      sender: wsMessage.sender,
    };

    setLocalMessages(prev => {
      // Check if this is a confirmation of our optimistic message
      const tempMessageIndex = prev.findIndex(
        msg =>
          msg.message_id.startsWith("temp_") &&
          msg.text === newMessage.text &&
          msg.sender === newMessage.sender
      );

      if (tempMessageIndex !== -1) {
        // Replace the temporary message with the real one
        const updated = [...prev];
        updated[tempMessageIndex] = newMessage;
        return updated;
      }

      // Otherwise, it's a new message from the other person
      return [...prev, newMessage];
    });
  }, []);

  // WebSocket connection
  const { sendChatMessage, isConnected, connectionStatus } = useChatWebSocket({
    chatId: selectedChatId || "",
    token: accessToken,
    onMessage: handleWebSocketMessage,
    shouldConnect: !!selectedChatId && !!accessToken,
  });

  // Load messages when conversation data changes
  useEffect(() => {
    if (conversationData?.messages) {
      setLocalMessages(conversationData.messages);
    }
  }, [conversationData]);

  // Auto-select first conversation
  useEffect(() => {
    if (conversations.length > 0 && !selectedChatId) {
      setSelectedChatId(conversations[0].chat_id);
    }
  }, [conversations, selectedChatId]);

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

  const getShipmentIcon = (type: string) => {
    switch (type) {
      case "sea":
        return <Ship className="h-4 w-4" />;
      case "air":
        return <Plane className="h-4 w-4" />;
      case "land":
        return <Truck className="h-4 w-4" />;
      default:
        return <Package className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "in-transit":
        return "bg-blue-100 text-blue-800";
      case "arrived":
        return "bg-green-100 text-green-800";
      case "customs-hold":
        return "bg-red-100 text-red-800";
      case "out-for-delivery":
        return "bg-purple-100 text-purple-800";
      case "documentation":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "border-l-red-500";
      case "medium":
        return "border-l-yellow-500";
      case "low":
        return "border-l-green-500";
      default:
        return "border-l-gray-300";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "customer":
        return "👤";
      case "freight-forwarder":
        return "🚛";
      case "port-agent":
        return "⚓";
      case "customs-agent":
        return "📋";
      case "delivery-agent":
        return "📦";
      default:
        return "👤";
    }
  };

  const handleSendMessage = () => {
    if (messageInput.trim() && isConnected) {
      // Optimistically add message to UI
      const optimisticMessage: ChatMessage = {
        message_id: `temp_${Date.now()}`,
        text: messageInput.trim(),
        timestamp: new Date().toISOString(),
        sender: currentUserId,
      };

      setLocalMessages(prev => [...prev, optimisticMessage]);

      // Send via WebSocket
      sendChatMessage(messageInput.trim());
      setMessageInput("");

      // Scroll to bottom
      setTimeout(scrollToBottom, 100);
    } else if (!isConnected) {
      toast.error("Not connected to chat server");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const MessageStatus = ({ status }: any) => {
    switch (status) {
      case "sent":
        return <Check className="h-4 w-4 text-gray-400" />;
      case "delivered":
        return <CheckCheck className="h-4 w-4 text-gray-400" />;
      case "read":
        return <CheckCheck className="h-4 w-4 text-primary" />;
      default:
        return null;
    }
  };

  const FileMessage = ({
    attachment,
    isOwn,
  }: {
    attachment: any;
    isOwn: boolean;
  }) => (
    <div
      className={`flex items-center space-x-3 rounded-lg border p-3 ${isOwn ? "border-primary/20 bg-primary/10" : "border-gray-200 bg-gray-50"}`}
    >
      <div className="flex-shrink-0">
        <FileText className="h-8 w-8 text-white" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-white">
          {attachment.name}
        </p>
        <p className="text-sm text-white">{attachment.size}</p>
      </div>
      <div className="flex space-x-2">
        <button className="rounded p-1 hover:bg-gray-200">
          <Eye className="h-4 w-4 text-white" />
        </button>
        <button className="rounded p-1 hover:bg-gray-200">
          <Download className="h-4 w-4 text-white" />
        </button>
      </div>
    </div>
  );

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
      <div className="flex w-80 flex-col border-r border-gray-200 bg-white">
        {/* Sidebar Header */}
        <div className="border-b border-gray-200 p-4">
          <div className="mb-4 flex items-center justify-between">
            <h1 className="text-xl font-semibold text-gray-900">Messages</h1>
            <div className="flex items-center space-x-2">
              {/* Connection Status */}
              <div className="flex items-center space-x-1">
                <div
                  className={`h-2 w-2 rounded-full ${
                    isConnected ? "bg-green-500" : "bg-red-500"
                  }`}
                ></div>
                <span className="text-xs text-gray-500">
                  {connectionStatus}
                </span>
              </div>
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
                onClick={() => setSelectedChatId(conversation.chat_id)}
                className={`cursor-pointer border-b border-gray-100 p-4 hover:bg-gray-50 ${
                  isSelected ? "bg-blue-50" : ""
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div className="relative">
                    <img
                      src={participant.company_logo || "/api/placeholder/40/40"}
                      alt={participant.username}
                      className="h-12 w-12 rounded-full object-cover"
                    />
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
                  <div className="relative">
                    <img
                      src={
                        otherParticipant.company_logo ||
                        "/api/placeholder/40/40"
                      }
                      alt={otherParticipant.username}
                      className="h-10 w-10 rounded-full object-cover"
                    />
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
                <div className="flex-1 space-y-4 overflow-y-auto p-6">
                  {loadingConversation ? (
                    <div className="flex flex-1 items-center justify-center">
                      <div className="text-center">
                        <Loader2 className="mx-auto mb-2 h-8 w-8 animate-spin text-primary" />
                        <p className="text-sm text-gray-600">
                          Loading messages...
                        </p>
                      </div>
                    </div>
                  ) : localMessages.length === 0 ? (
                    <div className="flex flex-1 items-center justify-center">
                      <div className="text-center">
                        <FileText className="mx-auto mb-2 h-12 w-12 text-gray-400" />
                        <p className="text-gray-600">
                          No messages yet. Start the conversation!
                        </p>
                      </div>
                    </div>
                  ) : (
                    localMessages.map(message => {
                      const isOwn = isOwnMessage(message, currentUserId);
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
                            </div>
                          </div>
                        </div>
                      );
                    })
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
                        placeholder="Type your message..."
                        className="w-full resize-none rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                        rows={1}
                        disabled={!isConnected}
                      />
                    </div>

                    <button
                      onClick={handleSendMessage}
                      disabled={!messageInput.trim() || !isConnected}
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
