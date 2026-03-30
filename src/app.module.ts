import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AuthModule } from './auth/auth.module';
import { LlmModule } from './llm/llm.module';
import { ChatModule } from './modules/chat/chat.module';
import { ExplainModule } from './modules/explain/explain.module';
import { ShareModule } from './modules/share/share.module';

@Module({
  imports: [LlmModule, AuthModule, ChatModule, ExplainModule, ShareModule],
  controllers: [AppController],
})
export class AppModule {}
