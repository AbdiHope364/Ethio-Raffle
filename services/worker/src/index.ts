import { prisma } from '@ethioluck/database';
import { ReservationStatus } from '@ethioluck/types';
import { sleep } from '@ethioluck/utils';

async function sweepExpiredReservations() {
  try {
    const now = new Date();
    const expired = await prisma.ticketReservation.updateMany({
      where: {
        status: ReservationStatus.PENDING as any,
        expiresAt: { lte: now },
      },
      data: {
        status: ReservationStatus.EXPIRED as any,
      },
    });

    if (expired.count > 0) {
      console.log(`[Worker Janitor] Released ${expired.count} expired ticket reservation(s) back to active available pool.`);
    }
  } catch (err: any) {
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

    await sleep(5000);
  }
}

if (require.main === module) {
  startWorker().catch((err) => {
    console.error('[Worker Service Fatal Error]:', err);
    process.exit(1);
  });
}
