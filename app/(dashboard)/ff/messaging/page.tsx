/* eslint-disable @next/next/no-img-element */
"use client";
import ChatScreen from "@/components/chat/chatScreen";
import { useSession } from "next-auth/react";
import React, { useEffect, useState } from "react";

export default function FFMessaging() {
  const session = useSession();
  const token = session.data?.user?.accessToken;
  const currentUserId = session.data?.user?.id;
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !token || !currentUserId) {
    return null;
  }
  return (
    <div>
      <ChatScreen token={token} currentUserId={currentUserId} />
    </div>
  );
}

// "use client";

// import React, { useEffect, useRef, useState } from "react";
// import {
//   AlertCircle,
//   Bell,
//   Calendar,
//   Check,
//   CheckCheck,
//   Clock,
//   Download,
//   Eye,
//   FileText,
//   MapPin,
//   MoreVertical,
//   Package,
//   Paperclip,
//   Phone,
//   Plane,
//   Plus,
//   Search,
//   Send,
//   Ship,
//   Truck,
//   Users,
//   Video,
//   X,
//   // MessageSquare,
// } from "lucide-react";
// import { useChatStore } from "@/stores/chatStore";
// // import { ComingSoonOverlay } from "@/components/coming-soon-overlay";

// // Mock data for conversations
// // const conversations = [
// //   {
// //     id: 1,
// //     name: "Lisa Jerardo",
// //     company: "Global Trade Corp",
// //     avatar: "/api/placeholder/40/40",
// //     lastMessage: "The shipment has been cleared at customs. ETA tomorrow 2 PM.",
// //     timestamp: "2 min ago",
// //     unread: 2,
// //     shipmentId: "SH001",
// //     priority: "high",
// //     status: "in-transit",
// //     type: "customer",
// //     online: true,
// //     shipmentType: "sea",
// //   },
// //   {
// //     id: 2,
// //     name: "Mike Chen",
// //     company: "FastTrack Logistics",
// //     avatar: "/api/placeholder/40/40",
// //     lastMessage:
// //       "Documents are ready for pickup. Please confirm collection time.",
// //     timestamp: "15 min ago",
// //     unread: 0,
// //     shipmentId: "SH002",
// //     priority: "medium",
// //     status: "documentation",
// //     type: "freight-forwarder",
// //     online: true,
// //     shipmentType: "air",
// //   },
// //   {
// //     id: 3,
// //     name: "Sarah Wilson",
// //     company: "Port Authority",
// //     avatar: "/api/placeholder/40/40",
// //     lastMessage:
// //       "Container MSCU1234567 has been discharged. Ready for collection.",
// //     timestamp: "1 hour ago",
// //     unread: 1,
// //     shipmentId: "SH003",
// //     priority: "low",
// //     status: "arrived",
// //     type: "port-agent",
// //     online: false,
// //     shipmentType: "sea",
// //   },
// //   {
// //     id: 4,
// //     name: "David Rodriguez",
// //     company: "Customs Clearing",
// //     avatar: "/api/placeholder/40/40",
// //     lastMessage: "Additional documentation required for clearance process.",
// //     timestamp: "2 hours ago",
// //     unread: 0,
// //     shipmentId: "SH004",
// //     priority: "high",
// //     status: "customs-hold",
// //     type: "customs-agent",
// //     online: false,
// //     shipmentType: "land",
// //   },
// //   {
// //     id: 5,
// //     name: "Emma Thompson",
// //     company: "Express Delivery Co",
// //     avatar: "/api/placeholder/40/40",
// //     lastMessage:
// //       "Delivery scheduled for tomorrow morning. Driver will call 30 min before arrival.",
// //     timestamp: "3 hours ago",
// //     unread: 0,
// //     shipmentId: "SH005",
// //     priority: "medium",
// //     status: "out-for-delivery",
// //     type: "delivery-agent",
// //     online: true,
// //     shipmentType: "land",
// //   },
// // ];

// // Mock messages for selected conversation
// const messages = [
//   {
//     id: 1,
//     senderId: 1,
//     senderName: "Lisa Jerardo",
//     content:
//       "Hi! I wanted to check on the status of shipment SH001. The containers left Shanghai port yesterday.",
//     timestamp: "10:30 AM",
//     type: "text",
//     isOwn: false,
//   },
//   {
//     id: 2,
//     senderId: "me",
//     senderName: "You",
//     content:
//       "Hello Lisa! Let me check the latest tracking information for you.",
//     timestamp: "10:32 AM",
//     type: "text",
//     isOwn: true,
//     status: "read",
//   },
//   {
//     id: 3,
//     senderId: "me",
//     senderName: "You",
//     content:
//       "Good news! Your shipment has cleared customs in Singapore and is now en route to the final destination. ETA is tomorrow at 2 PM.",
//     timestamp: "10:35 AM",
//     type: "text",
//     isOwn: true,
//     status: "read",
//   },
//   {
//     id: 4,
//     senderId: 1,
//     senderName: "Lisa Jerardo",
//     content:
//       "That's great! Could you send me the bill of lading and customs clearance documents?",
//     timestamp: "10:37 AM",
//     type: "text",
//     isOwn: false,
//   },
//   {
//     id: 5,
//     senderId: "me",
//     senderName: "You",
//     content: "Absolutely! I'm attaching the documents now.",
//     timestamp: "10:38 AM",
//     type: "text",
//     isOwn: true,
//     status: "delivered",
//   },
//   {
//     id: 6,
//     senderId: "me",
//     senderName: "You",
//     content: "",
//     timestamp: "10:39 AM",
//     type: "file",
//     isOwn: true,
//     status: "read",
//     attachment: {
//       name: "Bill_of_Lading_SH001.pdf",
//       size: "245 KB",
//       type: "pdf",
//     },
//   },
//   {
//     id: 7,
//     senderId: "me",
//     senderName: "You",
//     content: "",
//     timestamp: "10:39 AM",
//     type: "file",
//     isOwn: true,
//     status: "read",
//     attachment: {
//       name: "Customs_Clearance_SH001.pdf",
//       size: "128 KB",
//       type: "pdf",
//     },
//   },
//   {
//     id: 8,
//     senderId: 1,
//     senderName: "Lisa Jerardo",
//     content:
//       "Perfect! Thank you so much. The shipment has been cleared at customs. ETA tomorrow 2 PM.",
//     timestamp: "2 min ago",
//     type: "text",
//     isOwn: false,
//   },
// ];

// const LogisticsMessaging = () => {
//   // const [selectedConversation, setSelectedConversation] = useState(
//   //   conversations[0]
//   // );
//   const conversations = useChatStore(state =>
//     Object.values(state.conversations)
//   );

//   const [selectedChatId, setSelectedChatId] = useState<string | null>(null);

//   const selectedConversation = selectedChatId
//     ? useChatStore.getState().conversations[selectedChatId]
//     : null;
//   const [searchQuery, setSearchQuery] = useState("");
//   const [messageInput, setMessageInput] = useState("");
//   const [filteredConversations, setFilteredConversations] =
//     useState(conversations);
//   const [filterType, setFilterType] = useState("all");
//   const [showShipmentDetails, setShowShipmentDetails] = useState(false);
//   const messagesEndRef = useRef<any>(null);

//   const scrollToBottom = () => {
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   };

//   useEffect(() => {
//     scrollToBottom();
//   }, [selectedConversation]);

//   useEffect(() => {
//     let filtered = conversations;

//     if (searchQuery) {
//       filtered = filtered.filter(
//         conv =>
//           conv.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
//           conv.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
//           conv.shipmentId.toLowerCase().includes(searchQuery.toLowerCase())
//       );
//     }

//     if (filterType !== "all") {
//       filtered = filtered.filter(conv => conv.type === filterType);
//     }

//     setFilteredConversations(filtered);
//   }, [searchQuery, filterType]);

//   const getShipmentIcon = (type: string) => {
//     switch (type) {
//       case "sea":
//         return <Ship className="h-4 w-4" />;
//       case "air":
//         return <Plane className="h-4 w-4" />;
//       case "land":
//         return <Truck className="h-4 w-4" />;
//       default:
//         return <Package className="h-4 w-4" />;
//     }
//   };

//   const getStatusColor = (status: string) => {
//     switch (status) {
//       case "in-transit":
//         return "bg-blue-100 text-blue-800";
//       case "arrived":
//         return "bg-green-100 text-green-800";
//       case "customs-hold":
//         return "bg-red-100 text-red-800";
//       case "out-for-delivery":
//         return "bg-purple-100 text-purple-800";
//       case "documentation":
//         return "bg-yellow-100 text-yellow-800";
//       default:
//         return "bg-gray-100 text-gray-800";
//     }
//   };

//   const getPriorityColor = (priority: string) => {
//     switch (priority) {
//       case "high":
//         return "border-l-red-500";
//       case "medium":
//         return "border-l-yellow-500";
//       case "low":
//         return "border-l-green-500";
//       default:
//         return "border-l-gray-300";
//     }
//   };

//   const getTypeIcon = (type: string) => {
//     switch (type) {
//       case "customer":
//         return "👤";
//       case "freight-forwarder":
//         return "🚛";
//       case "port-agent":
//         return "⚓";
//       case "customs-agent":
//         return "📋";
//       case "delivery-agent":
//         return "📦";
//       default:
//         return "👤";
//     }
//   };

//   const handleSendMessage = () => {
//     if (messageInput.trim()) {
//       // Here you would typically send the message to your backend
//       console.log("Sending message:", messageInput);
//       setMessageInput("");
//     }
//   };

//   const handleKeyPress = (e: any) => {
//     if (e.key === "Enter" && !e.shiftKey) {
//       e.preventDefault();
//       handleSendMessage();
//     }
//   };

//   const MessageStatus = ({ status }: any) => {
//     switch (status) {
//       case "sent":
//         return <Check className="h-4 w-4 text-gray-400" />;
//       case "delivered":
//         return <CheckCheck className="h-4 w-4 text-gray-400" />;
//       case "read":
//         return <CheckCheck className="h-4 w-4 text-primary" />;
//       default:
//         return null;
//     }
//   };

//   const FileMessage = ({
//     attachment,
//     isOwn,
//   }: {
//     attachment: any;
//     isOwn: boolean;
//   }) => (
//     <div
//       className={`flex items-center space-x-3 rounded-lg border p-3 ${isOwn ? "border-primary/20 bg-primary/10" : "border-gray-200 bg-gray-50"}`}
//     >
//       <div className="flex-shrink-0">
//         <FileText className="h-8 w-8 text-white" />
//       </div>
//       <div className="min-w-0 flex-1">
//         <p className="truncate text-sm font-medium text-white">
//           {attachment.name}
//         </p>
//         <p className="text-sm text-white">{attachment.size}</p>
//       </div>
//       <div className="flex space-x-2">
//         <button className="rounded p-1 hover:bg-gray-200">
//           <Eye className="h-4 w-4 text-white" />
//         </button>
//         <button className="rounded p-1 hover:bg-gray-200">
//           <Download className="h-4 w-4 text-white" />
//         </button>
//       </div>
//     </div>
//   );

//   return (
//     <div className="relative flex h-[90vh] bg-gray-50">
//       {/* Sidebar */}
//       <div className="flex w-80 flex-col border-r border-gray-200 bg-white">
//         {/* Sidebar Header */}
//         <div className="border-b border-gray-200 p-4">
//           <div className="mb-4 flex items-center justify-between">
//             <h1 className="text-xl font-semibold text-gray-900">Messages</h1>
//             <div className="flex space-x-2">
//               <button className="rounded-lg p-2 hover:bg-gray-100">
//                 <Bell className="h-5 w-5 text-gray-500" />
//               </button>
//               <button className="rounded-lg p-2 hover:bg-gray-100">
//                 <Plus className="h-5 w-5 text-gray-500" />
//               </button>
//             </div>
//           </div>

//           {/* Search */}
//           <div className="relative">
//             <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
//             <input
//               type="text"
//               placeholder="Search conversations..."
//               value={searchQuery}
//               onChange={e => setSearchQuery(e.target.value)}
//               className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 focus:border-transparent focus:ring-2 focus:ring-blue-500"
//             />
//           </div>

//           {/* Filter Tabs */}
//           <div className="mt-3 flex space-x-1 rounded-lg bg-gray-100 p-1">
//             {[
//               { key: "all", label: "All", icon: Users },
//               { key: "customer", label: "Customers", icon: Users },
//               { key: "freight-forwarder", label: "FF", icon: Truck },
//             ].map(({ key, label, icon: Icon }) => (
//               <button
//                 key={key}
//                 onClick={() => setFilterType(key)}
//                 className={`flex flex-1 items-center justify-center space-x-1 rounded px-2 py-1.5 text-xs font-medium transition-colors ${
//                   filterType === key
//                     ? "bg-white text-gray-900 shadow-sm"
//                     : "text-gray-600 hover:text-gray-900"
//                 }`}
//               >
//                 <Icon className="h-3 w-3" />
//                 <span>{label}</span>
//               </button>
//             ))}
//           </div>
//         </div>

//         {/* Conversations List */}
//         <div className="flex-1 overflow-y-auto">
//           {filteredConversations.map(conversation => (
//             <div
//               key={conversation.id}
//               onClick={() => setSelectedChatId(conversation.chat_id)}
//               className={`cursor-pointer border-b border-l-4 border-gray-100 p-4 hover:bg-gray-50 ${getPriorityColor(conversation.priority)} ${
//                 selectedChatId === conversation.chat_id ? "bg-blue-50" : ""
//               }`}
//             >
//               <div className="flex items-start space-x-3">
//                 <div className="relative">
//                   <img
//                     src={conversation.avatar}
//                     alt={conversation.name}
//                     className="h-12 w-12 rounded-full object-cover"
//                   />
//                   {conversation.online && (
//                     <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500"></div>
//                   )}
//                   <div className="absolute -bottom-1 -right-1 text-xs">
//                     {getTypeIcon(conversation.type)}
//                   </div>
//                 </div>

//                 <div className="min-w-0 flex-1">
//                   <div className="mb-1 flex items-center justify-between">
//                     <div className="flex items-center space-x-2">
//                       <h3 className="truncate text-sm font-semibold text-gray-900">
//                         {conversation.name}
//                       </h3>
//                       {getShipmentIcon(conversation.shipmentType)}
//                     </div>
//                     <div className="flex items-center space-x-1">
//                       <span className="text-xs text-gray-500">
//                         {conversation.timestamp}
//                       </span>
//                       {conversation.unread > 0 && (
//                         <span className="min-w-5 rounded-full bg-primary px-2 py-0.5 text-center text-xs text-white">
//                           {conversation.unread}
//                         </span>
//                       )}
//                     </div>
//                   </div>

//                   <p className="mb-1 text-xs text-gray-600">
//                     {conversation.company}
//                   </p>

//                   <div className="flex items-center justify-between">
//                     <p className="flex-1 truncate text-sm text-gray-600">
//                       {conversation.lastMessage}
//                     </p>
//                   </div>

//                   <div className="mt-2 flex items-center justify-between">
//                     <span className="text-xs font-medium text-gray-500">
//                       #{conversation.shipmentId}
//                     </span>
//                     <span
//                       className={`rounded-full px-2 py-1 text-xs font-medium ${getStatusColor(conversation.status)}`}
//                     >
//                       {conversation.status.replace("-", " ")}
//                     </span>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>
//       </div>

//       {/* Main Chat Area */}
//       <div className="flex flex-1 flex-col">
//         {/* Chat Header */}
//         <div className="border-b border-gray-200 bg-white px-6 py-4">
//           <div className="flex items-center justify-between">
//             <div className="flex items-center space-x-4">
//               <div className="relative">
//                 <img
//                   src={selectedConversation.avatar}
//                   alt={selectedConversation.name}
//                   className="h-10 w-10 rounded-full object-cover"
//                 />
//                 {selectedConversation.online && (
//                   <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500"></div>
//                 )}
//               </div>

//               <div>
//                 <div className="flex items-center space-x-2">
//                   <h2 className="text-lg font-semibold text-gray-900">
//                     {selectedConversation.name}
//                   </h2>
//                   {getShipmentIcon(selectedConversation.shipmentType)}
//                   <span
//                     className={`rounded-full px-2 py-1 text-xs font-medium ${getStatusColor(selectedConversation.status)}`}
//                   >
//                     {selectedConversation.status.replace("-", " ")}
//                   </span>
//                 </div>
//                 <p className="text-sm text-gray-600">
//                   {selectedConversation.company} • #
//                   {selectedConversation.shipmentId}
//                 </p>
//               </div>
//             </div>

//             <div className="flex items-center space-x-2">
//               <button
//                 onClick={() => setShowShipmentDetails(!showShipmentDetails)}
//                 className="rounded-lg p-2 hover:bg-gray-100"
//               >
//                 <Package className="h-5 w-5 text-gray-500" />
//               </button>
//               <button className="rounded-lg p-2 hover:bg-gray-100">
//                 <Phone className="h-5 w-5 text-gray-500" />
//               </button>
//               <button className="rounded-lg p-2 hover:bg-gray-100">
//                 <Video className="h-5 w-5 text-gray-500" />
//               </button>
//               <button className="rounded-lg p-2 hover:bg-gray-100">
//                 <MoreVertical className="h-5 w-5 text-gray-500" />
//               </button>
//             </div>
//           </div>
//         </div>

//         <div className="flex flex-1 overflow-hidden">
//           {/* Messages Area */}
//           <div className="flex flex-1 flex-col">
//             {/* Messages */}
//             <div className="flex-1 space-y-4 overflow-y-auto p-6">
//               {messages.map(message => (
//                 <div
//                   key={message.id}
//                   className={`flex ${message.isOwn ? "justify-end" : "justify-start"}`}
//                 >
//                   <div
//                     className={`max-w-xs lg:max-w-md ${message.isOwn ? "order-2" : "order-1"}`}
//                   >
//                     {!message.isOwn && (
//                       <p className="mb-1 ml-1 text-xs text-gray-500">
//                         {message.senderName}
//                       </p>
//                     )}

//                     <div
//                       className={`rounded-lg px-4 py-2 ${
//                         message.isOwn
//                           ? "bg-primary text-white"
//                           : "bg-gray-100 text-gray-900"
//                       }`}
//                     >
//                       {message.type === "file" ? (
//                         <FileMessage
//                           attachment={message.attachment}
//                           isOwn={message.isOwn}
//                         />
//                       ) : (
//                         <p className="text-sm">{message.content}</p>
//                       )}
//                     </div>

//                     <div
//                       className={`mt-1 flex items-center space-x-1 ${
//                         message.isOwn ? "justify-end" : "justify-start"
//                       }`}
//                     >
//                       <span className="text-xs text-gray-500">
//                         {message.timestamp}
//                       </span>
//                       {message.isOwn && (
//                         <MessageStatus status={message.status} />
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               ))}
//               <div ref={messagesEndRef} />
//             </div>

//             {/* Message Input */}
//             <div className="border-t border-gray-200 bg-white p-4">
//               <div className="flex items-end space-x-4">
//                 <button className="rounded-lg p-2 hover:bg-gray-100">
//                   <Paperclip className="h-5 w-5 text-gray-500" />
//                 </button>

//                 <div className="flex-1">
//                   <textarea
//                     value={messageInput}
//                     onChange={e => setMessageInput(e.target.value)}
//                     onKeyPress={handleKeyPress}
//                     placeholder="Type your message..."
//                     className="w-full resize-none rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
//                     rows={1}
//                   />
//                 </div>

//                 <button
//                   onClick={handleSendMessage}
//                   disabled={!messageInput.trim()}
//                   className="rounded-lg bg-primary p-2 text-white transition-colors hover:bg-blue-600 disabled:bg-gray-300"
//                 >
//                   <Send className="h-5 w-5" />
//                 </button>
//               </div>
//             </div>
//           </div>

//           {/* Shipment Details Sidebar */}
//           {showShipmentDetails && (
//             <div className="w-80 overflow-y-auto border-l border-gray-200 bg-white p-6">
//               <div className="mb-6 flex items-center justify-between">
//                 <h3 className="text-lg font-semibold text-gray-900">
//                   Shipment Details
//                 </h3>
//                 <button
//                   onClick={() => setShowShipmentDetails(false)}
//                   className="rounded p-1 hover:bg-gray-100"
//                 >
//                   <X className="h-4 w-4 text-gray-500" />
//                 </button>
//               </div>

//               <div className="space-y-6">
//                 {/* Shipment Overview */}
//                 <div>
//                   <h4 className="mb-3 text-sm font-medium text-gray-900">
//                     Overview
//                   </h4>
//                   <div className="space-y-3">
//                     <div className="flex justify-between">
//                       <span className="text-sm text-gray-600">Shipment ID</span>
//                       <span className="text-sm font-medium">
//                         {selectedConversation.shipmentId}
//                       </span>
//                     </div>
//                     <div className="flex justify-between">
//                       <span className="text-sm text-gray-600">Status</span>
//                       <span
//                         className={`rounded-full px-2 py-1 text-xs font-medium ${getStatusColor(selectedConversation.status)}`}
//                       >
//                         {selectedConversation.status.replace("-", " ")}
//                       </span>
//                     </div>
//                     <div className="flex justify-between">
//                       <span className="text-sm text-gray-600">Priority</span>
//                       <span
//                         className={`rounded-full px-2 py-1 text-xs font-medium ${
//                           selectedConversation.priority === "high"
//                             ? "bg-red-100 text-red-800"
//                             : selectedConversation.priority === "medium"
//                               ? "bg-yellow-100 text-yellow-800"
//                               : "bg-green-100 text-green-800"
//                         }`}
//                       >
//                         {selectedConversation.priority}
//                       </span>
//                     </div>
//                   </div>
//                 </div>

//                 {/* Route Information */}
//                 <div>
//                   <h4 className="mb-3 text-sm font-medium text-gray-900">
//                     Route
//                   </h4>
//                   <div className="space-y-3">
//                     <div className="flex items-center space-x-2">
//                       <MapPin className="h-4 w-4 text-green-500" />
//                       <div>
//                         <p className="text-sm font-medium">Shanghai Port</p>
//                         <p className="text-xs text-gray-500">Origin</p>
//                       </div>
//                     </div>
//                     <div className="flex items-center space-x-2">
//                       <MapPin className="h-4 w-4 text-red-500" />
//                       <div>
//                         <p className="text-sm font-medium">Los Angeles Port</p>
//                         <p className="text-xs text-gray-500">Destination</p>
//                       </div>
//                     </div>
//                   </div>
//                 </div>

//                 {/* Timeline */}
//                 <div>
//                   <h4 className="mb-3 text-sm font-medium text-gray-900">
//                     Timeline
//                   </h4>
//                   <div className="space-y-3">
//                     <div className="flex items-center space-x-2">
//                       <Calendar className="h-4 w-4 text-primary" />
//                       <div>
//                         <p className="text-sm font-medium">
//                           Departed: Aug 10, 2024
//                         </p>
//                         <p className="text-xs text-gray-500">Shanghai Port</p>
//                       </div>
//                     </div>
//                     <div className="flex items-center space-x-2">
//                       <Clock className="h-4 w-4 text-orange-500" />
//                       <div>
//                         <p className="text-sm font-medium">ETA: Aug 25, 2024</p>
//                         <p className="text-xs text-gray-500">
//                           Los Angeles Port
//                         </p>
//                       </div>
//                     </div>
//                   </div>
//                 </div>

//                 {/* Quick Actions */}
//                 <div>
//                   <h4 className="mb-3 text-sm font-medium text-gray-900">
//                     Quick Actions
//                   </h4>
//                   <div className="space-y-2">
//                     <button className="flex w-full items-center space-x-2 rounded-lg p-2 text-left hover:bg-gray-50">
//                       <FileText className="h-4 w-4 text-gray-500" />
//                       <span className="text-sm">View Documents</span>
//                     </button>
//                     <button className="flex w-full items-center space-x-2 rounded-lg p-2 text-left hover:bg-gray-50">
//                       <MapPin className="h-4 w-4 text-gray-500" />
//                       <span className="text-sm">Track Shipment</span>
//                     </button>
//                     <button className="flex w-full items-center space-x-2 rounded-lg p-2 text-left hover:bg-gray-50">
//                       <AlertCircle className="h-4 w-4 text-gray-500" />
//                       <span className="text-sm">Report Issue</span>
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//       {/* Wallet-only Coming Soon overlay — covers only wallet page content */}
//       {/* Wallet-only Coming Soon overlay — covers only wallet page content */}
//       {/* <ComingSoonOverlay
//         title="Messaging"
//         description="We are polishing this experience — new messaging features will arrive soon."
//         icon={MessageSquare}
//         colorScheme="green"
//       /> */}
//     </div>
//   );
// };

// export default LogisticsMessaging;
