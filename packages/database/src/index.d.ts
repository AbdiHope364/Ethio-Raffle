import { PrismaClient } from '@prisma/client';
export declare const prisma: PrismaClient<import("@prisma/client").Prisma.PrismaClientOptions, never, import("@prisma/client/runtime/library").DefaultArgs>;
export declare function dbConnectCheck(): Promise<{
    connected: boolean;
    message: string;
}>;
export * from '@prisma/client';
//# sourceMappingURL=index.d.ts.map