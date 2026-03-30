import { Request } from 'express';

export type AuthUserRecord = {
  id: string;
  name?: string;
  email: string;
  password: string;
  createdAt: string;
  updatedAt: string;
};

export type AuthUser = Omit<AuthUserRecord, 'password'>;

export type SignupRequest = {
  name?: string;
  email: string;
  password: string;
};

export type LoginRequest = {
  email: string;
  password: string;
  rememberMe?: boolean;
};

export type AuthenticatedRequest = Request & {
  user?: AuthUser;
  cookies?: Record<string, string>;
};
