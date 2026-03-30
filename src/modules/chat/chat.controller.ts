import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ChatService } from './chat.service';
import {
  ChatRequest,
  CreateChatSessionRequest,
  RenameChatSessionRequest,
  SaveMessagesRequest,
} from './chat.types';

@Controller()
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('chat')
  createChatResponse(@Body() body: ChatRequest) {
    return this.chatService.createReply(body);
  }

  @Post('chats')
  createSession(@Body() body: CreateChatSessionRequest = {}) {
    return this.chatService.createSession(body.title);
  }

  @Get('chats')
  listSessions() {
    return this.chatService.listSessions();
  }

  @Get('chats/:id')
  getSession(@Param('id') id: string) {
    return this.chatService.getSession(id);
  }

  @Patch('chats/:id')
  renameSession(
    @Param('id') id: string,
    @Body() body: RenameChatSessionRequest,
  ) {
    return this.chatService.renameSession(id, body.title);
  }

  @Delete('chats/:id')
  deleteSession(@Param('id') id: string) {
    return this.chatService.deleteSession(id);
  }

  @Post('messages')
  saveMessages(@Body() body: SaveMessagesRequest) {
    return this.chatService.saveMessages(body);
  }
}
