import fetch from 'node-fetch';
import { OPENAI_API_KEY } from '../config.js';

const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';

export async function computeScoreForLoan(features) {
  if (!OPENAI_API_KEY) {
    // fallback deterministic score
    const s = Object.values(features || {}).reduce((acc, v) => acc + (typeof v === 'number' ? v : 0), 0);
    return { score: Math.min(1000, Math.round(s * 10)), explanation: 'fallback', model_version: 'fallback-1' };
  }

  const prompt = `You are a credit scoring assistant. Given the following JSON features, output a JSON with fields {"score":0-1000, "explanation":"short text", "model_version":"openai-v1"}.\n\nFeatures:\n${JSON.stringify(features)}\n\nReturn only JSON.`;
  try {
    const res = await fetch(OPENAI_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 200,
        temperature: 0.0
      })
    });
    const data = await res.json();
    const txt = data.choices?.[0]?.message?.content || '{}';
    try {
      const parsed = JSON.parse(txt);
      // normalize keys
      return {
        score: parsed.score ?? parsed.sc ?? 0,
        explanation: parsed.explanation ?? '',
        model_version: parsed.model_version ?? parsed.modelVersion ?? 'openai-v1'
      };
    } catch (e) {
      return { score: Math.floor(Math.random() * 400) + 300, explanation: 'parse-fallback', model_version: 'fallback-parse' };
    }
  } catch (err) {
    return { score: Math.floor(Math.random() * 400) + 300, explanation: 'error-fallback', model_version: 'fallback-error' };
  }
}
