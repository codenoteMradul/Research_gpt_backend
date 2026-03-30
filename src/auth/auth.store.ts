import {
  Injectable,
  InternalServerErrorException,
  OnModuleInit,
} from '@nestjs/common';
import { mkdir, readFile, writeFile } from 'fs/promises';
import { join } from 'path';
import { AuthUserRecord } from './auth.types';

type UserStorePayload = {
  users: AuthUserRecord[];
};

const EMPTY_STORE: UserStorePayload = { users: [] };

@Injectable()
export class AuthStore implements OnModuleInit {
  private readonly filePath = join(process.cwd(), 'data', 'users.json');
  private users = new Map<string, AuthUserRecord>();
  private loaded = false;
  private writeChain = Promise.resolve();

  async onModuleInit() {
    await this.load();
  }

  async findByEmail(email: string) {
    await this.load();
    return (
      [...this.users.values()].find(
        (user) => user.email.toLowerCase() === email.toLowerCase(),
      ) ?? null
    );
  }

  async findById(id: string) {
    await this.load();
    return this.users.get(id) ?? null;
  }

  async saveUser(user: AuthUserRecord) {
    await this.load();
    this.users.set(user.id, user);
    await this.persist();
    return user;
  }

  private async load() {
    if (this.loaded) {
      return;
    }

    try {
      await mkdir(join(process.cwd(), 'data'), { recursive: true });
      const raw = await readFile(this.filePath, 'utf8').catch(
        (error: NodeJS.ErrnoException) => {
          if (error.code === 'ENOENT') {
            return JSON.stringify(EMPTY_STORE);
          }

          throw error;
        },
      );
      const parsed = JSON.parse(raw) as Partial<UserStorePayload>;
      const users = Array.isArray(parsed.users) ? parsed.users : [];

      this.users = new Map(
        users
          .filter((user): user is AuthUserRecord => {
            return (
              typeof user?.id === 'string' &&
              typeof user?.email === 'string' &&
              typeof user?.password === 'string' &&
              typeof user?.createdAt === 'string' &&
              typeof user?.updatedAt === 'string'
            );
          })
          .map((user) => [user.id, user]),
      );

      this.loaded = true;
    } catch (error) {
      throw new InternalServerErrorException(
        error instanceof Error ? error.message : 'Could not load users.',
      );
    }
  }

  private async persist() {
    const payload: UserStorePayload = {
      users: [...this.users.values()],
    };

    this.writeChain = this.writeChain.then(async () => {
      try {
        await mkdir(join(process.cwd(), 'data'), { recursive: true });
        await writeFile(this.filePath, JSON.stringify(payload, null, 2), 'utf8');
      } catch (error) {
        throw new InternalServerErrorException(
          error instanceof Error ? error.message : 'Could not save users.',
        );
      }
    });

    await this.writeChain;
  }
}
