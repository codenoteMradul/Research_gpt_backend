import {
  Injectable,
  InternalServerErrorException,
  ServiceUnavailableException,
} from '@nestjs/common';
import Groq from 'groq-sdk';
import { LLMProvider } from '../interfaces/llm-provider.interface';

@Injectable()
export class GroqService implements LLMProvider {
  private client: Groq | null = null;

  private getClient() {
    if (!process.env.GROQ_API_KEY) {
      throw new ServiceUnavailableException(
        'GROQ_API_KEY is not configured on the backend.',
      );
    }

    if (!this.client) {
      this.client = new Groq({
        apiKey: process.env.GROQ_API_KEY,
      });
    }

    return this.client;
  }

  async generate(prompt: string): Promise<string> {
    try {
      const completion = await this.getClient().chat.completions.create({
        model: 'llama3-70b-8192',
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      const text = completion.choices[0]?.message?.content?.trim();

      if (!text) {
        throw new InternalServerErrorException(
          'Groq returned an empty response.',
        );
      }

      return text;
    } catch (error) {
      if (error instanceof InternalServerErrorException) {
        throw error;
      }

      const message =
        error instanceof Error ? error.message : 'Unknown Groq API error.';

      throw new ServiceUnavailableException(
        `Groq API request failed: ${message}`,
      );
    }
  }
}
