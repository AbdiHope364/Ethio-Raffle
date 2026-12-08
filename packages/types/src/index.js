"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentStatus = exports.PaymentProvider = exports.PayoutStatus = exports.ClaimStatus = exports.DrawStatus = exports.AccountType = exports.TransactionType = exports.ReservationStatus = exports.TicketStatus = exports.PrizeType = exports.RaffleStatus = exports.Permission = exports.AuditAction = exports.KycStatus = exports.DocumentType = exports.SellerStatus = exports.UserRole = void 0;
var UserRole;
(function (UserRole) {
    UserRole["SUPER_ADMIN"] = "SUPER_ADMIN";
    UserRole["ADMIN"] = "ADMIN";
    UserRole["FINANCE_ADMIN"] = "FINANCE_ADMIN";
    UserRole["KYC_ADMIN"] = "KYC_ADMIN";
    UserRole["DRAW_ADMIN"] = "DRAW_ADMIN";
    UserRole["SELLER"] = "SELLER";
    UserRole["BUYER"] = "BUYER";
    UserRole["AGENT"] = "AGENT";
})(UserRole || (exports.UserRole = UserRole = {}));
var SellerStatus;
(function (SellerStatus) {
    SellerStatus["DRAFT"] = "DRAFT";
    SellerStatus["PENDING"] = "PENDING";
    SellerStatus["UNDER_REVIEW"] = "UNDER_REVIEW";
    SellerStatus["APPROVED"] = "APPROVED";
    SellerStatus["REJECTED"] = "REJECTED";
    SellerStatus["SUSPENDED"] = "SUSPENDED";
})(SellerStatus || (exports.SellerStatus = SellerStatus = {}));
var DocumentType;
(function (DocumentType) {
    DocumentType["NATIONAL_ID"] = "NATIONAL_ID";
    DocumentType["PASSPORT"] = "PASSPORT";
    DocumentType["BUSINESS_LICENSE"] = "BUSINESS_LICENSE";
    DocumentType["TIN_CERTIFICATE"] = "TIN_CERTIFICATE";
    DocumentType["BUSINESS_REGISTRATION"] = "BUSINESS_REGISTRATION";
    DocumentType["FAYDA_ID"] = "FAYDA_ID";
})(DocumentType || (exports.DocumentType = DocumentType = {}));
var KycStatus;
(function (KycStatus) {
    KycStatus["PENDING"] = "PENDING";
    KycStatus["VERIFIED"] = "VERIFIED";
    KycStatus["REJECTED"] = "REJECTED";
    KycStatus["EXPIRED"] = "EXPIRED";
})(KycStatus || (exports.KycStatus = KycStatus = {}));
var AuditAction;
(function (AuditAction) {
    AuditAction["USER_LOGIN"] = "USER_LOGIN";
    AuditAction["KYC_SUBMITTED"] = "KYC_SUBMITTED";
    AuditAction["KYC_VERIFIED"] = "KYC_VERIFIED";
    AuditAction["RAFFLE_CREATED"] = "RAFFLE_CREATED";
    AuditAction["RAFFLE_UPDATED"] = "RAFFLE_UPDATED";
    AuditAction["RAFFLE_SUBMITTED"] = "RAFFLE_SUBMITTED";
    AuditAction["RAFFLE_APPROVED"] = "RAFFLE_APPROVED";
    AuditAction["RAFFLE_PUBLISHED"] = "RAFFLE_PUBLISHED";
    AuditAction["RAFFLE_PAUSED"] = "RAFFLE_PAUSED";
    AuditAction["RAFFLE_CLOSED"] = "RAFFLE_CLOSED";
    AuditAction["TICKET_RESERVED"] = "TICKET_RESERVED";
    AuditAction["TICKET_PURCHASED"] = "TICKET_PURCHASED";
    AuditAction["TICKET_VOIDED"] = "TICKET_VOIDED";
    AuditAction["PAYMENT_INITIATED"] = "PAYMENT_INITIATED";
    AuditAction["PAYMENT_CONFIRMED"] = "PAYMENT_CONFIRMED";
    AuditAction["PAYMENT_REFUNDED"] = "PAYMENT_REFUNDED";
    AuditAction["DRAW_COMMITTED"] = "DRAW_COMMITTED";
    AuditAction["DRAW_EXECUTED"] = "DRAW_EXECUTED";
    AuditAction["WINNER_DECLARED"] = "WINNER_DECLARED";
    AuditAction["PRIZE_CLAIMED"] = "PRIZE_CLAIMED";
    AuditAction["PAYOUT_PROCESSED"] = "PAYOUT_PROCESSED";
    AuditAction["FEE_DEDUCTED"] = "FEE_DEDUCTED";
    AuditAction["RECONCILIATION_RUN"] = "RECONCILIATION_RUN";
})(AuditAction || (exports.AuditAction = AuditAction = {}));
var Permission;
(function (Permission) {
    // Seller Permissions
    Permission["CREATE_RAFFLE"] = "CREATE_RAFFLE";
    Permission["VIEW_OWN_RAFFLE"] = "VIEW_OWN_RAFFLE";
    Permission["VIEW_OWN_SALES"] = "VIEW_OWN_SALES";
    // Admin Permissions
    Permission["APPROVE_RAFFLE"] = "APPROVE_RAFFLE";
    Permission["APPROVE_SELLER"] = "APPROVE_SELLER";
    Permission["MANAGE_USERS"] = "MANAGE_USERS";
    // Finance & KYC
    Permission["MANAGE_FINANCE"] = "MANAGE_FINANCE";
    Permission["VERIFY_KYC"] = "VERIFY_KYC";
    Permission["PROCESS_PAYOUT"] = "PROCESS_PAYOUT";
    // Draw Permissions
    Permission["RUN_DRAW"] = "RUN_DRAW";
    // Buyer & Agent
    Permission["PURCHASE_TICKET"] = "PURCHASE_TICKET";
    Permission["ISSUE_AGENT_TICKET"] = "ISSUE_AGENT_TICKET";
    Permission["CLAIM_PRIZE"] = "CLAIM_PRIZE";
})(Permission || (exports.Permission = Permission = {}));
var RaffleStatus;
(function (RaffleStatus) {
    RaffleStatus["DRAFT"] = "DRAFT";
    RaffleStatus["SUBMITTED"] = "SUBMITTED";
    RaffleStatus["UNDER_REVIEW"] = "UNDER_REVIEW";
    RaffleStatus["APPROVED"] = "APPROVED";
    RaffleStatus["SCHEDULED"] = "SCHEDULED";
    RaffleStatus["ACTIVE"] = "ACTIVE";
    RaffleStatus["PAUSED"] = "PAUSED";
    RaffleStatus["SALES_CLOSED"] = "SALES_CLOSED";
    RaffleStatus["DRAW_PENDING"] = "DRAW_PENDING";
    RaffleStatus["DRAWING"] = "DRAWING";
    RaffleStatus["COMPLETED"] = "COMPLETED";
    RaffleStatus["CANCELLED"] = "CANCELLED";
})(RaffleStatus || (exports.RaffleStatus = RaffleStatus = {}));
var PrizeType;
(function (PrizeType) {
    PrizeType["CASH"] = "CASH";
    PrizeType["PHYSICAL_GOOD"] = "PHYSICAL_GOOD";
    PrizeType["VEHICLE"] = "VEHICLE";
    PrizeType["REAL_ESTATE"] = "REAL_ESTATE";
    PrizeType["VOUCHER"] = "VOUCHER";
})(PrizeType || (exports.PrizeType = PrizeType = {}));
var TicketStatus;
(function (TicketStatus) {
    TicketStatus["AVAILABLE"] = "AVAILABLE";
    TicketStatus["RESERVED"] = "RESERVED";
    TicketStatus["SOLD"] = "SOLD";
    TicketStatus["WINNER"] = "WINNER";
    TicketStatus["CANCELLED"] = "CANCELLED";
    TicketStatus["VOIDED"] = "VOIDED";
})(TicketStatus || (exports.TicketStatus = TicketStatus = {}));
var ReservationStatus;
(function (ReservationStatus) {
    ReservationStatus["PENDING"] = "PENDING";
    ReservationStatus["CONFIRMED"] = "CONFIRMED";
    ReservationStatus["EXPIRED"] = "EXPIRED";
    ReservationStatus["RELEASED"] = "RELEASED";
})(ReservationStatus || (exports.ReservationStatus = ReservationStatus = {}));
var TransactionType;
(function (TransactionType) {
    TransactionType["DEPOSIT"] = "DEPOSIT";
    TransactionType["WITHDRAWAL"] = "WITHDRAWAL";
    TransactionType["TICKET_PURCHASE"] = "TICKET_PURCHASE";
    TransactionType["PRIZE_PAYOUT"] = "PRIZE_PAYOUT";
    TransactionType["COMMISSION"] = "COMMISSION";
})(TransactionType || (exports.TransactionType = TransactionType = {}));
var AccountType;
(function (AccountType) {
    AccountType["BANK_CASH"] = "BANK_CASH";
    AccountType["PAYMENT_CLEARING"] = "PAYMENT_CLEARING";
    AccountType["CUSTOMER_REFUNDS_PAYABLE"] = "CUSTOMER_REFUNDS_PAYABLE";
    AccountType["SELLER_PAYABLE"] = "SELLER_PAYABLE";
    AccountType["PRIZE_POOL_PAYABLE"] = "PRIZE_POOL_PAYABLE";
    AccountType["TAX_PAYABLE"] = "TAX_PAYABLE";
    AccountType["PLATFORM_REVENUE"] = "PLATFORM_REVENUE";
    AccountType["AGENT_COMMISSION_PAYABLE"] = "AGENT_COMMISSION_PAYABLE";
    AccountType["USER_WALLET"] = "USER_WALLET";
})(AccountType || (exports.AccountType = AccountType = {}));
var DrawStatus;
(function (DrawStatus) {
    DrawStatus["SCHEDULED"] = "SCHEDULED";
    DrawStatus["COMMITTED"] = "COMMITTED";
    DrawStatus["EXECUTED"] = "EXECUTED";
    DrawStatus["VERIFIED"] = "VERIFIED";
    DrawStatus["FAILED"] = "FAILED";
})(DrawStatus || (exports.DrawStatus = DrawStatus = {}));
var ClaimStatus;
(function (ClaimStatus) {
    ClaimStatus["UNCLAIMED"] = "UNCLAIMED";
    ClaimStatus["PENDING_VERIFICATION"] = "PENDING_VERIFICATION";
    ClaimStatus["APPROVED"] = "APPROVED";
    ClaimStatus["PAID_OUT"] = "PAID_OUT";
    ClaimStatus["EXPIRED"] = "EXPIRED";
    ClaimStatus["REJECTED"] = "REJECTED";
})(ClaimStatus || (exports.ClaimStatus = ClaimStatus = {}));
var PayoutStatus;
(function (PayoutStatus) {
    PayoutStatus["PENDING"] = "PENDING";
    PayoutStatus["PROCESSING"] = "PROCESSING";
    PayoutStatus["SUCCESSFUL"] = "SUCCESSFUL";
    PayoutStatus["FAILED"] = "FAILED";
})(PayoutStatus || (exports.PayoutStatus = PayoutStatus = {}));
var PaymentProvider;
(function (PaymentProvider) {
    PaymentProvider["TELEBIRR"] = "TELEBIRR";
    PaymentProvider["CBE_BIRR"] = "CBE_BIRR";
    PaymentProvider["CHAPA"] = "CHAPA";
    PaymentProvider["BOA"] = "BOA";
    PaymentProvider["FLUTTERWAVE"] = "FLUTTERWAVE";
    PaymentProvider["MOCK_SANDBOX"] = "MOCK_SANDBOX";
})(PaymentProvider || (exports.PaymentProvider = PaymentProvider = {}));
var PaymentStatus;
(function (PaymentStatus) {
    PaymentStatus["INITIATED"] = "INITIATED";
    PaymentStatus["PENDING"] = "PENDING";
    PaymentStatus["SUCCESSFUL"] = "SUCCESSFUL";
    PaymentStatus["FAILED"] = "FAILED";
    PaymentStatus["REFUNDED"] = "REFUNDED";
    PaymentStatus["SETTLED_PENDING_REFUND"] = "SETTLED_PENDING_REFUND";
})(PaymentStatus || (exports.PaymentStatus = PaymentStatus = {}));
//# sourceMappingURL=index.js.map