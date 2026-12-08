"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ROLE_PERMISSIONS = void 0;
exports.hasPermission = hasPermission;
exports.hasAnyPermission = hasAnyPermission;
exports.hasAllPermissions = hasAllPermissions;
exports.hashPassword = hashPassword;
exports.verifyPassword = verifyPassword;
exports.signJwtToken = signJwtToken;
exports.verifyJwtToken = verifyJwtToken;
const crypto_1 = __importDefault(require("crypto"));
const types_1 = require("@ethioluck/types");
// ==========================================
// 1. ROLE TO PERMISSION MAPPINGS
// ==========================================
exports.ROLE_PERMISSIONS = {
    [types_1.UserRole.SUPER_ADMIN]: Object.values(types_1.Permission),
    [types_1.UserRole.ADMIN]: [
        types_1.Permission.CREATE_RAFFLE,
        types_1.Permission.VIEW_OWN_RAFFLE,
        types_1.Permission.VIEW_OWN_SALES,
        types_1.Permission.APPROVE_RAFFLE,
        types_1.Permission.APPROVE_SELLER,
        types_1.Permission.MANAGE_USERS,
        types_1.Permission.MANAGE_FINANCE,
        types_1.Permission.VERIFY_KYC,
        types_1.Permission.PROCESS_PAYOUT,
        types_1.Permission.RUN_DRAW,
        types_1.Permission.PURCHASE_TICKET,
        types_1.Permission.CLAIM_PRIZE,
    ],
    [types_1.UserRole.FINANCE_ADMIN]: [
        types_1.Permission.MANAGE_FINANCE,
        types_1.Permission.PROCESS_PAYOUT,
        types_1.Permission.VIEW_OWN_SALES,
    ],
    [types_1.UserRole.KYC_ADMIN]: [
        types_1.Permission.VERIFY_KYC,
        types_1.Permission.APPROVE_SELLER,
        types_1.Permission.MANAGE_USERS,
    ],
    [types_1.UserRole.DRAW_ADMIN]: [
        types_1.Permission.RUN_DRAW,
        types_1.Permission.APPROVE_RAFFLE,
        types_1.Permission.VIEW_OWN_RAFFLE,
    ],
    [types_1.UserRole.SELLER]: [
        types_1.Permission.CREATE_RAFFLE,
        types_1.Permission.VIEW_OWN_RAFFLE,
        types_1.Permission.VIEW_OWN_SALES,
        // Explicitly NO: APPROVE_RAFFLE, APPROVE_SELLER, RUN_DRAW
    ],
    [types_1.UserRole.BUYER]: [
        types_1.Permission.PURCHASE_TICKET,
        types_1.Permission.CLAIM_PRIZE,
    ],
    [types_1.UserRole.AGENT]: [
        types_1.Permission.ISSUE_AGENT_TICKET,
        types_1.Permission.PURCHASE_TICKET,
        types_1.Permission.VIEW_OWN_SALES,
    ],
};
function hasPermission(role, permission) {
    const allowed = exports.ROLE_PERMISSIONS[role] || [];
    return allowed.includes(permission);
}
function hasAnyPermission(role, permissions) {
    return permissions.some((p) => hasPermission(role, p));
}
function hasAllPermissions(role, permissions) {
    return permissions.every((p) => hasPermission(role, p));
}
// ==========================================
// 2. PASSWORD HASHING & VERIFICATION (PBKDF2)
// ==========================================
async function hashPassword(password) {
    return new Promise((resolve, reject) => {
        const salt = crypto_1.default.randomBytes(16).toString('hex');
        crypto_1.default.pbkdf2(password, salt, 10000, 64, 'sha512', (err, derivedKey) => {
            if (err)
                return reject(err);
            resolve(`${salt}:${derivedKey.toString('hex')}`);
        });
    });
}
async function verifyPassword(password, storedHash) {
    return new Promise((resolve, reject) => {
        const [salt, originalHash] = storedHash.split(':');
        if (!salt || !originalHash)
            return resolve(false);
        crypto_1.default.pbkdf2(password, salt, 10000, 64, 'sha512', (err, derivedKey) => {
            if (err)
                return reject(err);
            resolve(derivedKey.toString('hex') === originalHash);
        });
    });
}
// ==========================================
// 3. SECURE JWT TOKENS (HMAC-SHA256)
// ==========================================
function base64UrlEncode(str) {
    const base64 = Buffer.isBuffer(str) ? str.toString('base64') : Buffer.from(str).toString('base64');
    return base64.replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}
function base64UrlDecode(str) {
    let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) {
        base64 += '=';
    }
    return Buffer.from(base64, 'base64').toString('utf-8');
}
function signJwtToken(payload, secret = process.env.JWT_SECRET || 'ethioluck-super-secret-jwt-key-2026', expiresInSeconds = 86400 // 24 hours
) {
    const header = { alg: 'HS256', typ: 'JWT' };
    const now = Math.floor(Date.now() / 1000);
    const fullPayload = {
        ...payload,
        iat: now,
        exp: now + expiresInSeconds,
    };
    const encodedHeader = base64UrlEncode(JSON.stringify(header));
    const encodedPayload = base64UrlEncode(JSON.stringify(fullPayload));
    const dataToSign = `${encodedHeader}.${encodedPayload}`;
    const signature = crypto_1.default
        .createHmac('sha256', secret)
        .update(dataToSign)
        .digest();
    const encodedSignature = base64UrlEncode(signature);
    return `${dataToSign}.${encodedSignature}`;
}
function verifyJwtToken(token, secret = process.env.JWT_SECRET || 'ethioluck-super-secret-jwt-key-2026') {
    const parts = token.split('.');
    if (parts.length !== 3) {
        throw new Error('Invalid JWT format');
    }
    const [encodedHeader, encodedPayload, encodedSignature] = parts;
    const dataToSign = `${encodedHeader}.${encodedPayload}`;
    const expectedSignature = base64UrlEncode(crypto_1.default.createHmac('sha256', secret).update(dataToSign).digest());
    if (encodedSignature !== expectedSignature) {
        throw new Error('Invalid JWT signature');
    }
    const payloadStr = base64UrlDecode(encodedPayload);
    const payload = JSON.parse(payloadStr);
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) {
        throw new Error('JWT token has expired');
    }
    return payload;
}
//# sourceMappingURL=index.js.map