"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PurchaseTicketSchema = exports.CreateRaffleSchema = exports.LoginSchema = exports.PhoneSchema = void 0;
const zod_1 = require("zod");
exports.PhoneSchema = zod_1.z.string().regex(/^(\+251|0)?9\d{8}$/, {
    message: 'Invalid Ethiopian phone number. Expected format: +2519XXXXXXXX or 09XXXXXXXX',
});
exports.LoginSchema = zod_1.z.object({
    phone: exports.PhoneSchema,
    password: zod_1.z.string().min(6, 'Password must be at least 6 characters'),
});
exports.CreateRaffleSchema = zod_1.z.object({
    title: zod_1.z.string().min(3, 'Title must be at least 3 characters'),
    description: zod_1.z.string().min(10, 'Description must be at least 10 characters'),
    ticketPrice: zod_1.z.number().positive('Ticket price must be greater than 0'),
    totalTickets: zod_1.z.number().int().min(10, 'Total tickets must be at least 10'),
    startDate: zod_1.z.string().datetime(),
    endDate: zod_1.z.string().datetime(),
});
exports.PurchaseTicketSchema = zod_1.z.object({
    raffleId: zod_1.z.string().uuid('Invalid raffle ID format'),
    quantity: zod_1.z.number().int().min(1).max(100),
    buyerPhone: exports.PhoneSchema,
    agentId: zod_1.z.string().uuid().optional(),
});
//# sourceMappingURL=index.js.map