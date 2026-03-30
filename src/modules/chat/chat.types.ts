export type ChatRole = 'user' | 'assistant';

export type ChatMessage = {
  role: ChatRole;
  content: string;
};

export type ChatRequest = {
  message: string;
  history: ChatMessage[];
};

export type ChatSession = {
  id: string;
  title: string;
  messages: ChatMessage[];
  userId?: string;
  createdAt: string;
  updatedAt: string;
};

export type ChatSessionSummary = Pick<
  ChatSession,
  'id' | 'title' | 'createdAt' | 'updatedAt'
>;

export type CreateChatSessionRequest = {
  title?: string;
};

export type SaveMessagesRequest = {
  chatId: string;
  userId?: string;
  messages: ChatMessage[];
};

export type RenameChatSessionRequest = {
  title: string;
};
