import crypto from 'crypto';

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

export class MerkleTree {
  public static hash(data: string): string {
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  public static buildTree(leaves: string[]): MerkleTreeResult {
    if (leaves.length === 0) {
      return { root: this.hash('EMPTY_TREE'), leaves: [] };
    }

    const hashedLeaves = leaves.map((leaf) => this.hash(leaf));
    let currentLevel = [...hashedLeaves];

    while (currentLevel.length > 1) {
      const nextLevel: string[] = [];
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

export class ProvablyFairDrawEngine {
  public static generateCommitment(blockHashOverride?: string): DrawCommitmentPayload {
    const secretSeed = crypto.randomBytes(32).toString('hex');
    const secretSeedHash = crypto.createHash('sha256').update(secretSeed).digest('hex');
    const blockHash =
      blockHashOverride ||
      crypto
        .createHash('sha256')
        .update(`BLOCK_${Date.now()}_${crypto.randomBytes(16).toString('hex')}`)
        .digest('hex');

    return {
      secretSeed,
      secretSeedHash,
      blockHash,
    };
  }

  public static executeDraw(
    secretSeed: string,
    merkleRoot: string,
    blockHash: string,
    soldTicketNumbers: string[],
    winnerCount: number = 1,
  ) {
    if (soldTicketNumbers.length === 0) {
      throw new Error('Cannot execute draw with 0 sold tickets');
    }

    const entropyInput = `${secretSeed}:${merkleRoot}:${blockHash}`;
    const finalSeedHash = crypto.createHmac('sha256', secretSeed).update(entropyInput).digest('hex');

    const winningIndices: number[] = [];
    const winningTickets: string[] = [];
    const usedIndices = new Set<number>();

    let counter = 0;
    while (winningIndices.length < Math.min(winnerCount, soldTicketNumbers.length)) {
      const roundHash = crypto.createHash('sha256').update(`${finalSeedHash}:${counter}`).digest('hex');
      const bigIntVal = BigInt(`0x${roundHash}`);
      const index = Number(bigIntVal % BigInt(soldTicketNumbers.length));

      if (!usedIndices.has(index)) {
        usedIndices.add(index);
        winningIndices.push(index);
        winningTickets.push(soldTicketNumbers[index]);
      }
      counter++;
    }

    const proofHash = crypto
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

  public static verifyDrawProof(
    secretSeed: string,
    secretSeedHash: string,
    merkleRoot: string,
    blockHash: string,
    soldTicketNumbers: string[],
    expectedWinningTickets: string[],
  ): boolean {
    const computedSeedHash = crypto.createHash('sha256').update(secretSeed).digest('hex');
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
