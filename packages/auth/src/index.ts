import crypto from 'crypto';
import { UserRole, Permission, JwtPayload } from '@raffle/types';

// ==========================================
// 1. ROLE TO PERMISSION MAPPINGS
// ==========================================

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  [UserRole.SUPER_ADMIN]: Object.values(Permission),
  [UserRole.ADMIN]: [
    Permission.CREATE_RAFFLE,
    Permission.VIEW_OWN_RAFFLE,
    Permission.VIEW_OWN_SALES,
    Permission.APPROVE_RAFFLE,
    Permission.APPROVE_SELLER,
    Permission.MANAGE_USERS,
    Permission.MANAGE_FINANCE,
    Permission.VERIFY_KYC,
    Permission.PROCESS_PAYOUT,
    Permission.RUN_DRAW,
    Permission.PURCHASE_TICKET,
    Permission.CLAIM_PRIZE,
  ],
  [UserRole.FINANCE_ADMIN]: [
    Permission.MANAGE_FINANCE,
    Permission.PROCESS_PAYOUT,
    Permission.VIEW_OWN_SALES,
  ],
  [UserRole.KYC_ADMIN]: [
    Permission.VERIFY_KYC,
    Permission.APPROVE_SELLER,
    Permission.MANAGE_USERS,
  ],
  [UserRole.DRAW_ADMIN]: [
    Permission.RUN_DRAW,
    Permission.APPROVE_RAFFLE,
    Permission.VIEW_OWN_RAFFLE,
  ],
  [UserRole.SELLER]: [
    Permission.CREATE_RAFFLE,
    Permission.VIEW_OWN_RAFFLE,
    Permission.VIEW_OWN_SALES,
    // Explicitly NO: APPROVE_RAFFLE, APPROVE_SELLER, RUN_DRAW
  ],
  [UserRole.BUYER]: [
    Permission.PURCHASE_TICKET,
    Permission.CLAIM_PRIZE,
  ],
  [UserRole.AGENT]: [
    Permission.ISSUE_AGENT_TICKET,
    Permission.PURCHASE_TICKET,
    Permission.VIEW_OWN_SALES,
  ],
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  const allowed = ROLE_PERMISSIONS[role] || [];
  return allowed.includes(permission);
}

export function hasAnyPermission(role: UserRole, permissions: Permission[]): boolean {
  return permissions.some((p) => hasPermission(role, p));
}

export function hasAllPermissions(role: UserRole, permissions: Permission[]): boolean {
  return permissions.every((p) => hasPermission(role, p));
}

// ==========================================
// 2. PASSWORD HASHING & VERIFICATION (PBKDF2)
// ==========================================

export async function hashPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.pbkdf2(password, salt, 10000, 64, 'sha512', (err, derivedKey) => {
      if (err) return reject(err);
      resolve(`${salt}:${derivedKey.toString('hex')}`);
    });
  });
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const [salt, originalHash] = storedHash.split(':');
    if (!salt || !originalHash) return resolve(false);

    crypto.pbkdf2(password, salt, 10000, 64, 'sha512', (err, derivedKey) => {
      if (err) return reject(err);
      resolve(derivedKey.toString('hex') === originalHash);
    });
  });
}

// ==========================================
// 3. SECURE JWT TOKENS (HMAC-SHA256)
// ==========================================

function base64UrlEncode(str: string | Buffer): string {
  const base64 = Buffer.isBuffer(str) ? str.toString('base64') : Buffer.from(str).toString('base64');
  return base64.replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function base64UrlDecode(str: string): string {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) {
    base64 += '=';
  }
  return Buffer.from(base64, 'base64').toString('utf-8');
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET must be configured with at least 32 characters');
  }

  return secret;
}

export function signJwtToken(
  payload: Omit<JwtPayload, 'iat' | 'exp'>,
  secret: string = getJwtSecret(),
  expiresInSeconds: number = 86400 // 24 hours
): string {
  const header = { alg: 'HS256', typ: 'JWT' };
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: JwtPayload = {
    ...payload,
    iat: now,
    exp: now + expiresInSeconds,
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(fullPayload));
  const dataToSign = `${encodedHeader}.${encodedPayload}`;

  const signature = crypto
    .createHmac('sha256', secret)
    .update(dataToSign)
    .digest();
  const encodedSignature = base64UrlEncode(signature);

  return `${dataToSign}.${encodedSignature}`;
}

export function verifyJwtToken(
  token: string,
  secret: string = getJwtSecret()
): JwtPayload {
  if (!token || typeof token !== 'string') {
    throw new Error('Invalid JWT token');
  }

  const parts = token.split('.');
  if (parts.length !== 3 || parts.some((part) => !part)) {
    throw new Error('Invalid JWT format');
  }

  const [encodedHeader, encodedPayload, encodedSignature] = parts;

  let header: { alg?: string; typ?: string };
  let payload: JwtPayload;

  try {
    header = JSON.parse(base64UrlDecode(encodedHeader));
    payload = JSON.parse(base64UrlDecode(encodedPayload));
  } catch {
    throw new Error('Invalid JWT encoding');
  }

  if (!header || header.alg !== 'HS256' || header.typ !== 'JWT') {
    throw new Error('Unsupported JWT header');
  }

  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest();

  let actualSignature: Buffer;

  try {
    actualSignature = Buffer.from(
      encodedSignature.replace(/-/g, '+').replace(/_/g, '/'),
      'base64'
    );
  } catch {
    throw new Error('Invalid JWT signature encoding');
  }

  if (
    actualSignature.length !== expectedSignature.length ||
    !crypto.timingSafeEqual(actualSignature, expectedSignature)
  ) {
    throw new Error('Invalid JWT signature');
  }

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('Invalid JWT payload');
  }

  if (
    typeof payload.sub !== 'string' ||
    !payload.sub.trim() ||
    typeof payload.phone !== 'string' ||
    !payload.phone.trim()
  ) {
    throw new Error('Invalid JWT identity claims');
  }

  if (
    payload.sessionVersion !== undefined &&
    (!Number.isInteger(payload.sessionVersion) || payload.sessionVersion < 0)
  ) {
    throw new Error('Invalid JWT session version');
  }

  const validRoles = Object.values(UserRole);
  if (!validRoles.includes(payload.role)) {
    throw new Error('Invalid JWT role');
  }

  const now = Math.floor(Date.now() / 1000);

  if (!Number.isInteger(payload.iat) || !Number.isInteger(payload.exp)) {
    throw new Error('JWT issued-at and expiration claims are required');
  }

  if (payload.iat! > now + 60) {
    throw new Error('JWT issued in the future');
  }

  if (payload.exp! <= now) {
    throw new Error('JWT token has expired');
  }

  if (payload.exp! <= payload.iat!) {
    throw new Error('Invalid JWT expiration interval');
  }

  if (payload.exp! - payload.iat! > 86400) {
    throw new Error('JWT lifetime exceeds the permitted maximum');
  }

  return payload;
}
