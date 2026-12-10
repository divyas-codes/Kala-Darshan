import React from 'react';
import { AuthUser, LoginParams, SignupParams } from '../services/authService';

export type AuthRole = 'customer' | 'artisan' | 'admin' | 'guest';

export interface ResetRequestState {
  token: string;
  email: string;
  createdAt: number;
  expiresAt: number;
}

export interface AuthContextValue {
  user: AuthUser | null;
  role: AuthRole;
  isAuthenticated: boolean;
  isGuest: boolean;
  rememberMe: boolean;
  resetRequest: ResetRequestState | null;
  login: (params: LoginParams) => Promise<AuthUser>;
  signup: (params: SignupParams) => Promise<AuthUser>;
  logout: () => void;
  continueAsGuest: () => void;
  requestPasswordReset: (email: string) => Promise<{
    message: string;
    token: string;
    createdAt: number;
    expiresAt: number;
  }>;
  validateResetLink: (token: string | null | undefined) => {
    valid: boolean;
    expired: boolean;
  };
  resetPassword: (params: {
    token: string;
    newPassword: string;
  }) => Promise<{ ok: boolean; message: string }>;
  updateAuthUser: (updates: Partial<AuthUser>) => void;
  switchDemoRole: (
    nextRole: 'buyer' | 'customer' | 'artisan' | 'admin',
    nextArtisanStatus?: 'approved' | 'pending'
  ) => void;
}

export function AuthProvider({ children }: { children: React.ReactNode }): React.ReactElement;
export function useAuth(): AuthContextValue;
