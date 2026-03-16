import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { ChatModule } from './modules/chat/chat.module';
import { ExplainModule } from './modules/explain/explain.module';
import { GeminiModule } from './services/gemini.module';

@Module({
  imports: [GeminiModule, ChatModule, ExplainModule],
  controllers: [AppController],
})
export class AppModule {}
