import { BadRequestException, Injectable } from '@nestjs/common';
import { LlmRouterService } from '../../llm/llm-router.service';
import { ChatRequest } from './chat.types';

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
}
