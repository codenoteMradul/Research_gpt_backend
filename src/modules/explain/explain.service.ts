import { BadRequestException, Injectable } from '@nestjs/common';
import { GeminiService } from '../../services/gemini.service';
import { ExplainRequest } from './explain.types';

@Injectable()
export class ExplainService {
  constructor(private readonly geminiService: GeminiService) {}

  async explainWord({ word, context }: ExplainRequest) {
    const trimmedWord = word.trim();

    if (!trimmedWord) {
      throw new BadRequestException('Word is required.');
    }

    const explanation = await this.geminiService
      .generate(`You explain terminology in simple language. Keep answers to two short sentences and stay grounded in the provided context.

Explain the meaning of the word "${trimmedWord}" in the context of "${context.trim()}" in 2 simple sentences.`);

    return { explanation };
  }
}
