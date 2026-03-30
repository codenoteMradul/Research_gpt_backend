import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Response } from 'express';
import { AuthService } from './auth.service';
import { AuthStore } from './auth.store';
import { AuthenticatedRequest } from './auth.types';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(
    private readonly authService: AuthService,
    private readonly authStore: AuthStore,
  ) {}

  async use(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
    const token = req.cookies?.[this.authService.getCookieName()];

    if (!token) {
      next();
      return;
    }

    const userId = this.authService.verifyToken(token);

    if (!userId) {
      next();
      return;
    }

    const user = await this.authStore.findById(userId);

    if (user) {
      req.user = {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      };
    }

    next();
  }
}
