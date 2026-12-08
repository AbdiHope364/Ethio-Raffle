import { PrizeType } from '@ethioluck/types';

export class PrizeDto {
  tier?: number;
  title!: string;
  description?: string;
  prizeType!: PrizeType;
  cashValue!: number;
  imageUrl?: string;
}

export class RuleDto {
  ruleKey!: string;
  ruleValue!: string;
}

export class CreateRaffleDto {
  title!: string;
  category?: string;
  description!: string;
  ticketPrice!: number;
  totalTickets!: number;
  maxTicketsPerUser?: number;
  startDate!: string;
  endDate!: string;
  drawDate?: string;
  prizes!: PrizeDto[];
  rules?: RuleDto[];
}
