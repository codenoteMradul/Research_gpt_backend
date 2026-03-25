import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { LLMProvider } from '../interfaces/llm-provider.interface';

@Injectable()
export class GeminiService implements LLMProvider {
  private client: GoogleGenerativeAI | null = null;

  private getClient() {
    if (!process.env.GEMINI_API_KEY) {
      throw new ServiceUnavailableException(
        'GEMINI_API_KEY is not configured on the backend.',
      );
    }

    if (!this.client) {
      this.client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    }

    return this.client;
  }

  async generate(prompt: string): Promise<string> {
    try {
      const model = this.getClient().getGenerativeModel({
        // Inference: Gemini 1.5 Flash has been retired, so use the current
        // flash model to keep the primary provider working.
        model: 'gemini-2.5-flash',
      });

      const result = await model.generateContent(prompt);
      const response = result.response;
      const text = response.text().trim();

      if (!text) {
        throw new InternalServerErrorException(
          'Gemini returned an empty response.',
        );
      }

      return text;
    } catch (error) {
      if (error instanceof InternalServerErrorException) {
        throw error;
      }

      const message =
        error instanceof Error ? error.message : 'Unknown Gemini API error.';

      if (message.toLowerCase().includes('reported as leaked')) {
        throw new ForbiddenException(
          'The configured Gemini API key has been disabled.',
        );
      }

      throw new ServiceUnavailableException(
        `Gemini API request failed: ${message}`,
      );
    }
  }
}
