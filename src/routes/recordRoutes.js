import express from 'express';
import Record from '../models/Record.js';
import { computeScoreForLoan } from '../openai/aiClient.js';
import { canonicalString, sha256Hex } from '../utils/hash.js';
import { addTx, getBlockByHash } from '../blockchain/simpleChain.js';

const router = express.Router();

function authGuard(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).end();
  const token = auth.split(' ')[1];
  try {
    const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
    req.userId = payload.id;
    next();
  } catch (e) {
    return res.status(401).end();
  }
}

router.post('/', authGuard, async (req, res) => {
  const { type, payload } = req.body;
  const userId = req.userId;
  let score = null;
  let modelVersion = 'none';
  if (['loan','job','score'].includes(type)) {
    const aiResp = await computeScoreForLoan(payload || {});
    score = aiResp.score ?? 0;
    modelVersion = aiResp.model_version ?? aiResp.modelVersion ?? 'openai-v1';
  }

  const timestamp = new Date().toISOString();

  const rec = await Record.create({
    type,
    owner: userId,
    payload,
    score,
    modelVersion,
    createdAt: timestamp
  });

  const canonical = canonicalString(String(userId), type, payload, score ?? 0, modelVersion, timestamp);
  const proofHash = sha256Hex(canonical);

  const txPayload = { kind: 'proof', proofHash, recordId: String(rec._id) };
  const chainRes = await addTx(txPayload);

  rec.proofHash = proofHash;
  rec.chainTx = chainRes.txId;
  rec.chainHeight = chainRes.height;
  await rec.save();

  res.status(201).json({ id: rec._id, proofHash: rec.proofHash, chainTx: rec.chainTx, chainHeight: rec.chainHeight });
});

router.get('/:id/verify', authGuard, async (req, res) => {
  const rec = await Record.findById(req.params.id);
  if (!rec) return res.status(404).json({ error: 'not found' });

  const canonical = canonicalString(String(rec.owner), rec.type, rec.payload, rec.score ?? 0, rec.modelVersion, rec.createdAt.toISOString());
  const local = sha256Hex(canonical);
  const onChainMatch = local === rec.proofHash;
  const block = await getBlockByHash(rec.chainTx);

  res.json({ localHash: local, storedProof: rec.proofHash, match: onChainMatch, chainBlock: block });
});

export default router;
