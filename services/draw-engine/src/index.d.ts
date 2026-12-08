export interface MerkleTreeResult {
    root: string;
    leaves: string[];
}
export interface DrawCommitmentPayload {
    secretSeed: string;
    secretSeedHash: string;
    blockHash: string;
}
export interface DrawResultProof {
    drawId: string;
    secretSeed: string;
    secretSeedHash: string;
    merkleRoot: string;
    blockHash: string;
    finalSeedHash: string;
    winningIndices: number[];
    winningTickets: string[];
    proofHash: string;
    isValid: boolean;
}
export declare class MerkleTree {
    static hash(data: string): string;
    static buildTree(leaves: string[]): MerkleTreeResult;
}
export declare class ProvablyFairDrawEngine {
    static generateCommitment(blockHashOverride?: string): DrawCommitmentPayload;
    static executeDraw(secretSeed: string, merkleRoot: string, blockHash: string, soldTicketNumbers: string[], winnerCount?: number): {
        finalSeedHash: string;
        winningIndices: number[];
        winningTickets: string[];
        proofHash: string;
    };
    static verifyDrawProof(secretSeed: string, secretSeedHash: string, merkleRoot: string, blockHash: string, soldTicketNumbers: string[], expectedWinningTickets: string[]): boolean;
}
//# sourceMappingURL=index.d.ts.map