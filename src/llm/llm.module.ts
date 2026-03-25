import { Global, Module } from '@nestjs/common';
import { LlmRouterService } from './llm-router.service';
import { GeminiService } from './providers/gemini.service';
import { GroqService } from './providers/groq.service';
import { MistralService } from './providers/mistral.service';

@Global()
@Module({
  providers: [GeminiService, GroqService, MistralService, LlmRouterService],
  exports: [LlmRouterService],
})
export class LlmModule {}
