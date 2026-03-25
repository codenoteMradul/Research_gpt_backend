import { BadRequestException, Injectable } from '@nestjs/common';
import { LlmRouterService } from '../../llm/llm-router.service';
import { ChatRequest } from './chat.types';

 @Injectable()
export class ChatService {
  constructor(private readonly llmRouter: LlmRouterService) {}

  async createReply({
    message,
    history,
  }: ChatRequest): Promise<{ response: string }> {
    const trimmedMessage = message.trim();

    if (!trimmedMessage) {
      throw new BadRequestException('Message is required.');
    }

    const normalizedHistory = Array.isArray(history) ? history : [];

    const prompt = `You are a research assistant. Give clear, accurate answers with practical examples when helpful.

Format every answer in a clean, systematic way:
- Use these exact section headings when they fit the question:
  Overview:
  Key points:
  Example:
- Start with a short paragraph under "Overview:"
- Add concise bullet points under "Key points:"
- Add "Example:" only when it helps clarify the topic
- Use plain text bullets with "-" only
- Keep the structure easy to scan
- Do not use markdown symbols like ** or ####
- Do not invent random headings

Conversation history:
${
  normalizedHistory
    .map(
      (entry, index) =>
        `${index + 1}. ${entry.role.toUpperCase()}: ${entry.content}`,
    )
    .join('\n') || 'No previous conversation.'
}

User message:
${trimmedMessage}

Respond clearly.`;

    const response = await this.llmRouter.generate(prompt);

    return { response };
  }
}
