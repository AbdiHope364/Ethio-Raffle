import { prisma } from '@raffle/database';
import { sleep } from '@raffle/utils';

async function sweepExpiredReservations() {
  try {
    const now = new Date();

    const expiredOrders = await prisma.purchaseOrder.findMany({
      where: {
        status: 'PENDING',
        expiresAt: { lt: now },
      },
      select: { id: true },
    });

    if (expiredOrders.length === 0) return;

    const orderIds = expiredOrders.map((order) => order.id);

    await prisma.$transaction([
      prisma.purchaseOrder.updateMany({
        where: {
          id: { in: orderIds },
          status: 'PENDING',
          expiresAt: { lt: now },
        },
        data: { status: 'EXPIRED' },
      }),
      prisma.paymentAttempt.updateMany({
        where: {
          purchaseOrderId: { in: orderIds },
          status: 'PENDING',
        },
        data: { status: 'FAILED' },
      }),
    ]);

    console.log(
      `[Worker Janitor] Processed ${expiredOrders.length} expired order(s).`
    );
  } catch (err: any) {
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
    await sweepExpiredReservations();

    if (ticks % 30 === 0) {
      console.log(
        `[Worker Service] Background jobs heartbeat (${ticks} ticks).`
      );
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
