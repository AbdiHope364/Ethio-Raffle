"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProvablyFairDrawEngine = exports.MerkleTree = void 0;
const crypto_1 = __importDefault(require("crypto"));
class MerkleTree {
    static hash(data) {
        return crypto_1.default.createHash('sha256').update(data).digest('hex');
    }
    static buildTree(leaves) {
        if (leaves.length === 0) {
            return { root: this.hash('EMPTY_TREE'), leaves: [] };
        }
        const hashedLeaves = leaves.map((leaf) => this.hash(leaf));
        let currentLevel = [...hashedLeaves];
        while (currentLevel.length > 1) {
            const nextLevel = [];
            for (let i = 0; i < currentLevel.length; i += 2) {
                const left = currentLevel[i];
                const right = i + 1 < currentLevel.length ? currentLevel[i + 1] : left;
                nextLevel.push(this.hash(left + right));
            }
            currentLevel = nextLevel;
        }
        return {
            root: currentLevel[0],
            leaves: hashedLeaves,
        };
    }
}
exports.MerkleTree = MerkleTree;
class ProvablyFairDrawEngine {
    static generateCommitment(blockHashOverride) {
        const secretSeed = crypto_1.default.randomBytes(32).toString('hex');
        const secretSeedHash = crypto_1.default.createHash('sha256').update(secretSeed).digest('hex');
        const blockHash = blockHashOverride ||
            crypto_1.default
                .createHash('sha256')
                .update(`BLOCK_${Date.now()}_${crypto_1.default.randomBytes(16).toString('hex')}`)
                .digest('hex');
        return {
            secretSeed,
            secretSeedHash,
            blockHash,
        };
    }
    static executeDraw(secretSeed, merkleRoot, blockHash, soldTicketNumbers, winnerCount = 1) {
        if (soldTicketNumbers.length === 0) {
            throw new Error('Cannot execute draw with 0 sold tickets');
        }
        const entropyInput = `${secretSeed}:${merkleRoot}:${blockHash}`;
        const finalSeedHash = crypto_1.default.createHmac('sha256', secretSeed).update(entropyInput).digest('hex');
        const winningIndices = [];
        const winningTickets = [];
        const usedIndices = new Set();
        let counter = 0;
        while (winningIndices.length < Math.min(winnerCount, soldTicketNumbers.length)) {
            const roundHash = crypto_1.default.createHash('sha256').update(`${finalSeedHash}:${counter}`).digest('hex');
            const bigIntVal = BigInt(`0x${roundHash}`);
            const index = Number(bigIntVal % BigInt(soldTicketNumbers.length));
            if (!usedIndices.has(index)) {
                usedIndices.add(index);
                winningIndices.push(index);
                winningTickets.push(soldTicketNumbers[index]);
            }
            counter++;
        }
        const proofHash = crypto_1.default
            .createHash('sha256')
            .update(JSON.stringify({ secretSeed, merkleRoot, blockHash, finalSeedHash, winningTickets }))
            .digest('hex');
        return {
            finalSeedHash,
            winningIndices,
            winningTickets,
            proofHash,
        };
    }
    static verifyDrawProof(secretSeed, secretSeedHash, merkleRoot, blockHash, soldTicketNumbers, expectedWinningTickets) {
        const computedSeedHash = crypto_1.default.createHash('sha256').update(secretSeed).digest('hex');
        if (computedSeedHash !== secretSeedHash) {
            return false;
        }
        const computedMerkle = MerkleTree.buildTree(soldTicketNumbers);
        if (computedMerkle.root !== merkleRoot) {
            return false;
        }
        const draw = this.executeDraw(secretSeed, merkleRoot, blockHash, soldTicketNumbers, expectedWinningTickets.length);
        return JSON.stringify(draw.winningTickets) === JSON.stringify(expectedWinningTickets);
    }
}
exports.ProvablyFairDrawEngine = ProvablyFairDrawEngine;
//# sourceMappingURL=index.js.map