import { UserRole, Permission, JwtPayload } from '@ethioluck/types';
export declare const ROLE_PERMISSIONS: Record<UserRole, Permission[]>;
export declare function hasPermission(role: UserRole, permission: Permission): boolean;
export declare function hasAnyPermission(role: UserRole, permissions: Permission[]): boolean;
export declare function hasAllPermissions(role: UserRole, permissions: Permission[]): boolean;
export declare function hashPassword(password: string): Promise<string>;
export declare function verifyPassword(password: string, storedHash: string): Promise<boolean>;
export declare function signJwtToken(payload: Omit<JwtPayload, 'iat' | 'exp'>, secret?: string, expiresInSeconds?: number): string;
export declare function verifyJwtToken(token: string, secret?: string): JwtPayload;
//# sourceMappingURL=index.d.ts.map