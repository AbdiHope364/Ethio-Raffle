import { z } from 'zod';
export declare const PhoneSchema: z.ZodString;
export declare const LoginSchema: z.ZodObject<{
    phone: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    password: string;
    phone: string;
}, {
    password: string;
    phone: string;
}>;
export declare const CreateRaffleSchema: z.ZodObject<{
    title: z.ZodString;
    description: z.ZodString;
    ticketPrice: z.ZodNumber;
    totalTickets: z.ZodNumber;
    startDate: z.ZodString;
    endDate: z.ZodString;
}, "strip", z.ZodTypeAny, {
    title: string;
    description: string;
    ticketPrice: number;
    totalTickets: number;
    startDate: string;
    endDate: string;
}, {
    title: string;
    description: string;
    ticketPrice: number;
    totalTickets: number;
    startDate: string;
    endDate: string;
}>;
export declare const PurchaseTicketSchema: z.ZodObject<{
    raffleId: z.ZodString;
    quantity: z.ZodNumber;
    buyerPhone: z.ZodString;
    agentId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    quantity: number;
    raffleId: string;
    buyerPhone: string;
    agentId?: string | undefined;
}, {
    quantity: number;
    raffleId: string;
    buyerPhone: string;
    agentId?: string | undefined;
}>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type CreateRaffleInput = z.infer<typeof CreateRaffleSchema>;
export type PurchaseTicketInput = z.infer<typeof PurchaseTicketSchema>;
//# sourceMappingURL=index.d.ts.map