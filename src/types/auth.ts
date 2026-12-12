import { User } from './user';

export interface AuthTokens {
  accessToken: string;
  tokenType?: string;
  refreshToken?: string;
  expiresIn: number;
}

export interface AuthSession {
  user: User;
  tokens: AuthTokens;
  isAdmin?: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  confirmPassword: string;
  language?: string;
}
