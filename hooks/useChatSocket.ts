import { useEffect, useRef, useCallback } from "react";
import { useChatStore } from "@/stores/chatStore";
// import { v4 as uuid } from "uuid";

interface Props {
  chatId: string | null;
  token: string;
  currentUserId: string;
  enabled?: boolean;
}

type PendingMessage = {
  chatId: string;
  tempId: string;
  text: string;
};

type SentMessage = {
  chatId: string;
  tempId: string;
  text: string;
};

export function useChatSocket({
  chatId,
  token,
  currentUserId,
  enabled = true,
}: Props) {
  const socketRef = useRef<WebSocket | null>(null);
  const pendingRef = useRef<PendingMessage[]>([]);
  const sentRef = useRef<SentMessage[]>([]);

  const addMessage = useChatStore(s => s.addMessage);
  const updateMessageStatus = useChatStore(s => s.updateMessageStatus);

  // ✅ CONNECT / DISCONNECT ONLY WHEN chatId CHANGES
  useEffect(() => {
    if (!enabled || !chatId) return;

    if (socketRef.current) {
      socketRef.current.close();
      socketRef.current = null;
    }

    const ws = new WebSocket(
      `${process.env.NEXT_PUBLIC_CHAT_WEBSOCKET_URL}/${chatId}/?token=${token}`
    );

    socketRef.current = ws;

    ws.onopen = () => {
      const pendingForChat = pendingRef.current.filter(
        p => p.chatId === chatId
      );
      pendingRef.current = pendingRef.current.filter(p => p.chatId !== chatId);

      pendingForChat.forEach(p => {
        try {
          ws.send(JSON.stringify({ message: p.text }));
          sentRef.current.push({
            chatId,
            tempId: p.tempId,
            text: p.text,
          });
        } catch {
          updateMessageStatus(chatId, p.tempId, "failed");
        }
      });
    };

    ws.onmessage = event => {
      const data = JSON.parse(event.data);

      if (data.sender === currentUserId) {
        const idx = sentRef.current.findIndex(
          s => s.chatId === chatId && s.text === data.text
        );
        if (idx !== -1) {
          const s = sentRef.current[idx];
          sentRef.current.splice(idx, 1);
          updateMessageStatus(chatId, s.tempId, "sent", data.message_id);
          return;
        }
      }

      addMessage({
        message_id: data.message_id,
        chat_id: chatId,
        sender: data.sender,
        text: data.text,
        timestamp: data.timestamp,
        status: "sent",
      });
    };

    ws.onerror = () => {
      const pendingForChat = pendingRef.current.filter(
        p => p.chatId === chatId
      );
      pendingRef.current = pendingRef.current.filter(p => p.chatId !== chatId);
      pendingForChat.forEach(p =>
        updateMessageStatus(chatId, p.tempId, "failed")
      );
    };

    ws.onclose = () => {
      socketRef.current = null;
    };

    return () => {
      ws.close();
      if (socketRef.current === ws) {
        socketRef.current = null;
      }
    };
  }, [chatId, token, enabled, addMessage, updateMessageStatus, currentUserId]);

  // ✅ STABLE sendMessage (NO re-creation loop)
  const sendMessage = useCallback(
    (text: string) => {
      if (!chatId) return;

      const tempId = crypto.randomUUID();
      const timestamp = new Date().toISOString();

      addMessage({
        message_id: tempId,
        chat_id: chatId,
        sender: currentUserId,
        text,
        timestamp,
        status: "sending",
      });

      const ws = socketRef.current;
      if (ws && ws.readyState === WebSocket.OPEN) {
        try {
          ws.send(JSON.stringify({ message: text }));
          sentRef.current.push({ chatId, tempId, text });
        } catch {
          updateMessageStatus(chatId, tempId, "failed");
        }
        return;
      }

      pendingRef.current = [...pendingRef.current, { chatId, tempId, text }];
    },
    [chatId, currentUserId, addMessage, updateMessageStatus]
  );

  return { sendMessage };
}
