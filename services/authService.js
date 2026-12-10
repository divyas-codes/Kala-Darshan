/* In production, passwords would be hashed with BCrypt and sessions handled with JWT in the Java Spring Boot backend; this demo stores nothing in browser storage (no localStorage or sessionStorage) and holds all users, tokens, and sessions strictly in memory. */

import { DEMO_USERS } from '../data/users.js';

const RESET_TOKEN_TTL_MS = 15 * 60 * 1000;

let inMemoryUsers = DEMO_USERS.map((u) => ({ ...u }));
let activeSession = null;
const resetTokens = new Map();

function sanitizeUser(record) {
  if (!record) return null;
  const { password: _password, ...safeUser } = record;
  return { ...safeUser };
}

function delay(ms = 320) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function getSession() {
  if (!activeSession) return null;
  return {
    ...activeSession,
    user: sanitizeUser(activeSession.user),
  };
}

export function isEmailRegistered(email) {
  const normalized = String(email || '').trim().toLowerCase();
  if (!normalized) return false;
  return inMemoryUsers.some((u) => u.email.toLowerCase() === normalized);
}

export async function login({ email, password, role, rememberMe = false }) {
  await delay(350);
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const rawPassword = String(password || '');

  const match = inMemoryUsers.find(
    (u) => u.email.toLowerCase() === normalizedEmail && u.password === rawPassword
  );

  // Selected role tab decides which account types are valid; admin can sign in via Customer tab.
  const roleMatches =
    match &&
    (role === 'artisan'
      ? match.role === 'artisan'
      : match.role === 'customer' || match.role === 'admin');

  if (!match || !roleMatches) {
    throw new Error('Invalid email or password.');
  }

  const token = `kd-mem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  activeSession = {
    user: match,
    token,
    rememberMe: Boolean(rememberMe),
  };

  return {
    user: sanitizeUser(match),
    token,
    rememberMe: Boolean(rememberMe),
  };
}

export async function signup(payload) {
  await delay(400);
  const normalizedEmail = String(payload.email || '').trim().toLowerCase();

  if (isEmailRegistered(normalizedEmail)) {
    throw new Error('This email is already registered.');
  }

  const isArtisan = payload.role === 'artisan';
  const newUser = {
    id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: String(payload.name || '').trim(),
    email: String(payload.email || '').trim(),
    mobile: String(payload.mobile || '').replace(/[\s-]/g, '').trim(),
    city: String(payload.city || '').trim(),
    role: isArtisan ? 'artisan' : 'customer',
    artisanStatus: isArtisan ? 'pending' : 'none',
    artisanId: isArtisan ? `art-reg-${Date.now()}` : undefined,
    craft: isArtisan ? payload.craft || 'Pottery' : undefined,
    yearsOfExperience: isArtisan ? Number(payload.yearsOfExperience) || 1 : undefined,
    story: isArtisan ? String(payload.story || '').trim() : undefined,
    photo: isArtisan ? payload.photo || undefined : undefined,
    verificationDocName: isArtisan
      ? String(payload.verificationDocName || '').trim()
      : undefined,
    verificationDocPreview: isArtisan ? payload.verificationDocPreview : undefined,
    password: String(payload.password || ''),
  };

  inMemoryUsers = [newUser, ...inMemoryUsers];

  const token = `kd-mem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  activeSession = {
    user: newUser,
    token,
    rememberMe: false,
  };

  return {
    user: sanitizeUser(newUser),
    token,
  };
}

export function logout() {
  activeSession = null;
}

export function continueAsGuest() {
  activeSession = null;
  return {
    role: 'guest',
    user: null,
    isGuest: true,
  };
}

export async function requestPasswordReset(email) {
  await delay(300);
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const createdAt = Date.now();
  const expiresAt = createdAt + RESET_TOKEN_TTL_MS;
  const token = `rst-${createdAt}-${Math.random().toString(36).slice(2, 10)}`;

  resetTokens.set(token, {
    email: normalizedEmail,
    createdAt,
    expiresAt,
  });

  return {
    message: 'If this email is registered, a reset link has been sent.',
    token,
    createdAt,
    expiresAt,
  };
}

export function validateResetToken(token, now = Date.now()) {
  if (!token) {
    return { valid: false, expired: false };
  }
  const entry = resetTokens.get(token);
  if (!entry) {
    return { valid: false, expired: false };
  }
  if (now > entry.expiresAt) {
    return { valid: false, expired: true };
  }
  return { valid: true, expired: false };
}

export async function resetPassword({ token, newPassword }) {
  await delay(350);
  const entry = token ? resetTokens.get(token) : null;
  if (!entry) {
    throw new Error('Invalid or expired password reset link.');
  }
  if (Date.now() > entry.expiresAt) {
    resetTokens.delete(token);
    throw new Error('This reset link has expired. Please request a new one.');
  }

  inMemoryUsers = inMemoryUsers.map((u) =>
    u.email.toLowerCase() === entry.email
      ? { ...u, password: String(newPassword || '') }
      : u
  );
  resetTokens.delete(token);

  return {
    ok: true,
    message: 'Password updated',
  };
}

export function updateArtisanStatus(artisanId, status) {
  if (!artisanId) return;
  inMemoryUsers = inMemoryUsers.map((u) =>
    u.artisanId === artisanId ? { ...u, artisanStatus: status } : u
  );
  if (activeSession?.user?.artisanId === artisanId) {
    activeSession = {
      ...activeSession,
      user: { ...activeSession.user, artisanStatus: status },
    };
  }
}

export function updateUserProfile(userId, updates) {
  if (!userId) return null;
  let updatedUser = null;
  inMemoryUsers = inMemoryUsers.map((u) => {
    if (u.id === userId) {
      updatedUser = { ...u, ...updates };
      return updatedUser;
    }
    return u;
  });
  if (activeSession?.user?.id === userId && updatedUser) {
    activeSession = {
      ...activeSession,
      user: updatedUser,
    };
  }
  return sanitizeUser(updatedUser);
}

export function getDemoAccountByRole(targetRole, targetArtisanStatus) {
  if (targetRole === 'artisan') {
    const match = inMemoryUsers.find(
      (u) =>
        u.role === 'artisan' &&
        (targetArtisanStatus ? u.artisanStatus === targetArtisanStatus : true)
    );
    return sanitizeUser(match);
  }
  const match = inMemoryUsers.find((u) => u.role === targetRole);
  return sanitizeUser(match);
}
