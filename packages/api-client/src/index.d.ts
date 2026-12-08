import { ApiResponse, Raffle } from '@ethioluck/types';
export declare class EthioLuckApiClient {
    private baseUrl;
    constructor(baseUrl?: string);
    getHealth(): Promise<{
        status: string;
        timestamp: string;
    }>;
    getRaffles(): Promise<ApiResponse<Raffle[]>>;
}
//# sourceMappingURL=index.d.ts.map