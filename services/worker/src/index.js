"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = require("@ethioluck/database");
const types_1 = require("@ethioluck/types");
const utils_1 = require("@ethioluck/utils");
async function sweepExpiredReservations() {
    try {
        const now = new Date();
        const expired = await database_1.prisma.ticketReservation.updateMany({
            where: {
                status: types_1.ReservationStatus.PENDING,
                expiresAt: { lte: now },
            },
            data: {
                status: types_1.ReservationStatus.EXPIRED,
            },
        });
        if (expired.count > 0) {
            console.log(`[Worker Janitor] Released ${expired.count} expired ticket reservation(s) back to active available pool.`);
        }
    }
    catch (err) {
        // Database might be connecting or migrating during bootstrap
        if (!err.message?.includes("Can't reach database server")) {
            console.error('[Worker Janitor Error]:', err.message);
        }
    }
}
async function startWorker() {
    console.log('[Worker Service] EthioLuck Background Task Worker started...');
    let ticks = 0;
    while (true) {
        ticks++;
        // Run expiration cleanup every 5 seconds (2.5 ticks)
        await sweepExpiredReservations();
        if (ticks % 30 === 0) {
            console.log(`[Worker Service] Background jobs heartbeat (${ticks} ticks). Everything healthy.`);
        }
        await (0, utils_1.sleep)(5000);
    }
}
if (require.main === module) {
    startWorker().catch((err) => {
        console.error('[Worker Service Fatal Error]:', err);
        process.exit(1);
    });
}
//# sourceMappingURL=index.js.map