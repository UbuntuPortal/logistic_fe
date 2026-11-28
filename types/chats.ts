export type User = {
  id: string;
  username: string;
  email: string;
  role: "freight_forwarder" | "beneficial_cargo_owner";
  company_logo: string | null;
  country: string;
};

export type Message = {
  message_id: string;
  text: string;
  timestamp: string;
  sender: string;
};

export type Conversation = {
  chat_id: string;
  ff: User;
  bco: User;
  start_time: string;
  last_message?: Message;
  messages?: Message[];
};

export type UseChatSocketOptions = {
  chatId: string | null;
  token: string | null;
  onMessage?: (message: Message) => void;
  onOpen?: () => void;
  onClose?: () => void;
  enabled?: boolean;
};

export type OptimisticMessage = Message & {
  temp_id?: string;
  status?: "sending" | "sent" | "failed";
};

export type ConversationMeta = {
  chat_id: string;
  ff: any;
  bco: any;
  start_time: string;
  last_message?: Message;
};
