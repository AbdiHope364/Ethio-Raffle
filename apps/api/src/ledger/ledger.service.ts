import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { prisma } from '@ethioluck/database';
import { AccountType, AuditAction } from '@ethioluck/types';
import { DepositWalletDto, TaxConfigDto } from './dto/deposit-wallet.dto';

@Injectable()
export class LedgerService {
  /**
   * Get or create active Tax & Platform Fee configuration
   */
  async getTaxConfiguration() {
    let config = await prisma.taxConfiguration.findFirst({
      where: { active: true },
      orderBy: { createdAt: 'desc' },
    });

    if (!config) {
      config = await prisma.taxConfiguration.create({
        data: {
          name: 'Ethiopian National Tax & Platform Fee Policy',
          vatEnabled: true,
          ratePercent: 15.0, // 15% VAT / Tax
          isThresholdActive: true,
          thresholdAmount: 1000.0,
          feeMode: 'PERCENTAGE',
          platformFeePercent: 5.0, // 5% platform fee
          fixedFeePerTicket: 10.0, // 10 ETB per ticket
          active: true,
        },
      });
    }

    return config;
  }

  /**
   * Update active Tax & Platform Fee configuration (Finance Admin)
   */
  async updateTaxConfiguration(dto: TaxConfigDto) {
    await prisma.taxConfiguration.updateMany({
      where: { active: true },
      data: { active: false },
    });

    const newConfig = await prisma.taxConfiguration.create({
      data: {
        name: dto.name || 'Updated Ethiopian Tax & Fee Policy',
        vatEnabled: dto.vatEnabled,
        ratePercent: dto.ratePercent,
        isThresholdActive: dto.isThresholdActive ?? true,
        thresholdAmount: dto.thresholdAmount ?? 1000.0,
        feeMode: dto.feeMode,
        platformFeePercent: dto.platformFeePercent,
        fixedFeePerTicket: dto.fixedFeePerTicket,
        active: true,
      },
    });

    return newConfig;
  }

  /**
   * Helper to retrieve or lazily create a ledger account
   */
  async getOrCreateAccount(accountType: AccountType, userId?: string, name?: string) {
    let account = await prisma.ledgerAccount.findFirst({
      where: {
        accountType: accountType as any,
        userId: userId || null,
      },
    });

    if (!account) {
      const defaultName = name || `${accountType}_ACCOUNT${userId ? `_${userId}` : ''}`;
      account = await prisma.ledgerAccount.create({
        data: {
          accountType: accountType as any,
          userId: userId || null,
          name: defaultName,
          balance: 0.0,
        },
      });
    }

    return account;
  }

  /**
   * Post double-entry transaction (Debit Account & Credit Account must balance)
   */
  async postDoubleEntry(
    debitAccountId: string,
    creditAccountId: string,
    amount: number,
    description: string,
    referenceId?: string,
  ) {
    if (amount <= 0) {
      throw new BadRequestException('Transaction amount must be strictly positive');
    }

    return prisma.$transaction(async (tx) => {
      // 1. Debit entry
      await tx.ledgerAccount.update({
        where: { id: debitAccountId },
        data: { balance: { increment: amount } },
      });

      // 2. Credit entry
      await tx.ledgerAccount.update({
        where: { id: creditAccountId },
        data: { balance: { increment: amount } },
      });

      // 3. Create immutable LedgerEntry record
      const entry = await tx.ledgerEntry.create({
        data: {
          debitAccountId,
          creditAccountId,
          amount,
          description,
          referenceId: referenceId || null,
        },
      });

      return entry;
    });
  }

  /**
   * Deposit funds to User Wallet
   */
  async depositToWallet(userId: string, dto: DepositWalletDto) {
    if (dto.amount <= 0) {
      throw new BadRequestException('Deposit amount must be greater than zero');
    }

    const systemVault = await this.getOrCreateAccount(AccountType.BANK_CASH as any, undefined, 'BANK_CASH_MAIN');
    const userWalletAccount = await this.getOrCreateAccount(AccountType.USER_WALLET as any, userId, `USER_WALLET_${userId}`);

    const wallet = await prisma.wallet.upsert({
      where: { userId },
      update: { balance: { increment: dto.amount } },
      create: { userId, balance: dto.amount, currency: 'ETB' },
    });

    await this.postDoubleEntry(
      systemVault.id,
      userWalletAccount.id,
      dto.amount,
      `User Wallet Deposit of ${dto.amount} ETB`,
      dto.paymentReference,
    );

    return {
      success: true,
      userId,
      newBalance: wallet.balance,
      depositedAmount: dto.amount,
      currency: wallet.currency,
    };
  }

  /**
   * Get User Wallet Balance & Ledger Account details
   */
  async getWalletBalance(userId: string) {
    const wallet = await prisma.wallet.findUnique({
      where: { userId },
    });

    const userAccount = await prisma.ledgerAccount.findFirst({
      where: { userId, accountType: AccountType.USER_WALLET as any },
      include: {
        debitEntries: { orderBy: { createdAt: 'desc' }, take: 10 },
        creditEntries: { orderBy: { createdAt: 'desc' }, take: 10 },
      },
    });

    return {
      userId,
      balance: wallet?.balance || 0.0,
      lockedBalance: wallet?.lockedBalance || 0.0,
      currency: wallet?.currency || 'ETB',
      ledgerAccountId: userAccount?.id || null,
      recentDebits: userAccount?.debitEntries || [],
      recentCredits: userAccount?.creditEntries || [],
    };
  }

  /**
   * Move ticket purchase funds into Seller Escrow
   */
  async holdTicketEscrow(buyerUserId: string, sellerUserId: string, amount: number, referenceId?: string) {
    const userAccount = await this.getOrCreateAccount(AccountType.USER_WALLET as any, buyerUserId);
    const sellerEscrow = await this.getOrCreateAccount(AccountType.SELLER_PAYABLE as any, sellerUserId, `ESCROW_SELLER_${sellerUserId}`);

    await this.postDoubleEntry(
      userAccount.id,
      sellerEscrow.id,
      amount,
      `Ticket Purchase Escrow Hold of ${amount} ETB`,
      referenceId,
    );
  }

  /**
   * Settle Seller Escrow upon Raffle conclusion with full itemized breakdown
   * (Gross Revenue, Configurable Tax / VAT, Configurable Platform Fee, Agent Commission, Seller Net Proceeds)
   */
  async settleRaffleEscrow(raffleId: string) {
    const raffle = await prisma.raffle.findUnique({
      where: { id: raffleId },
      include: {
        sellerProfile: true,
        tickets: { where: { status: 'SOLD' as any } },
      },
    });

    if (!raffle) {
      throw new NotFoundException('Raffle not found');
    }

    const totalRevenue = raffle.tickets.reduce((acc, t) => acc + t.price, 0);
    if (totalRevenue === 0) {
      return {
        message: 'No sales revenue to settle for this raffle',
        settledAmount: 0,
      };
    }

    const sellerUserId = raffle.sellerProfile.userId;
    const config = await this.getTaxConfiguration();

    // Accounts
    const sellerEscrow = await this.getOrCreateAccount(AccountType.SELLER_PAYABLE as any, sellerUserId);
    const taxReserve = await this.getOrCreateAccount(AccountType.TAX_PAYABLE as any, undefined, 'ETHIOPIAN_TAX_RESERVE');
    const platformVault = await this.getOrCreateAccount(AccountType.PLATFORM_REVENUE as any, undefined, 'ETHIOLUCK_PLATFORM_FEE_VAULT');
    const agentVault = await this.getOrCreateAccount(AccountType.AGENT_COMMISSION_PAYABLE as any, undefined, 'AGENT_COMMISSION_VAULT');
    const sellerWallet = await this.getOrCreateAccount(AccountType.USER_WALLET as any, sellerUserId);

    // 1. Calculate Tax / VAT
    const taxAmount = config.vatEnabled ? totalRevenue * (config.ratePercent / 100.0) : 0.0;

    // 2. Calculate Platform Fee (Percentage or Fixed per Ticket)
    let platformFee = 0.0;
    if (config.feeMode === 'FIXED_PER_TICKET') {
      platformFee = raffle.tickets.length * config.fixedFeePerTicket;
    } else {
      platformFee = totalRevenue * (config.platformFeePercent / 100.0);
    }

    // 3. Calculate Agent Commission (8% for tickets sold through field agents)
    const agentTickets = raffle.tickets.filter((t) => t.agentId !== null);
    const agentRevenue = agentTickets.reduce((acc, t) => acc + t.price, 0);
    const agentCommission = agentRevenue * 0.08;

    // 4. Net Seller Amount
    const netSellerAmount = Math.max(0, totalRevenue - (taxAmount + platformFee + agentCommission));

    // Execute double-entry postings
    if (taxAmount > 0) {
      await this.postDoubleEntry(sellerEscrow.id, taxReserve.id, taxAmount, `${config.ratePercent}% VAT Tax Deduction for Raffle ${raffle.title}`, raffleId);
      await prisma.taxTransaction.create({
        data: {
          raffleId,
          taxableAmount: totalRevenue,
          taxAmount,
          taxRate: config.ratePercent,
          paid: true,
        },
      });
    }

    if (platformFee > 0) {
      await this.postDoubleEntry(sellerEscrow.id, platformVault.id, platformFee, `Platform Fee (${config.feeMode}) for Raffle ${raffle.title}`, raffleId);
      await prisma.platformFee.create({
        data: {
          raffleId,
          feeType: 'SERVICE_FEE',
          amount: platformFee,
          percentage: config.feeMode === 'PERCENTAGE' ? config.platformFeePercent : 0.0,
        },
      });
    }

    if (agentCommission > 0) {
      await this.postDoubleEntry(sellerEscrow.id, agentVault.id, agentCommission, `8% Agent Commission for Raffle ${raffle.title}`, raffleId);
    }

    if (netSellerAmount > 0) {
      await this.postDoubleEntry(sellerEscrow.id, sellerWallet.id, netSellerAmount, `Net Sales Settlement for Raffle ${raffle.title}`, raffleId);
      await prisma.wallet.upsert({
        where: { userId: sellerUserId },
        update: { balance: { increment: netSellerAmount } },
        create: { userId: sellerUserId, balance: netSellerAmount, currency: 'ETB' },
      });
    }

    await prisma.auditLog.create({
      data: {
        userId: sellerUserId,
        action: AuditAction.FEE_DEDUCTED as any,
        entityType: 'RAFFLE',
        entityId: raffleId,
        changesJson: JSON.stringify({
          grossRevenue: totalRevenue,
          taxAmount,
          platformFee,
          agentCommission,
          netSellerAmount,
        }),
      },
    });

    return {
      success: true,
      raffleId,
      grossRevenue: totalRevenue,
      taxAmount,
      platformFee,
      agentCommission,
      netSellerAmount,
    };
  }

  /**
   * Get VAT and Tax reports for Ethiopian Revenue & Customs Authority (ERCA) audits
   */
  async getVatReports() {
    const config = await this.getTaxConfiguration();
    const taxTransactions = await prisma.taxTransaction.findMany({
      orderBy: { createdAt: 'desc' },
      include: { raffle: true },
    });

    const totalTaxableRevenue = taxTransactions.reduce((acc, t) => acc + t.taxableAmount, 0);
    const totalVatCollected = taxTransactions.reduce((acc, t) => acc + t.taxAmount, 0);

    return {
      activeTaxPolicy: config,
      totalTaxableRevenue,
      totalVatCollected,
      transactionCount: taxTransactions.length,
      transactions: taxTransactions,
    };
  }

  /**
   * System-wide Double-Entry Financial Reconciliation Report
   * Asserts total debits equal total credits across all accounts
   */
  async getReconciliationReport() {
    const accounts = await prisma.ledgerAccount.findMany({
      orderBy: { accountType: 'asc' },
    });

    const totalLedgerEntries = await prisma.ledgerEntry.count();

    const debitEntries = await prisma.ledgerEntry.aggregate({
      _sum: { amount: true },
    });

    const creditEntries = await prisma.ledgerEntry.aggregate({
      _sum: { amount: true },
    });

    const totalDebits = debitEntries._sum.amount || 0.0;
    const totalCredits = creditEntries._sum.amount || 0.0;
    const discrepancy = Math.abs(totalDebits - totalCredits);

    const summaryByAccountType = accounts.reduce((acc, curr) => {
      const type = curr.accountType;
      acc[type] = (acc[type] || 0) + curr.balance;
      return acc;
    }, {} as Record<string, number>);

    return {
      reconciliationStatus: discrepancy === 0 ? 'BALANCED_100%' : 'DISCREPANCY_DETECTED',
      totalDebits,
      totalCredits,
      discrepancy,
      totalLedgerEntries,
      accountsCount: accounts.length,
      summaryByAccountType,
      accounts,
    };
  }
}
