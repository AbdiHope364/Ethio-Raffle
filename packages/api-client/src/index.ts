import { ApiResponse, Raffle } from '@ethioluck/types';

export class EthioLuckApiClient {
  private baseUrl: string;

  constructor(baseUrl?: string) {
    const defaultUrl = typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_API_URL
      ? process.env.NEXT_PUBLIC_API_URL
      : 'http://localhost:3005';
    this.baseUrl = baseUrl || defaultUrl;
  }

  async getHealth(): Promise<{ status: string; timestamp: string }> {
    const res = await fetch(`${this.baseUrl}/api/v1/health`);
    return res.json();
  }

  async getRaffles(): Promise<ApiResponse<Raffle[]>> {
    const res = await fetch(`${this.baseUrl}/api/v1/raffles`);
    return res.json();
  }
}
