import crypto from 'crypto';
import fs from 'fs/promises';
import { CHAIN_DB_FILE } from '../config.js';

async function loadChain() {
  try {
    const raw = await fs.readFile(CHAIN_DB_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    const genesis = [{ index: 0, timestamp: new Date().toISOString(), txs: [], prevHash: '0', hash: 'GENESIS' }];
    await fs.writeFile(CHAIN_DB_FILE, JSON.stringify(genesis, null, 2));
    return genesis;
  }
}

function blockHash(block) {
  return crypto.createHash('sha256').update(JSON.stringify(block)).digest('hex');
}

export async function addTx(txPayload) {
  const chain = await loadChain();
  const last = chain[chain.length - 1];
  const newBlock = {
    index: last.index + 1,
    timestamp: new Date().toISOString(),
    txs: [txPayload],
    prevHash: last.hash
  };
  newBlock.hash = blockHash(newBlock);
  chain.push(newBlock);
  await fs.writeFile(CHAIN_DB_FILE, JSON.stringify(chain, null, 2));
  return { txId: newBlock.hash, height: newBlock.index, block: newBlock };
}

export async function getBlockByHash(hash) {
  const chain = await loadChain();
  return chain.find(b => b.hash === hash);
}
