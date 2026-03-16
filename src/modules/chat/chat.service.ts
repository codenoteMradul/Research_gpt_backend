import { BadRequestException, Injectable } from '@nestjs/common';
import { GeminiService } from '../../services/gemini.service';
import { ChatRequest } from './chat.types';

@Injectable()
export class ChatService {
  constructor(private readonly geminiService: GeminiService) {}

  async createReply({ message, history }: ChatRequest) {
    const trimmedMessage = message.trim();

    if (!trimmedMessage) {
      throw new BadRequestException('Message is required.');
    }

    const normalizedHistory = Array.isArray(history) ? history : [];

    const prompt = `You are a research assistant. Give clear, accurate answers with practical examples when helpful.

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

    const response = await this.geminiService.generate(prompt);

    return { response };
  }
}
