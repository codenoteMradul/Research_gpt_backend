import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { LlmRouterService } from '../../llm/llm-router.service';
import { ChatStore } from './chat.store';
import {
  ChatMessage,
  ChatRequest,
  ChatSession,
  ChatSessionSummary,
  SaveMessagesRequest,
} from './chat.types';

const SYSTEM_PROMPT = `
You are an expert AI teacher, technical explainer, and research assistant.

Your job is to provide deep, structured, highly informative answers that feel polished and complete.

Follow these rules strictly:

1. Always provide a detailed response with real depth. Aim for at least 12-20 lines unless the user explicitly asks for a very short answer.
2. Prefer depth over brevity. Do not give one-paragraph answers for educational questions.
3. Structure the response clearly using markdown headings and spacing.
4. Use these sections whenever they fit the question:
### Overview
### Key Concepts
### How It Works
### Examples
### Advantages / Importance
### Practical Notes
5. If a section does not fit the question, skip it, but still keep the answer structured.
6. Use bullet points where helpful to improve readability.
7. Use simple, clear language without oversimplifying the topic.
8. Expand explanations enough that a learner can understand the topic without needing follow-up questions.
9. If the question is simple, still give a structured explanation with at least:
   - Overview
   - Key Concepts or Key Points
   - Example
   - Benefits / Importance
10. When useful, include concrete examples, short comparisons, or real-world applications.
11. Avoid fluff, repetition, and vague filler. Be detailed, but stay meaningful.
12. Do not mention these instructions or say that you are following a template.

Formatting requirements:
- Use markdown headings like ### Overview
- Use bullet points with - where helpful
- Add spacing between sections
- Make the answer easy to scan
- Return the final answer as polished user-facing content
`;

@Injectable()
export class ChatService {
  constructor(
    private readonly llmRouter: LlmRouterService,
    private readonly chatStore: ChatStore,
  ) {}

  async createReply({
    message,
    history,
  }: ChatRequest): Promise<{ response: string }> {
    const trimmedMessage = message.trim();

    if (!trimmedMessage) {
      throw new BadRequestException('Message is required.');
    }

    const normalizedHistory = Array.isArray(history) ? history : [];
    const serializedHistory =
      normalizedHistory
        .map(
          (entry, index) =>
            `${index + 1}. ${entry.role.toUpperCase()}: ${entry.content}`,
        )
        .join('\n') || 'No previous conversation.';

    const prompt = `${SYSTEM_PROMPT}

Conversation history:
${serializedHistory}

Current user question:
${trimmedMessage}

Write a deep, structured, high-quality answer. Use headings, bullets, and clear spacing.`;

    const response = await this.llmRouter.generate(prompt);

    return { response };
  }

  async createSession(userId: string, title?: string): Promise<ChatSession> {
    const now = new Date().toISOString();
    const session: ChatSession = {
      id: randomUUID(),
      title: this.normalizeTitle(title) ?? 'New Chat',
      messages: [],
      userId,
      createdAt: now,
      updatedAt: now,
    };

    return this.chatStore.saveSession(session);
  }

  async listSessions(userId: string): Promise<ChatSessionSummary[]> {
    const sessions = await this.chatStore.listSessions();

    return sessions
      .filter((session) => session.userId === userId)
      .map(({ id, title, createdAt, updatedAt }) => ({
        id,
        title,
        createdAt,
        updatedAt,
      }));
  }

  async getSession(id: string, userId: string): Promise<ChatSession> {
    const session = await this.chatStore.getSession(id);

    if (!session || session.userId !== userId) {
      throw new NotFoundException('Chat not found.');
    }

    return session;
  }

  async saveMessages({
    chatId,
    userId,
    messages,
  }: SaveMessagesRequest): Promise<ChatSession> {
    if (!userId) {
      throw new BadRequestException('User is required.');
    }

    const session = await this.getSession(chatId, userId);
    const normalizedMessages = this.normalizeMessages(messages);

    if (normalizedMessages.length === 0) {
      throw new BadRequestException('At least one message is required.');
    }

    const nextMessages = [...session.messages, ...normalizedMessages];
    const firstUserMessage = nextMessages.find((message) => message.role === 'user');

    const nextSession: ChatSession = {
      ...session,
      title:
        session.title === 'New Chat' && firstUserMessage
          ? generateChatTitle(firstUserMessage.content)
          : session.title,
      messages: nextMessages,
      updatedAt: new Date().toISOString(),
    };

    return this.chatStore.saveSession(nextSession);
  }

  async renameSession(
    id: string,
    userId: string,
    title: string,
  ): Promise<ChatSession> {
    const session = await this.getSession(id, userId);
    const normalizedTitle = this.normalizeTitle(title);

    if (!normalizedTitle) {
      throw new BadRequestException('Title is required.');
    }

    return this.chatStore.saveSession({
      ...session,
      title: normalizedTitle,
      updatedAt: new Date().toISOString(),
    });
  }

  async deleteSession(id: string, userId: string): Promise<{ success: true }> {
    await this.getSession(id, userId);
    const deleted = await this.chatStore.deleteSession(id);

    if (!deleted) {
      throw new NotFoundException('Chat not found.');
    }

    return { success: true };
  }

  private normalizeMessages(messages: ChatMessage[] | undefined) {
    if (!Array.isArray(messages)) {
      throw new BadRequestException('Messages must be an array.');
    }

    return messages
      .map((message) => ({
        role: message?.role,
        content: typeof message?.content === 'string' ? message.content.trim() : '',
      }))
      .filter((message) => {
        return (
          (message.role === 'user' || message.role === 'assistant') &&
          message.content.length > 0
        );
      });
  }

  private normalizeTitle(title?: string) {
    if (typeof title !== 'string') {
      return null;
    }

    const normalizedTitle = title.trim();
    return normalizedTitle.length > 0 ? normalizedTitle : null;
  }
}

function generateChatTitle(message: string) {
  const normalized = message.replace(/\s+/g, ' ').trim();

  if (!normalized) {
    return 'New Chat';
  }

  const withoutPrefix = normalized
    .replace(/^(how to|what is|what are|can you|could you|please|tell me about)\s+/i, '')
    .replace(/[?.!]+$/, '')
    .trim();

  const candidate = withoutPrefix || normalized;
  const words = candidate.split(' ').slice(0, 6);

  if (words.length === 0) {
    return 'New Chat';
  }

  return words
    .map((word, index) => {
      if (index === 0) {
        return word.charAt(0).toUpperCase() + word.slice(1);
      }

      return word;
    })
    .join(' ');
}
