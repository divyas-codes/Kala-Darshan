import { DemoAuthRole, DemoUserRecord } from '../data/users';

export type AuthUser = Omit<DemoUserRecord, 'password'>;

export interface AuthSession {
  user: AuthUser;
  token: string;
  rememberMe: boolean;
}

export interface LoginParams {
  email: string;
  password: string;
  role: 'customer' | 'artisan';
  rememberMe?: boolean;
}

export interface SignupParams {
  role: 'customer' | 'artisan';
  name: string;
  email: string;
  mobile: string;
  password: string;
  city: string;
  craft?: string;
  yearsOfExperience?: number | string;
  story?: string;
  photo?: string;
  verificationDocName?: string;
  verificationDocPreview?: string;
}

export function getSession(): AuthSession | null;
export function isEmailRegistered(email: string): boolean;
export function login(params: LoginParams): Promise<AuthSession>;
export function signup(params: SignupParams): Promise<{ user: AuthUser; token: string }>;
export function logout(): void;
export function continueAsGuest(): { role: 'guest'; user: null; isGuest: boolean };
export function requestPasswordReset(email: string): Promise<{
  message: string;
  token: string;
  createdAt: number;
  expiresAt: number;
}>;
export function validateResetToken(
  token: string | null | undefined,
  now?: number
): { valid: boolean; expired: boolean };
export function resetPassword(params: {
  token: string;
  newPassword: string;
}): Promise<{ ok: boolean; message: string }>;
export function updateArtisanStatus(
  artisanId: string,
  status: 'approved' | 'rejected' | 'pending'
): void;
export function updateUserProfile(
  userId: string,
  updates: Partial<AuthUser>
): AuthUser | null;
export function getDemoAccountByRole(
  targetRole: DemoAuthRole,
  targetArtisanStatus?: 'approved' | 'pending'
): AuthUser | null;
