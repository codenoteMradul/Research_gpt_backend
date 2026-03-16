import { Injectable, InternalServerErrorException } from '@nestjs/common';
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

      throw new InternalServerErrorException(
        `Gemini API request failed: ${message}`,
      );
    }
  }
}
