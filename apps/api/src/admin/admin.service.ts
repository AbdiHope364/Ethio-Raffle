import { Injectable, BadRequestException } from '@nestjs/common';
import { prisma } from '@raffle/database';

@Injectable()
export class AdminService {
  async getDashboardStats() {
    const now = new Date();

    const [
      totalUsers,
      totalSellers,
      verifiedSellers,
      activeRaffles,
      ticketsSold,
      salesAggregate,
      taxAggregate,
      pendingClaims,
      upcomingDraws,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.seller.count(),
      prisma.seller.count({ where: { status: 'APPROVED' } }),
      prisma.raffle.count({ where: { status: 'ACTIVE' } }),
      prisma.ticket.count({
        where: { status: { in: ['CONFIRMED', 'WINNER'] } },
      }),
      prisma.purchaseOrder.aggregate({
        where: { status: 'PAID' },
        _sum: { totalAmount: true },
      }),
      prisma.taxLedger.aggregate({
        _sum: { vatAmount: true },
      }),
      prisma.redemption.count({
        where: {
          deliveryStatus: {
            in: ['PENDING_SELECTION', 'QR_GENERATED', 'DISPUTED'],
          },
        },
      }),
      prisma.raffle.count({
        where: {
          drawDate: { gte: now },
          status: {
            in: [
              'OPEN',
              'PUBLISHED',
              'SALES_CLOSED',
              'SNAPSHOT_LOCKED',
              'DRAW_PENDING',
            ],
          },
        },
      }),
    ]);

    return {
      totalUsers,
      totalSellers,
      verifiedSellers,
      activeRaffles,
      ticketsSold,
      totalSales: salesAggregate._sum.totalAmount ?? 0,
      platformRevenue: null,
      platformRevenueAvailable: false,
      applicableTax: taxAggregate._sum.vatAmount ?? 0,
      pendingClaims,
      upcomingDraws,
      timestamp: new Date(),
    };
  }

  async getReport(reportType: string) {
    switch (reportType.toUpperCase()) {
      case 'SALES':
        return this.getSalesReport();
      case 'SELLER':
        return this.getSellerReport();
      case 'RAFFLE':
        return this.getRaffleReport();
      case 'PAYMENT':
        return this.getPaymentReport();
      case 'TAX':
        return this.getTaxReport();
      case 'PLATFORM-REVENUE':
      case 'PLATFORM_REVENUE':
        return this.getPlatformRevenueReport();
      case 'WINNER':
        return this.getWinnerReport();
      case 'DRAW':
        return this.getDrawReport();
      default:
        throw new BadRequestException(
          `Invalid report type '${reportType}'. Supported: sales, seller, raffle, payment, tax, platform-revenue, winner, draw`,
        );
    }
  }

  private async getSalesReport() {
    const [totalTicketsSold, revenueAgg, recentPurchases] =
      await Promise.all([
        prisma.ticket.count({
          where: { status: { in: ['CONFIRMED', 'WINNER'] } },
        }),
        prisma.purchaseOrder.aggregate({
          where: { status: 'PAID' },
          _sum: { totalAmount: true },
        }),
        prisma.purchaseOrder.findMany({
          take: 20,
          orderBy: { createdAt: 'desc' },
          include: {
            user: {
              select: { id: true, fullName: true, phone: true },
            },
            raffle: {
              select: { id: true, title: true },
            },
            paymentAttempts: {
              orderBy: { createdAt: 'desc' },
              take: 1,
            },
          },
        }),
      ]);

    return {
      reportType: 'SALES_REPORT',
      totalTicketsSold,
      totalSalesVolume: revenueAgg._sum.totalAmount ?? 0,
      recentPurchases,
    };
  }

  private async getSellerReport() {
    const sellers = await prisma.seller.findMany({
      include: {
        user: {
          select: { id: true, fullName: true, phone: true },
        },
        raffles: {
          select: {
            id: true,
            title: true,
            status: true,
            soldTickets: true,
          },
        },
      },
    });

    return {
      reportType: 'SELLER_REPORT',
      totalSellers: sellers.length,
      sellers,
    };
  }

  private async getRaffleReport() {
    const raffles = await prisma.raffle.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        seller: {
          select: { id: true, businessName: true, status: true },
        },
      },
    });

    return {
      reportType: 'RAFFLE_REPORT',
      totalRaffles: raffles.length,
      raffles,
    };
  }

  private async getPaymentReport() {
    const [recentPayments, statusCounts, providerCounts] =
      await Promise.all([
        prisma.paymentAttempt.findMany({
          take: 50,
          orderBy: { createdAt: 'desc' },
          include: {
            purchaseOrder: {
              include: {
                raffle: {
                  select: { id: true, title: true },
                },
              },
            },
          },
        }),
        prisma.paymentAttempt.groupBy({
          by: ['status'],
          _count: { _all: true },
        }),
        prisma.paymentAttempt.groupBy({
          by: ['provider'],
          _count: { _all: true },
        }),
      ]);

    return {
      reportType: 'PAYMENT_REPORT',
      statusCounts,
      providerCounts,
      recentPayments,
    };
  }

  private async getTaxReport() {
    const taxTransactions = await prisma.taxLedger.findMany({
      orderBy: { createdAt: 'desc' },
    });

    const totalTaxableRevenue = taxTransactions.reduce(
      (total, entry) => total + entry.ticketPrice,
      0,
    );

    const totalVatCollected = taxTransactions.reduce(
      (total, entry) => total + entry.vatAmount,
      0,
    );

    return {
      reportType: 'TAX_REPORT',
      vatRatePercent: 15,
      totalTaxableRevenue,
      totalVatTaxCollected: totalVatCollected,
      taxTransactions,
    };
  }

  private async getPlatformRevenueReport() {
    return {
      reportType: 'PLATFORM_REVENUE_REPORT',
      available: false,
      totalPlatformRevenue: null,
      feeEntries: [],
      message:
        'Platform fee transactions are not currently stored in a dedicated database model.',
    };
  }

  private async getWinnerReport() {
    const winners = await prisma.raffle.findMany({
      where: { winnerUserId: { not: null } },
      orderBy: { drawnAt: 'desc' },
      include: {
        winnerUser: {
          select: { id: true, fullName: true, phone: true },
        },
        tickets: {
          where: { status: 'WINNER' },
        },
        redemption: true,
      },
    });

    return {
      reportType: 'WINNER_REPORT',
      totalWinners: winners.length,
      winners,
    };
  }

  private async getDrawReport() {
    const [snapshots, audits] = await Promise.all([
      prisma.drawSnapshot.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          raffle: {
            select: { id: true, title: true, status: true },
          },
        },
      }),
      prisma.drawAudit.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          raffle: {
            select: { id: true, title: true, status: true },
          },
        },
      }),
    ]);

    return {
      reportType: 'DRAW_REPORT',
      totalSnapshots: snapshots.length,
      totalDrawAudits: audits.length,
      snapshots,
      audits,
    };
  }
}
