# AI-powered Blockchain Prototype (MongoDB + JS Chain + OpenAI)

Prototype that stores private data in MongoDB, uses OpenAI for scoring, and anchors **proofs** to a simple JS blockchain (no Solidity / Ethereum required).

## Features
- Email/password signup + Google OAuth (JWT)
- Create records (loan/job/nft/score)
- AI scoring via OpenAI (deterministic prompt, model versioning)
- Off-chain private data in MongoDB
- On-chain anchoring of proof hashes (simple JS blockchain)
- Verification endpoint that recomputes hash and checks chain included block

## Quick start (local with Docker)

1. Clone the repo:
```bash
git clone https://github.com/nilamdoc/ai-blockchain-proto.git
cd ai-blockchain-proto
