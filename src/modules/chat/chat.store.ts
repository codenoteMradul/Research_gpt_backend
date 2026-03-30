import {
  Injectable,
  InternalServerErrorException,
  OnModuleInit,
} from '@nestjs/common';
import { mkdir, readFile, writeFile } from 'fs/promises';
import { join } from 'path';
import { ChatSession } from './chat.types';

type ChatStorePayload = {
  sessions: ChatSession[];
};

const EMPTY_STORE: ChatStorePayload = { sessions: [] };

@Injectable()
export class ChatStore implements OnModuleInit {
  private readonly filePath = join(process.cwd(), 'data', 'chats.json');
  private sessions = new Map<string, ChatSession>();
  private writeChain = Promise.resolve();
  private isLoaded = false;

  async onModuleInit() {
    await this.load();
  }

  async listSessions() {
    await this.load();
    return [...this.sessions.values()].sort((left, right) =>
      right.updatedAt.localeCompare(left.updatedAt),
    );
  }

  async getSession(id: string) {
    await this.load();
    return this.sessions.get(id) ?? null;
  }

  async saveSession(session: ChatSession) {
    await this.load();
    this.sessions.set(session.id, session);
    await this.persist();
    return session;
  }

  async deleteSession(id: string) {
    await this.load();
    const existed = this.sessions.delete(id);

    if (existed) {
      await this.persist();
    }

    return existed;
  }

  private async load() {
    if (this.isLoaded) {
      return;
    }

    try {
      await mkdir(join(process.cwd(), 'data'), { recursive: true });
      const raw = await readFile(this.filePath, 'utf8').catch((error: NodeJS.ErrnoException) => {
        if (error.code === 'ENOENT') {
          return JSON.stringify(EMPTY_STORE);
        }

        throw error;
      });
      const parsed = JSON.parse(raw) as Partial<ChatStorePayload>;
      const sessions = Array.isArray(parsed.sessions) ? parsed.sessions : [];

      this.sessions = new Map(
        sessions
          .filter((session): session is ChatSession => {
            return (
              typeof session?.id === 'string' &&
              typeof session?.title === 'string' &&
              Array.isArray(session?.messages) &&
              typeof session?.createdAt === 'string' &&
              typeof session?.updatedAt === 'string'
            );
          })
          .map((session) => [session.id, session]),
      );
      this.isLoaded = true;
    } catch (error) {
      throw new InternalServerErrorException(
        error instanceof Error
          ? error.message
          : 'Could not load chat history.',
      );
    }
  }

  private async persist() {
    const payload: ChatStorePayload = {
      sessions: [...this.sessions.values()],
    };

    this.writeChain = this.writeChain.then(async () => {
      try {
        await mkdir(join(process.cwd(), 'data'), { recursive: true });
        await writeFile(this.filePath, JSON.stringify(payload, null, 2), 'utf8');
      } catch (error) {
        throw new InternalServerErrorException(
          error instanceof Error
            ? error.message
            : 'Could not save chat history.',
        );
      }
    });

    await this.writeChain;
  }
}
