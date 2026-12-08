"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const index_1 = require("./index");
async function seed() {
    console.log('=== EthioLuck Database Seeding Initialized ===');
    // 1. Tax Configurations
    const taxConfig = await index_1.prisma.taxConfiguration.upsert({
        where: { id: 'eth-national-lottery-tax-15' },
        update: {},
        create: {
            id: 'eth-national-lottery-tax-15',
            name: 'Ethiopian National Lottery Tax Regulation',
            ratePercent: 15.0,
            isThresholdActive: true,
            thresholdAmount: 1000.0,
            active: true,
        },
    });
    console.log(`[✓] Tax Configuration Seeded: ${taxConfig.name} (${taxConfig.ratePercent}%)`);
    // 2. Users (Admin, Seller, Buyer, Agent)
    const adminUser = await index_1.prisma.user.upsert({
        where: { phone: '+251911000000' },
        update: {},
        create: {
            phone: '+251911000000',
            email: 'admin@ethioluck.et',
            name: 'System Admin',
            role: 'ADMIN',
            isVerified: true,
        },
    });
    const sellerUser = await index_1.prisma.user.upsert({
        where: { phone: '+251911111111' },
        update: {},
        create: {
            phone: '+251911111111',
            email: 'organizer@habesharaffles.et',
            name: 'Abebe Bikila Raffles',
            role: 'SELLER',
            isVerified: true,
        },
    });
    const buyerUser = await index_1.prisma.user.upsert({
        where: { phone: '+251912345678' },
        update: {},
        create: {
            phone: '+251912345678',
            email: 'chala@gmail.com',
            name: 'Chala Kebede',
            role: 'BUYER',
            isVerified: true,
        },
    });
    const agentUser = await index_1.prisma.user.upsert({
        where: { phone: '+251922222222' },
        update: {},
        create: {
            phone: '+251922222222',
            email: 'agent.merkato@ethioluck.et',
            name: 'Merkato Kiosk Vendor',
            role: 'AGENT',
            isVerified: true,
        },
    });
    console.log(`[✓] Users Seeded: Admin, Seller, Buyer, Agent`);
    // 3. Wallets
    await index_1.prisma.wallet.upsert({
        where: { userId: buyerUser.id },
        update: {},
        create: {
            userId: buyerUser.id,
            balance: 1500.0,
            currency: 'ETB',
        },
    });
    // 4. Seller Profile & Business
    const sellerProfile = await index_1.prisma.sellerProfile.upsert({
        where: { userId: sellerUser.id },
        update: {},
        create: {
            userId: sellerUser.id,
            businessName: 'Habesha Gaming & Events PLC',
            tinNumber: 'TIN-00987654321',
            status: 'APPROVED',
            business: {
                create: {
                    companyName: 'Habesha Gaming & Events Private Limited Company',
                    registrationNumber: 'BL-ADDIS-2026-4491',
                    address: 'Bole Medhanealem, Ednamall Building 4th Floor',
                    city: 'Addis Ababa',
                    subcity: 'Bole',
                },
            },
        },
    });
    // 5. Agent Profile & Agent Transaction
    const agent = await index_1.prisma.agent.upsert({
        where: { userId: agentUser.id },
        update: {},
        create: {
            userId: agentUser.id,
            agentCode: 'AGT-ADDIS-001',
            commissionRate: 0.08,
            status: 'ACTIVE',
        },
    });
    await index_1.prisma.agentTransaction.create({
        data: {
            agentId: agent.id,
            amount: 5000.0,
            type: 'FLOAT_TOPUP',
            reference: 'TOPUP-TELEBIRR-884192',
        },
    });
    // 6. Ledger Accounts (Double-entry foundation)
    const systemVault = await index_1.prisma.ledgerAccount.create({
        data: {
            accountType: 'SYSTEM_VAULT',
            name: 'EthioLuck Primary Clearing Account',
            balance: 100000.0,
        },
    });
    const sellerEscrow = await index_1.prisma.ledgerAccount.create({
        data: {
            userId: sellerUser.id,
            accountType: 'SELLER_ESCROW',
            name: 'Seller Escrow Vault - Habesha Gaming',
            balance: 50000.0,
        },
    });
    await index_1.prisma.ledgerEntry.create({
        data: {
            debitAccountId: systemVault.id,
            creditAccountId: sellerEscrow.id,
            amount: 50000.0,
            description: 'Initial Raffle Ticket Sales Deposit',
            referenceId: 'REF-TX-9901',
        },
    });
    // 7. Raffle, Prizes & Rules
    const raffle = await index_1.prisma.raffle.create({
        data: {
            sellerProfileId: sellerProfile.id,
            title: 'EthioLuck 1,000,000 ETB Mega Grand Launch Raffle',
            slug: 'ethioluck-mega-grand-launch-2026',
            description: 'Ethiopia’s biggest provably fair digital lottery with 1 Million ETB cash jackpot & prizes!',
            ticketPrice: 50.0,
            totalTickets: 20000,
            soldTickets: 1250,
            maxTicketsPerUser: 50,
            status: 'ACTIVE',
            startDate: new Date(),
            endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            prizes: {
                create: [
                    {
                        tier: 1,
                        title: '1,000,000 ETB Cash Grand Jackpot',
                        description: 'Direct transfer to CBE or Telebirr account',
                        prizeType: 'CASH',
                        cashValue: 1000000.0,
                    },
                    {
                        tier: 2,
                        title: 'Brand New Toyota Vitz 2026 Model',
                        description: 'Includes tax & registration in Addis Ababa',
                        prizeType: 'VEHICLE',
                        cashValue: 3500000.0,
                    },
                    {
                        tier: 3,
                        title: 'iPhone 16 Pro Max (512GB)',
                        description: 'Brand new factory sealed in box',
                        prizeType: 'PHYSICAL_GOOD',
                        cashValue: 180000.0,
                    },
                ],
            },
            rules: {
                create: [
                    { ruleKey: 'AGE_RESTRICTION', ruleValue: '18+' },
                    { ruleKey: 'PROVABLY_FAIR_METHOD', ruleValue: 'SHA256_SEED_COMMITMENT' },
                ],
            },
        },
    });
    console.log(`[✓] Mega Raffle Seeded: ${raffle.title}`);
    // 8. Tickets & Payment
    const payment = await index_1.prisma.payment.create({
        data: {
            userId: buyerUser.id,
            amount: 150.0,
            currency: 'ETB',
            provider: 'TELEBIRR',
            reference: 'PAY-TELEBIRR-984120938',
            status: 'SUCCESSFUL',
            attempts: {
                create: {
                    providerTxRef: 'TB-TX-448123',
                    status: 'SUCCESSFUL',
                },
            },
        },
    });
    const ticket1 = await index_1.prisma.ticket.create({
        data: {
            raffleId: raffle.id,
            buyerId: buyerUser.id,
            agentId: agent.id,
            ticketNumber: 'ETH-000001',
            price: 50.0,
            status: 'SOLD',
        },
    });
    const ticket2 = await index_1.prisma.ticket.create({
        data: {
            raffleId: raffle.id,
            buyerId: buyerUser.id,
            agentId: agent.id,
            ticketNumber: 'ETH-000002',
            price: 50.0,
            status: 'WINNER',
        },
    });
    // 9. Draw, Snapshot, Commitment & Winner
    const grandPrize = await index_1.prisma.rafflePrize.findFirstOrThrow({
        where: { raffleId: raffle.id, tier: 1 },
    });
    const draw = await index_1.prisma.draw.create({
        data: {
            raffleId: raffle.id,
            status: 'VERIFIED',
            scheduledTime: new Date(),
            executedTime: new Date(),
            snapshot: {
                create: {
                    eligibleTicketCount: 1250,
                    ticketsMerkleRoot: '0x8f3c7e10a2b4d6e9f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4',
                    snapshotHash: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
                },
            },
            commitment: {
                create: {
                    secretSeedHash: '0xe3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
                    blockHash: '0x000000000000000000024bead8df69990852c202db0e0097c1a12e357f42199a',
                },
            },
            result: {
                create: {
                    revealedSeed: 'ethioluck-provably-fair-secret-seed-2026',
                    winningNumbersJson: JSON.stringify(['ETH-000002']),
                    proofHash: '0xaabbccddeeff0011223344556677889900aabbccddeeff001122334455667788',
                    verified: true,
                },
            },
            winners: {
                create: {
                    ticketId: ticket2.id,
                    prizeId: grandPrize.id,
                    userId: buyerUser.id,
                    rank: 1,
                    claim: {
                        create: {
                            claimCode: 'CLM-ETH-8849',
                            status: 'APPROVED',
                            expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
                            payout: {
                                create: {
                                    grossAmount: 1000000.0,
                                    taxDeducted: 150000.0, // 15% Ethiopian Lottery Tax
                                    netAmount: 850000.0,
                                    payoutMethod: 'TELEBIRR_DIRECT',
                                    status: 'SUCCESSFUL',
                                    processedAt: new Date(),
                                },
                            },
                        },
                    },
                },
            },
        },
    });
    console.log(`[✓] Draw Engine & Winner Seeded with 15% Tax Claim Verification`);
    // 10. Audit Log & Notification
    await index_1.prisma.auditLog.create({
        data: {
            userId: adminUser.id,
            action: 'WINNER_DECLARED',
            entityType: 'Draw',
            entityId: draw.id,
            changesJson: JSON.stringify({ winnerTicket: ticket2.ticketNumber, prize: grandPrize.title }),
        },
    });
    await index_1.prisma.notification.create({
        data: {
            userId: buyerUser.id,
            title: '🎉 Congratulations! You Won the Grand Jackpot!',
            message: 'Your ticket ETH-000002 won 1,000,000 ETB in the EthioLuck Mega Raffle!',
            channel: 'SMS',
        },
    });
    console.log('=== Database Seeding Completed Successfully! ===');
}
seed()
    .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
})
    .finally(async () => {
    await index_1.prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map