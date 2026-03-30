import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthenticatedRequest } from '../../auth/auth.types';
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
  createChatResponse(@Body() body: ChatRequest, @Req() req: AuthenticatedRequest) {
    this.assertAuthenticated(req);
    return this.chatService.createReply(body);
  }

  @Post('chats')
  createSession(
    @Body() body: CreateChatSessionRequest = {},
    @Req() req: AuthenticatedRequest,
  ) {
    return this.chatService.createSession(this.assertAuthenticated(req), body.title);
  }

  @Get('chats')
  listSessions(@Req() req: AuthenticatedRequest) {
    return this.chatService.listSessions(this.assertAuthenticated(req));
  }

  @Get('chats/:id')
  getSession(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    return this.chatService.getSession(id, this.assertAuthenticated(req));
  }

  @Patch('chats/:id')
  renameSession(
    @Param('id') id: string,
    @Body() body: RenameChatSessionRequest,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.chatService.renameSession(
      id,
      this.assertAuthenticated(req),
      body.title,
    );
  }

  @Delete('chats/:id')
  deleteSession(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    return this.chatService.deleteSession(id, this.assertAuthenticated(req));
  }

  @Post('messages')
  saveMessages(@Body() body: SaveMessagesRequest, @Req() req: AuthenticatedRequest) {
    return this.chatService.saveMessages({
      ...body,
      userId: this.assertAuthenticated(req),
    });
  }

  private assertAuthenticated(req: AuthenticatedRequest) {
    if (!req.user) {
      throw new UnauthorizedException('Authentication required.');
    }

    return req.user.id;
  }
}
