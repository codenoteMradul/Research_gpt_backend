import {
  Injectable,
  InternalServerErrorException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Mistral } from '@mistralai/mistralai';
import { ContentChunk } from '@mistralai/mistralai/models/components';
import { LLMProvider } from '../interfaces/llm-provider.interface';

@Injectable()
export class MistralService implements LLMProvider {
  private client: Mistral | null = null;

  private extractText(content: string | ContentChunk[] | null | undefined) {
    if (typeof content === 'string') {
      return content.trim();
    }

    if (!Array.isArray(content)) {
      return '';
    }

    return content
      .filter(
        (chunk): chunk is ContentChunk & { type: 'text'; text: string } => {
          return chunk.type === 'text' && typeof chunk.text === 'string';
        },
      )
      .map((chunk) => chunk.text)
      .join('')
      .trim();
  }

  private getClient() {
    if (!process.env.MISTRAL_API_KEY) {
      throw new ServiceUnavailableException(
        'MISTRAL_API_KEY is not configured on the backend.',
      );
    }

    if (!this.client) {
      this.client = new Mistral({
        apiKey: process.env.MISTRAL_API_KEY,
      });
    }

    return this.client;
  }

  async generate(prompt: string): Promise<string> {
    try {
      const response = await this.getClient().chat.complete({
        // Inference: the stable alias is used here to avoid version pinning
        // to an older retired Mistral Small release.
        model: 'mistral-small-latest',
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      const content = response.choices?.[0]?.message?.content;
      const text = this.extractText(content);

      if (!text) {
        throw new InternalServerErrorException(
          'Mistral returned an empty response.',
        );
      }

      return text;
    } catch (error) {
      if (error instanceof InternalServerErrorException) {
        throw error;
      }

      const message =
        error instanceof Error ? error.message : 'Unknown Mistral API error.';

      throw new ServiceUnavailableException(
        `Mistral API request failed: ${message}`,
      );
    }
  }
}
