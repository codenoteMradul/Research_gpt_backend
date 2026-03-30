import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { Response } from 'express';
import { AuthStore } from './auth.store';
import {
  AuthUser,
  AuthUserRecord,
  LoginRequest,
  SignupRequest,
} from './auth.types';

const AUTH_COOKIE_NAME = 'research_gpt_auth';
const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const THIRTY_DAYS_MS = 30 * ONE_DAY_MS;

@Injectable()
export class AuthService {
  constructor(private readonly authStore: AuthStore) {}

  async signup(input: SignupRequest, response: Response) {
    const email = input.email?.trim().toLowerCase();
    const password = input.password?.trim();
    const name = input.name?.trim() || undefined;

    if (!email || !password) {
      throw new BadRequestException('Email and password are required.');
    }

    if (password.length < 8) {
      throw new BadRequestException('Password must be at least 8 characters.');
    }

    const existingUser = await this.authStore.findByEmail(email);

    if (existingUser) {
      throw new BadRequestException('An account with this email already exists.');
    }

    const now = new Date().toISOString();
    const user: AuthUserRecord = {
      id: randomUUID(),
      name,
      email,
      password: await bcrypt.hash(password, 10),
      createdAt: now,
      updatedAt: now,
    };

    await this.authStore.saveUser(user);
    this.setAuthCookie(response, user.id, true);

    return {
      user: this.toAuthUser(user),
    };
  }

  async login(input: LoginRequest, response: Response) {
    const email = input.email?.trim().toLowerCase();
    const password = input.password?.trim();

    if (!email || !password) {
      throw new BadRequestException('Email and password are required.');
    }

    const user = await this.authStore.findByEmail(email);

    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Invalid credentials.');
    }

    this.setAuthCookie(response, user.id, input.rememberMe ?? false);

    return {
      user: this.toAuthUser(user),
    };
  }

  logout(response: Response) {
    response.clearCookie(AUTH_COOKIE_NAME, this.getCookieOptions());

    return { success: true };
  }

  verifyToken(token: string) {
    try {
      const decoded = jwt.verify(token, this.getJwtSecret()) as { sub?: string };
      return decoded.sub ?? null;
    } catch {
      return null;
    }
  }

  getCookieName() {
    return AUTH_COOKIE_NAME;
  }

  private setAuthCookie(response: Response, userId: string, rememberMe: boolean) {
    const token = jwt.sign({ sub: userId }, this.getJwtSecret(), {
      expiresIn: rememberMe ? '30d' : '1d',
    });

    response.cookie(AUTH_COOKIE_NAME, token, {
      ...this.getCookieOptions(),
      maxAge: rememberMe ? THIRTY_DAYS_MS : ONE_DAY_MS,
    });
  }

  private getCookieOptions() {
    return {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      path: '/',
    };
  }

  private getJwtSecret() {
    return process.env.JWT_SECRET ?? 'dev-only-change-me';
  }

  private toAuthUser(user: AuthUserRecord): AuthUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
