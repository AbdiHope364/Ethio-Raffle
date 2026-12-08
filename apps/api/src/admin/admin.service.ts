import { Injectable, BadRequestException } from '@nestjs/common';
import { prisma } from '@ethioluck/database';

@Injectable()
export class AdminService {
  /**
   * Executive Dashboard Statistics
   */
  async getDashboardStats() {
    const totalUsers = await prisma.user.count();
    const totalSellers = await prisma.sellerProfile.count();
    const verifiedSellers = await prisma.sellerProfile.count({
      where: { status: 'APPROVED' as any },
    });

    const activeRaffles = await prisma.raffle.count({
      where: { status: 'ACTIVE' as any },
    });

    const ticketsSold = await prisma.ticket.count({
      where: { status: { in: ['SOLD' as any, 'WINNER' as any] } },
    });

    const totalSalesAggregate = await prisma.ticket.aggregate({
      where: { status: { in: ['SOLD' as any, 'WINNER' as any] } },
      _sum: { price: true },
    });
    const totalSales = totalSalesAggregate._sum.price || 0.0;

    const platformFeesAggregate = await prisma.platformFee.aggregate({
      _sum: { amount: true },
    });
    const platformRevenue = platformFeesAggregate._sum.amount || 0.0;

    const taxTransactionsAggregate = await prisma.taxTransaction.aggregate({
      _sum: { taxAmount: true },
    });
    const applicableTax = taxTransactionsAggregate._sum.taxAmount || 0.0;

    const pendingClaims = await prisma.prizeClaim.count({
      where: { status: { in: ['UNCLAIMED' as any, 'PENDING_VERIFICATION' as any] } },
    });

    const upcomingDraws = await prisma.draw.count({
      where: { status: { in: ['SCHEDULED' as any, 'COMMITTED' as any] } },
    });

    return {
      totalUsers,
      totalSellers,
      verifiedSellers,
      activeRaffles,
      ticketsSold,
      totalSales,
      platformRevenue,
      applicableTax,
      pendingClaims,
      upcomingDraws,
      timestamp: new Date(),
    };
  }

  /**
   * System Reports Generator (Sales, Seller, Raffle, Payment, Tax, Platform Revenue, Winner, Draw)
   */
  async getReport(reportType: string) {
    const typeUpper = reportType.toUpperCase();

    switch (typeUpper) {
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
    const totalTicketsSold = await prisma.ticket.count({ where: { status: 'SOLD' as any } });
    const revenueAgg = await prisma.ticket.aggregate({
      where: { status: 'SOLD' as any },
      _sum: { price: true },
    });

    const recentPurchases = await prisma.ticket.findMany({
      take: 20,
      orderBy: { purchasedAt: 'desc' },
      include: {
        buyer: { select: { id: true, name: true, phone: true } },
        raffle: { select: { id: true, title: true } },
      },
    });

    return {
      reportType: 'SALES_REPORT',
      totalTicketsSold,
      totalSalesVolume: revenueAgg._sum.price || 0.0,
      recentPurchases,
    };
  }

  private async getSellerReport() {
    const sellers = await prisma.sellerProfile.findMany({
      include: {
        user: { select: { id: true, name: true, phone: true, email: true } },
        business: true,
        raffles: { select: { id: true, title: true, status: true, soldTickets: true } },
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
        sellerProfile: { select: { businessName: true } },
        prizes: true,
      },
    });

    return {
      reportType: 'RAFFLE_REPORT',
      totalRaffles: raffles.length,
      raffles,
    };
  }

  private async getPaymentReport() {
    const payments = await prisma.payment.findMany({
      take: 50,
      orderBy: { createdAt: 'desc' },
      include: { attempts: { take: 1 } },
    });

    const statusCounts = await prisma.payment.groupBy({
      by: ['status'],
      _count: true,
    });

    const providerCounts = await prisma.payment.groupBy({
      by: ['provider'],
      _count: true,
    });

    return {
      reportType: 'PAYMENT_REPORT',
      statusCounts,
      providerCounts,
      recentPayments: payments,
    };
  }

  private async getTaxReport() {
    const taxTxs = await prisma.taxTransaction.findMany({
      orderBy: { createdAt: 'desc' },
      include: { raffle: { select: { title: true } } },
    });

    const totalTaxable = taxTxs.reduce((acc, t) => acc + t.taxableAmount, 0);
    const totalTaxCollected = taxTxs.reduce((acc, t) => acc + t.taxAmount, 0);

    return {
      reportType: 'TAX_REPORT',
      vatRatePercent: 15.0,
      totalTaxableRevenue: totalTaxable,
      totalVatTaxCollected: totalTaxCollected,
      taxTransactions: taxTxs,
    };
  }

  private async getPlatformRevenueReport() {
    const fees = await prisma.platformFee.findMany({
      orderBy: { createdAt: 'desc' },
      include: { raffle: { select: { title: true } } },
    });

    const totalPlatformRevenue = fees.reduce((acc, f) => acc + f.amount, 0);

    return {
      reportType: 'PLATFORM_REVENUE_REPORT',
      totalPlatformRevenue,
      feeEntries: fees,
    };
  }

  private async getWinnerReport() {
    const winners = await prisma.winner.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, phone: true } },
        prize: true,
        ticket: { include: { raffle: true } },
        claim: { include: { payout: true } },
      },
    });

    return {
      reportType: 'WINNER_REPORT',
      totalWinners: winners.length,
      winners,
    };
  }

  private async getDrawReport() {
    const draws = await prisma.draw.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        raffle: { select: { id: true, title: true } },
        commitment: true,
        snapshot: true,
        result: true,
      },
    });

    return {
      reportType: 'DRAW_REPORT',
      totalDraws: draws.length,
      draws,
    };
  }
}
