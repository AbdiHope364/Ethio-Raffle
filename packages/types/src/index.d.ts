export declare enum UserRole {
    SUPER_ADMIN = "SUPER_ADMIN",
    ADMIN = "ADMIN",
    FINANCE_ADMIN = "FINANCE_ADMIN",
    KYC_ADMIN = "KYC_ADMIN",
    DRAW_ADMIN = "DRAW_ADMIN",
    SELLER = "SELLER",
    BUYER = "BUYER",
    AGENT = "AGENT"
}
export declare enum SellerStatus {
    DRAFT = "DRAFT",
    PENDING = "PENDING",
    UNDER_REVIEW = "UNDER_REVIEW",
    APPROVED = "APPROVED",
    REJECTED = "REJECTED",
    SUSPENDED = "SUSPENDED"
}
export declare enum DocumentType {
    NATIONAL_ID = "NATIONAL_ID",
    PASSPORT = "PASSPORT",
    BUSINESS_LICENSE = "BUSINESS_LICENSE",
    TIN_CERTIFICATE = "TIN_CERTIFICATE",
    BUSINESS_REGISTRATION = "BUSINESS_REGISTRATION",
    FAYDA_ID = "FAYDA_ID"
}
export declare enum KycStatus {
    PENDING = "PENDING",
    VERIFIED = "VERIFIED",
    REJECTED = "REJECTED",
    EXPIRED = "EXPIRED"
}
export declare enum AuditAction {
    USER_LOGIN = "USER_LOGIN",
    KYC_SUBMITTED = "KYC_SUBMITTED",
    KYC_VERIFIED = "KYC_VERIFIED",
    RAFFLE_CREATED = "RAFFLE_CREATED",
    RAFFLE_UPDATED = "RAFFLE_UPDATED",
    RAFFLE_SUBMITTED = "RAFFLE_SUBMITTED",
    RAFFLE_APPROVED = "RAFFLE_APPROVED",
    RAFFLE_PUBLISHED = "RAFFLE_PUBLISHED",
    RAFFLE_PAUSED = "RAFFLE_PAUSED",
    RAFFLE_CLOSED = "RAFFLE_CLOSED",
    TICKET_RESERVED = "TICKET_RESERVED",
    TICKET_PURCHASED = "TICKET_PURCHASED",
    TICKET_VOIDED = "TICKET_VOIDED",
    PAYMENT_INITIATED = "PAYMENT_INITIATED",
    PAYMENT_CONFIRMED = "PAYMENT_CONFIRMED",
    PAYMENT_REFUNDED = "PAYMENT_REFUNDED",
    DRAW_COMMITTED = "DRAW_COMMITTED",
    DRAW_EXECUTED = "DRAW_EXECUTED",
    WINNER_DECLARED = "WINNER_DECLARED",
    PRIZE_CLAIMED = "PRIZE_CLAIMED",
    PAYOUT_PROCESSED = "PAYOUT_PROCESSED",
    FEE_DEDUCTED = "FEE_DEDUCTED",
    RECONCILIATION_RUN = "RECONCILIATION_RUN"
}
export declare enum Permission {
    CREATE_RAFFLE = "CREATE_RAFFLE",
    VIEW_OWN_RAFFLE = "VIEW_OWN_RAFFLE",
    VIEW_OWN_SALES = "VIEW_OWN_SALES",
    APPROVE_RAFFLE = "APPROVE_RAFFLE",
    APPROVE_SELLER = "APPROVE_SELLER",
    MANAGE_USERS = "MANAGE_USERS",
    MANAGE_FINANCE = "MANAGE_FINANCE",
    VERIFY_KYC = "VERIFY_KYC",
    PROCESS_PAYOUT = "PROCESS_PAYOUT",
    RUN_DRAW = "RUN_DRAW",
    PURCHASE_TICKET = "PURCHASE_TICKET",
    ISSUE_AGENT_TICKET = "ISSUE_AGENT_TICKET",
    CLAIM_PRIZE = "CLAIM_PRIZE"
}
export declare enum RaffleStatus {
    DRAFT = "DRAFT",
    SUBMITTED = "SUBMITTED",
    UNDER_REVIEW = "UNDER_REVIEW",
    APPROVED = "APPROVED",
    SCHEDULED = "SCHEDULED",
    ACTIVE = "ACTIVE",
    PAUSED = "PAUSED",
    SALES_CLOSED = "SALES_CLOSED",
    DRAW_PENDING = "DRAW_PENDING",
    DRAWING = "DRAWING",
    COMPLETED = "COMPLETED",
    CANCELLED = "CANCELLED"
}
export declare enum PrizeType {
    CASH = "CASH",
    PHYSICAL_GOOD = "PHYSICAL_GOOD",
    VEHICLE = "VEHICLE",
    REAL_ESTATE = "REAL_ESTATE",
    VOUCHER = "VOUCHER"
}
export declare enum TicketStatus {
    AVAILABLE = "AVAILABLE",
    RESERVED = "RESERVED",
    SOLD = "SOLD",
    WINNER = "WINNER",
    CANCELLED = "CANCELLED",
    VOIDED = "VOIDED"
}
export declare enum ReservationStatus {
    PENDING = "PENDING",
    CONFIRMED = "CONFIRMED",
    EXPIRED = "EXPIRED",
    RELEASED = "RELEASED"
}
export declare enum TransactionType {
    DEPOSIT = "DEPOSIT",
    WITHDRAWAL = "WITHDRAWAL",
    TICKET_PURCHASE = "TICKET_PURCHASE",
    PRIZE_PAYOUT = "PRIZE_PAYOUT",
    COMMISSION = "COMMISSION"
}
export declare enum AccountType {
    BANK_CASH = "BANK_CASH",
    PAYMENT_CLEARING = "PAYMENT_CLEARING",
    CUSTOMER_REFUNDS_PAYABLE = "CUSTOMER_REFUNDS_PAYABLE",
    SELLER_PAYABLE = "SELLER_PAYABLE",
    PRIZE_POOL_PAYABLE = "PRIZE_POOL_PAYABLE",
    TAX_PAYABLE = "TAX_PAYABLE",
    PLATFORM_REVENUE = "PLATFORM_REVENUE",
    AGENT_COMMISSION_PAYABLE = "AGENT_COMMISSION_PAYABLE",
    USER_WALLET = "USER_WALLET"
}
export declare enum DrawStatus {
    SCHEDULED = "SCHEDULED",
    COMMITTED = "COMMITTED",
    EXECUTED = "EXECUTED",
    VERIFIED = "VERIFIED",
    FAILED = "FAILED"
}
export declare enum ClaimStatus {
    UNCLAIMED = "UNCLAIMED",
    PENDING_VERIFICATION = "PENDING_VERIFICATION",
    APPROVED = "APPROVED",
    PAID_OUT = "PAID_OUT",
    EXPIRED = "EXPIRED",
    REJECTED = "REJECTED"
}
export declare enum PayoutStatus {
    PENDING = "PENDING",
    PROCESSING = "PROCESSING",
    SUCCESSFUL = "SUCCESSFUL",
    FAILED = "FAILED"
}
export declare enum PaymentProvider {
    TELEBIRR = "TELEBIRR",
    CBE_BIRR = "CBE_BIRR",
    CHAPA = "CHAPA",
    BOA = "BOA",
    FLUTTERWAVE = "FLUTTERWAVE",
    MOCK_SANDBOX = "MOCK_SANDBOX"
}
export declare enum PaymentStatus {
    INITIATED = "INITIATED",
    PENDING = "PENDING",
    SUCCESSFUL = "SUCCESSFUL",
    FAILED = "FAILED",
    REFUNDED = "REFUNDED",
    SETTLED_PENDING_REFUND = "SETTLED_PENDING_REFUND"
}
export interface InitiatePaymentInput {
    reservationId: string;
    provider: PaymentProvider;
    returnUrl?: string;
    agentId?: string;
}
export interface InitiatePaymentResult {
    paymentId: string;
    reference: string;
    amount: number;
    currency: string;
    provider: PaymentProvider;
    checkoutUrl?: string;
    qrPayload?: string;
    status: PaymentStatus;
}
export interface User {
    id: string;
    phone: string;
    name?: string;
    email?: string;
    role: UserRole;
    isVerified: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export interface BusinessInfo {
    companyName: string;
    registrationNumber: string;
    address: string;
    city: string;
    subcity?: string;
}
export interface DocumentUploadInput {
    type: DocumentType;
    fileUrl: string;
}
export interface SellerRegistrationInput {
    businessName: string;
    tinNumber: string;
    business: BusinessInfo;
    documents: DocumentUploadInput[];
}
export interface AdminVerifySellerInput {
    sellerProfileId: string;
    action: 'APPROVE' | 'REJECT' | 'SUSPEND';
    reason?: string;
}
export interface RafflePrizeInput {
    tier?: number;
    title: string;
    description?: string;
    prizeType: PrizeType;
    cashValue: number;
    imageUrl?: string;
}
export interface RaffleRuleInput {
    ruleKey: string;
    ruleValue: string;
}
export interface CreateRaffleInput {
    title: string;
    category?: string;
    description: string;
    ticketPrice: number;
    totalTickets: number;
    maxTicketsPerUser?: number;
    startDate: string;
    endDate: string;
    drawDate?: string;
    prizes: RafflePrizeInput[];
    rules?: RaffleRuleInput[];
}
export interface Raffle {
    id: string;
    sellerId: string;
    title: string;
    category?: string;
    description: string;
    status: RaffleStatus;
    ticketPrice: number;
    totalTickets: number;
    soldTickets: number;
    maxTicketsPerUser?: number;
    startDate: string;
    endDate: string;
    drawDate?: string;
    prizes?: RafflePrizeInput[];
    rules?: RaffleRuleInput[];
    createdAt: string;
    updatedAt: string;
}
export interface UpdateRaffleInput extends Partial<CreateRaffleInput> {
}
export interface JwtPayload {
    sub: string;
    phone: string;
    email?: string;
    role: UserRole;
    iat?: number;
    exp?: number;
}
export interface AuthResponse {
    accessToken: string;
    user: {
        id: string;
        phone: string;
        email?: string;
        name?: string;
        role: UserRole;
        isVerified: boolean;
    };
}
export interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data?: T;
    error?: string;
    timestamp: string;
}
//# sourceMappingURL=index.d.ts.map