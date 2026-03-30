import { Module } from '@nestjs/common';
import { ChatController } from './chat.controller';
import { ChatStore } from './chat.store';
import { ChatService } from './chat.service';

@Module({
  controllers: [ChatController],
  providers: [ChatService, ChatStore],
})
export class ChatModule {}
