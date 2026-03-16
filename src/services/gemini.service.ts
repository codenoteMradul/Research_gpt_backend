import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class GeminiService {
  private client: GoogleGenerativeAI | null = null;

  private getClient() {
    if (!process.env.GEMINI_API_KEY) {
      throw new InternalServerErrorException(
        'GEMINI_API_KEY is not configured on the backend.',
      );
    }

    if (!this.client) {
      this.client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    }

    return this.client;
  }

  async generate(prompt: string) {
    try {
      const model = this.getClient().getGenerativeModel({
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
          'The configured Gemini API key has been disabled. Add a new GEMINI_API_KEY and restart the backend.',
        );
      }

      if (
        message.includes('403') ||
        message.toLowerCase().includes('forbidden')
      ) {
        throw new ForbiddenException(
          'Gemini rejected the request. Verify the API key and project permissions, then restart the backend.',
        );
      }

      if (message.includes('429')) {
        throw new ServiceUnavailableException(
          'Gemini is rate limiting requests right now. Please try again in a moment.',
        );
      }

      throw new ServiceUnavailableException(
        `Gemini is temporarily unavailable: ${message}`,
      );
    }
  }
}
