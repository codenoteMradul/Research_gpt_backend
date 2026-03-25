import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { GeminiService } from './providers/gemini.service';
import { GroqService } from './providers/groq.service';
import { MistralService } from './providers/mistral.service';
import { LLMProvider } from './interfaces/llm-provider.interface';

@Injectable()
export class LlmRouterService {
  private readonly logger = new Logger(LlmRouterService.name);

  constructor(
    private readonly geminiService: GeminiService,
    private readonly groqService: GroqService,
    private readonly mistralService: MistralService,
  ) {}

  async generate(prompt: string): Promise<string> {
    const providers: Array<{ name: string; service: LLMProvider }> = [
      { name: 'Gemini', service: this.geminiService },
      { name: 'Groq', service: this.groqService },
      { name: 'Mistral', service: this.mistralService },
    ];

    const failures: string[] = [];

    for (const provider of providers) {
      try {
        const response = await provider.service.generate(prompt);
        this.logger.log(`LLM Provider used: ${provider.name}`);
        return response;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unknown provider error.';

        failures.push(`${provider.name}: ${message}`);
        this.logger.warn(`LLM Provider failed: ${provider.name} - ${message}`);
      }
    }

    throw new ServiceUnavailableException(
      `All LLM providers unavailable. ${failures.join(' | ')}`,
    );
  }
}
