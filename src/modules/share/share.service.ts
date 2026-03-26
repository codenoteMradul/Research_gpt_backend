import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import {
  CreateShareRequest,
  SharedChatRecord,
  ShareMessage,
} from './share.types';

@Injectable()
export class ShareService {
  private readonly sharedChats = new Map<string, SharedChatRecord>();

  createShare({ messages }: CreateShareRequest) {
    const normalizedMessages = this.normalizeMessages(messages);

    if (normalizedMessages.length === 0) {
      throw new BadRequestException('At least one chat message is required.');
    }

    const id = randomUUID();
    const record: SharedChatRecord = {
      id,
      messages: normalizedMessages,
      createdAt: new Date().toISOString(),
    };

    this.sharedChats.set(id, record);

    const frontendUrl = process.env.FRONTEND_URL ?? 'http://localhost:3000';

    return {
      url: `${frontendUrl.replace(/\/$/, '')}/share/${id}`,
      id,
    };
  }

  getShare(id: string) {
    const record = this.sharedChats.get(id);

    if (!record) {
      throw new NotFoundException('Shared chat not found.');
    }

    return record;
  }

  private normalizeMessages(messages: ShareMessage[] | undefined) {
    if (!Array.isArray(messages)) {
      throw new BadRequestException('Messages must be an array.');
    }

    return messages
      .map((message) => ({
        role: message?.role,
        content: typeof message?.content === 'string' ? message.content.trim() : '',
      }))
      .filter((message) => {
        return (
          (message.role === 'user' || message.role === 'assistant') &&
          message.content.length > 0
        );
      });
  }
}
