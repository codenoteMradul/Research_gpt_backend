import { ChatMessage, ChatRole } from '../chat/chat.types';

export type ShareMessage = {
  role: ChatRole;
  content: string;
};

export type CreateShareRequest = {
  messages: ShareMessage[];
};

export type SharedChatRecord = {
  id: string;
  messages: ChatMessage[];
  createdAt: string;
};
