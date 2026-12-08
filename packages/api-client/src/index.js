"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EthioLuckApiClient = void 0;
class EthioLuckApiClient {
    baseUrl;
    constructor(baseUrl) {
        const defaultUrl = typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_API_URL
            ? process.env.NEXT_PUBLIC_API_URL
            : 'http://localhost:3005';
        this.baseUrl = baseUrl || defaultUrl;
    }
    async getHealth() {
        const res = await fetch(`${this.baseUrl}/api/v1/health`);
        return res.json();
    }
    async getRaffles() {
        const res = await fetch(`${this.baseUrl}/api/v1/raffles`);
        return res.json();
    }
}
exports.EthioLuckApiClient = EthioLuckApiClient;
//# sourceMappingURL=index.js.map