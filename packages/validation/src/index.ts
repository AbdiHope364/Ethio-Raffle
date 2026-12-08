import { z } from 'zod';

export const PhoneSchema = z.string().regex(/^(\+251|0)?9\d{8}$/, {
  message: 'Invalid Ethiopian phone number. Expected format: +2519XXXXXXXX or 09XXXXXXXX',
});

export const LoginSchema = z.object({
  phone: PhoneSchema,
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const CreateRaffleSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  ticketPrice: z.number().positive('Ticket price must be greater than 0'),
  totalTickets: z.number().int().min(10, 'Total tickets must be at least 10'),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
});

export const PurchaseTicketSchema = z.object({
  raffleId: z.string().uuid('Invalid raffle ID format'),
  quantity: z.number().int().min(1).max(100),
  buyerPhone: PhoneSchema,
  agentId: z.string().uuid().optional(),
});

export type LoginInput = z.infer<typeof LoginSchema>;
export type CreateRaffleInput = z.infer<typeof CreateRaffleSchema>;
export type PurchaseTicketInput = z.infer<typeof PurchaseTicketSchema>;
