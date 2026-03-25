import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { LlmModule } from './llm/llm.module';
import { ChatModule } from './modules/chat/chat.module';
import { ExplainModule } from './modules/explain/explain.module';

@Module({
  imports: [LlmModule, ChatModule, ExplainModule],
  controllers: [AppController],
})
export class AppModule {}
