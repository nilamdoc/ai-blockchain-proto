import crypto from 'crypto';

function sortObject(obj) {
  if (Array.isArray(obj)) return obj.map(sortObject);
  if (obj && typeof obj === 'object') {
    const keys = Object.keys(obj).sort();
    const out = {};
    for (const k of keys) out[k] = sortObject(obj[k]);
    return out;
  }
  return obj;
}

export function payloadHash(payload) {
  const s = JSON.stringify(sortObject(payload || {}));
  return crypto.createHash('sha256').update(s, 'utf8').digest('hex');
}

export function canonicalString(userId, recordType, payload, score, modelVersion, timestamp) {
  const payloadH = payloadHash(payload);
  // deterministic string
  return `user:${userId}|type:${recordType}|score:${score}|model:${modelVersion}|time:${timestamp}|payloadHash:${payloadH}`;
}

export function sha256Hex(s) {
  return crypto.createHash('sha256').update(s, 'utf8').digest('hex');
}
