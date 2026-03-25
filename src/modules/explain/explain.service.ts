import { BadRequestException, Injectable } from '@nestjs/common';
import { LlmRouterService } from '../../llm/llm-router.service';
import { ExplainDepth, ExplainRequest } from './explain.types';

@Injectable()
export class ExplainService {
  constructor(private readonly llmRouter: LlmRouterService) {}

  async explainWord({
    word,
    context,
    depth = 'shallow',
  }: ExplainRequest): Promise<{ explanation: string }> {
    const trimmedWord = word.trim();
    const trimmedContext = context.trim();

    if (!trimmedWord) {
      throw new BadRequestException('Word is required.');
    }

    const explanation = await this.llmRouter.generate(
      this.buildPrompt(trimmedWord, trimmedContext, depth),
    );

    return { explanation };
  }

  private buildPrompt(
    word: string,
    context: string,
    depth: ExplainDepth,
  ): string {
    const contextLine = `Stay grounded in this context: "${context || 'general'}".`;

    if (depth === 'deep') {
      return `You explain technical terminology clearly and accurately. ${contextLine}

Explain "${word}" in detail with examples and key points. Organize the answer into short sections so it is easy to scan.`;
    }

    if (depth === 'super') {
      return `You are a structured research assistant. ${contextLine}

Provide a comprehensive explanation of "${word}" with the following structure:
- Definition
- Detailed explanation
- Examples
- Real-world use cases
- Advantages and disadvantages

Use clear headings or bullet points where helpful, and keep the writing easy to follow.`;
    }

    return `You explain terminology in simple language. ${contextLine}

Explain "${word}" in simple terms in 5-7 lines.`;
  }
}
