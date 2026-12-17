import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { prisma } from '@raffle/database';
import { DepositWalletDto, TaxConfigDto } from './dto/deposit-wallet.dto';

@Injectable()
export class LedgerService {
  /**
   * Tax configuration is not persisted in the current Prisma schema.
   * Do not invent or apply a prize-tax policy.
   */
  async getTaxConfiguration(): Promise<never> {
    throw new BadRequestException(
      'Tax configuration is not available in the current database schema.',
    );
  }

  async updateTaxConfiguration(_dto: TaxConfigDto): Promise<never> {
    throw new BadRequestException(
      'Tax configuration cannot be updated until a persistent tax policy model is implemented.',
    );
  }

  /**
   * Wallet deposits must originate from a verified payment provider event.
   * This endpoint cannot credit balances directly.
   */
  async depositToWallet(
    _userId: string,
    _dto: DepositWalletDto,
  ): Promise<never> {
    throw new BadRequestException(
      'Direct wallet deposits are disabled. Wallets can only be credited through verified payment processing.',
    );
  }

  /**
   * Read the wallet balance stored on the User record.
   * Per-user ledger statements are not supported by the current schema.
   */
  async getWalletBalance(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, walletBalance: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      userId: user.id,
      balance: user.walletBalance,
      lockedBalance: 0,
      currency: 'ETB',
      ledgerAccountId: null,
      recentDebits: [],
      recentCredits: [],
    };
  }

  /**
   * Seller payouts are released only through verified redemption delivery
   * or the automatic redemption release workflow.
   *
   * Raffle-level settlement is disabled because ticket-sale accounting
   * already records VAT and seller escrow. Reprocessing it here could
   * duplicate deductions or pay the seller twice.
   */
  async settleRaffleEscrow(_raffleId: string): Promise<never> {
    throw new BadRequestException(
      "Raffle-level escrow settlement is disabled. Seller funds are released through verified redemption delivery or automatic redemption approval.",
    );
  }

  /**
   * VAT reporting from the per-ticket TaxLedger records.
   */
  async getVatReports() {
    const taxRecords = await prisma.taxLedger.findMany({
      orderBy: { createdAt: 'desc' },
    });

    const totalTaxableRevenue = taxRecords.reduce(
      (total, record) => total + record.ticketPrice,
      0,
    );
    const totalVatCollected = taxRecords.reduce(
      (total, record) => total + record.vatAmount,
      0,
    );
    const totalNetEscrow = taxRecords.reduce(
      (total, record) => total + record.netEscrowAmount,
      0,
    );
    const remittedVat = taxRecords
      .filter((record) => record.remittedToGov)
      .reduce((total, record) => total + record.vatAmount, 0);
    const unremittedVat = totalVatCollected - remittedVat;

    return {
      totalTaxableRevenue,
      totalVatCollected,
      totalNetEscrow,
      remittedVat,
      unremittedVat,
      transactionCount: taxRecords.length,
      transactions: taxRecords,
    };
  }

  /**
   * Reconcile posted ledger entries by their actual debit/credit types.
   */
  async getReconciliationReport() {
    const accounts = await prisma.ledgerAccount.findMany({
      orderBy: { type: 'asc' },
    });

    const totalLedgerEntries = await prisma.ledgerEntry.count();

    const [debitEntries, creditEntries] = await Promise.all([
      prisma.ledgerEntry.aggregate({
        where: { entryType: 'DEBIT' },
        _sum: { amount: true },
      }),
      prisma.ledgerEntry.aggregate({
        where: { entryType: 'CREDIT' },
        _sum: { amount: true },
      }),
    ]);

    const totalDebits = debitEntries._sum.amount ?? 0;
    const totalCredits = creditEntries._sum.amount ?? 0;
    const discrepancy = Math.abs(totalDebits - totalCredits);

    const summaryByAccountType = accounts.reduce((summary, account) => {
      summary[account.type] =
        (summary[account.type] ?? 0) + account.balance;
      return summary;
    }, {} as Record<string, number>);

    return {
      reconciliationStatus:
        discrepancy < 0.000001 ? 'BALANCED_100%' : 'DISCREPANCY_DETECTED',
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
