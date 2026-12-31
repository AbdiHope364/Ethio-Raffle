import { Injectable, BadRequestException } from '@nestjs/common';
import { prisma } from '@raffle/database';

@Injectable()
export class AdminService {
  private parsePagination(query: Record<string, string>) {
    const page = Math.max(1, Number.parseInt(query.page || '1', 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit || '20', 10) || 20));
    return { page, limit, skip: (page - 1) * limit };
  }

  async getCustomers(query: Record<string, string>) {
    const { page, limit, skip } = this.parsePagination(query);
    const search = query.search?.trim();
    const status = query.status?.trim();
    const kycStatus = query.kycStatus?.trim();
    const where: any = {
      role: 'CUSTOMER',
      ...(status ? { status } : {}),
      ...(kycStatus ? { kycStatus } : {}),
      ...(search
        ? {
            OR: [
              { fullName: { contains: search, mode: 'insensitive' } },
              { phone: { contains: search } },
              { nationalId: { contains: search } },
            ],
          }
        : {}),
    };
    const [items, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          fullName: true,
          phone: true,
          isVerified: true,
          kycStatus: true,
          status: true,
          createdAt: true,
          _count: {
            select: { tickets: true, purchaseOrders: true },
          },
        },
      }),
      prisma.user.count({ where }),
    ]);
    return { success: true, data: { items, total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async updateCustomerStatus(
    id: string,
    status: 'ACTIVE' | 'SUSPENDED',
    reason: string | undefined,
    actorId: string,
  ) {
    if (!['ACTIVE', 'SUSPENDED'].includes(status)) {
      throw new BadRequestException('Invalid customer status');
    }
    const before = await prisma.user.findUnique({
      where: { id },
      select: { id: true, role: true, status: true },
    });
    if (!before || before.role !== 'CUSTOMER') {
      throw new BadRequestException('Customer not found');
    }
    const updated = await prisma.user.update({
      where: { id },
      data: { status },
    });
    await prisma.auditLog.create({
      data: {
        actorId,
        actorType: 'ADMIN',
        action: status === 'SUSPENDED' ? 'USER_SUSPENDED' : 'USER_REACTIVATED',
        entityType: 'USER',
        entityId: id,
        beforeState: JSON.stringify(before),
        afterState: JSON.stringify({ id, status, reason: reason || null }),
      },
    });
    return { success: true, data: { id: updated.id, status: updated.status } };
  }

  async getAgents(query: Record<string, string>) {
    const { page, limit, skip } = this.parsePagination(query);
    const search = query.search?.trim();
    const status = query.status?.trim();
    const where: any = {
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { fullName: { contains: search, mode: 'insensitive' } },
              { businessName: { contains: search, mode: 'insensitive' } },
              { user: { is: { phone: { contains: search } } } },
            ],
          }
        : {}),
    };
    const [items, total] = await Promise.all([
      prisma.agent.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, phone: true, isVerified: true, status: true } },
          _count: { select: { soldTickets: true, ledgerEntries: true } },
        },
      }),
      prisma.agent.count({ where }),
    ]);
    return { success: true, data: { items, total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async updateAgentStatus(
    id: string,
    status: 'ACTIVE' | 'SUSPENDED' | 'REVOKED',
    reason: string | undefined,
    actorId: string,
  ) {
    if (!['ACTIVE', 'SUSPENDED', 'REVOKED'].includes(status)) {
      throw new BadRequestException('Invalid agent status');
    }
    const before = await prisma.agent.findUnique({ where: { id } });
    if (!before) throw new BadRequestException('Agent not found');
    const updated = await prisma.agent.update({ where: { id }, data: { status } });
    await prisma.auditLog.create({
      data: {
        actorId,
        actorType: 'ADMIN',
        action: 'AGENT_STATUS_CHANGED',
        entityType: 'AGENT',
        entityId: id,
        beforeState: JSON.stringify({ status: before.status }),
        afterState: JSON.stringify({ status, reason: reason || null }),
      },
    });
    return { success: true, data: updated };
  }

  async getTeam(query: Record<string, string>) {
    const { page, limit, skip } = this.parsePagination(query);
    const adminRoles = ['SUPER_ADMIN', 'ADMIN', 'FINANCE_ADMIN', 'KYC_ADMIN', 'DRAW_ADMIN', 'COMPLIANCE_ADMIN', 'SUPPORT_ADMIN', 'AUDITOR'];
    const search = query.search?.trim();
    const where: any = {
      role: { in: adminRoles },
      ...(search
        ? {
            OR: [
              { fullName: { contains: search, mode: 'insensitive' } },
              { phone: { contains: search } },
            ],
          }
        : {}),
    };
    const [items, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          fullName: true,
          phone: true,
          role: true,
          roleObj: { select: { id: true, name: true, description: true } },
          status: true,
          isVerified: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.user.count({ where }),
    ]);
    return { success: true, data: { items, total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async updateTeamRole(id: string, role: string, actorId: string) {
    if (id === actorId) throw new BadRequestException('Administrators cannot change their own role');
    const allowed = ['SUPER_ADMIN', 'ADMIN', 'FINANCE_ADMIN', 'KYC_ADMIN', 'DRAW_ADMIN', 'COMPLIANCE_ADMIN', 'SUPPORT_ADMIN', 'AUDITOR'];
    if (!allowed.includes(role)) throw new BadRequestException('Invalid administrator role');
    const before = await prisma.user.findUnique({ where: { id }, select: { id: true, role: true, status: true } });
    if (!before || !allowed.includes(before.role)) throw new BadRequestException('Administrator not found');
    const roleObj = await prisma.role.findUnique({ where: { name: role } });
    const updated = await prisma.user.update({
      where: { id },
      data: { role, roleId: roleObj?.id || null },
    });
    await prisma.auditLog.create({
      data: {
        actorId,
        actorType: 'ADMIN',
        action: 'ADMIN_ROLE_CHANGED',
        entityType: 'USER',
        entityId: id,
        beforeState: JSON.stringify(before),
        afterState: JSON.stringify({ role, status: updated.status }),
      },
    });
    return { success: true, data: { id: updated.id, role: updated.role } };
  }

  async getRoles() {
    const roles = await prisma.role.findMany({
      orderBy: { name: 'asc' },
      include: {
        permissions: {
          include: { permission: { select: { id: true, key: true, description: true } } },
        },
      },
    });
    return { success: true, data: roles };
  }

  async getAuditLogs(query: Record<string, string>) {
    const { page, limit, skip } = this.parsePagination(query);
    const action = query.action?.trim();
    const entityType = query.entityType?.trim();
    const where: any = {
      ...(action ? { action: { contains: action, mode: 'insensitive' } } : {}),
      ...(entityType ? { entityType } : {}),
    };
    const [items, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.auditLog.count({ where }),
    ]);
    return { success: true, data: { items, total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async getRiskAlerts(query: Record<string, string>) {
    const { page, limit, skip } = this.parsePagination(query);
    const resolved = query.resolved?.trim();
    const riskLevel = query.riskLevel?.trim();
    const where: any = {
      ...(resolved === 'true' ? { isResolved: true } : {}),
      ...(resolved === 'false' ? { isResolved: false } : {}),
      ...(riskLevel ? { riskLevel } : {}),
    };
    const [items, total] = await Promise.all([
      prisma.riskEvent.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.riskEvent.count({ where }),
    ]);
    return { success: true, data: { items, total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async resolveRiskAlert(id: string, resolution: string | undefined, actorId: string) {
    const before = await prisma.riskEvent.findUnique({ where: { id } });
    if (!before) throw new BadRequestException('Risk alert not found');
    let existingDetails: Record<string, unknown> = {};
    if (before.details) {
      try {
        const parsed = JSON.parse(before.details);
        if (parsed && typeof parsed === 'object') existingDetails = parsed as Record<string, unknown>;
      } catch {
        existingDetails = {};
      }
    }
    const updated = await prisma.riskEvent.update({
      where: { id },
      data: { isResolved: true, details: JSON.stringify({ ...existingDetails, resolution: resolution || null, resolvedBy: actorId }) },
    });
    await prisma.auditLog.create({
      data: {
        actorId,
        actorType: 'ADMIN',
        action: 'RISK_ALERT_RESOLVED',
        entityType: 'RISK_EVENT',
        entityId: id,
        beforeState: JSON.stringify({ isResolved: before.isResolved }),
        afterState: JSON.stringify({ isResolved: true, resolution: resolution || null }),
      },
    });
    return { success: true, data: updated };
  }

  async getPrivacyRequests(query: Record<string, string>) {
    const { page, limit, skip } = this.parsePagination(query);
    const status = query.status?.trim();
    const where: any = status ? { status } : {};
    const [items, total] = await Promise.all([
      prisma.dataSubjectRequest.findMany({
        where,
        skip,
        take: limit,
        orderBy: { submittedAt: 'desc' },
        include: { user: { select: { id: true, fullName: true, phone: true } } },
      }),
      prisma.dataSubjectRequest.count({ where }),
    ]);
    return { success: true, data: { items, total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async updatePrivacyRequest(
    id: string,
    status: 'IN_PROGRESS' | 'COMPLETED' | 'REJECTED',
    resolutionNotes: string | undefined,
    actorId: string,
  ) {
    if (!['IN_PROGRESS', 'COMPLETED', 'REJECTED'].includes(status)) {
      throw new BadRequestException('Invalid privacy request status');
    }
    const before = await prisma.dataSubjectRequest.findUnique({ where: { id } });
    if (!before) throw new BadRequestException('Privacy request not found');
    const updated = await prisma.dataSubjectRequest.update({
      where: { id },
      data: {
        status,
        resolutionNotes: resolutionNotes || null,
        resolvedAt: status === 'COMPLETED' || status === 'REJECTED' ? new Date() : null,
      },
    });
    await prisma.auditLog.create({
      data: {
        actorId,
        actorType: 'ADMIN',
        action: 'PRIVACY_REQUEST_UPDATED',
        entityType: 'DATA_SUBJECT_REQUEST',
        entityId: id,
        beforeState: JSON.stringify({ status: before.status }),
        afterState: JSON.stringify({ status, resolutionNotes: resolutionNotes || null }),
      },
    });
    return { success: true, data: updated };
  }

  async getNotifications(query: Record<string, string>) {
    const { page, limit, skip } = this.parsePagination(query);
    const unread = query.unread?.trim();
    const type = query.type?.trim();
    const where: any = {
      ...(unread === 'true' ? { isRead: false } : {}),
      ...(type ? { type } : {}),
    };
    const [items, total] = await Promise.all([
      prisma.notification.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.notification.count({ where }),
    ]);
    return { success: true, data: { items, total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async getPayouts(query: Record<string, string>) {
    const { page, limit, skip } = this.parsePagination(query);
    const status = query.status?.trim();
    const where: any = status ? { status } : {};
    const [items, total] = await Promise.all([
      prisma.cashoutRequest.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { seller: { include: { user: { select: { id: true, fullName: true, phone: true } } } } },
      }),
      prisma.cashoutRequest.count({ where }),
    ]);
    return { success: true, data: { items, total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async getAgentWallets(query: Record<string, string>) {
    const { page, limit, skip } = this.parsePagination(query);
    const search = query.search?.trim();
    const where: any = search
      ? {
          OR: [
            { fullName: { contains: search, mode: 'insensitive' } },
            { businessName: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {};
    const [items, total] = await Promise.all([
      prisma.agent.findMany({
        where,
        skip,
        take: limit,
        orderBy: { updatedAt: 'desc' },
        include: {
          user: { select: { id: true, phone: true } },
          ledgerEntries: { take: 1, orderBy: { createdAt: 'desc' } },
        },
      }),
      prisma.agent.count({ where }),
    ]);
    return { success: true, data: { items, total, page, limit, totalPages: Math.ceil(total / limit) } };
  }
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
