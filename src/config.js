import dotenv from 'dotenv';
dotenv.config();

export const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ai_blockchain';
export const PORT = parseInt(process.env.PORT || '4000', 10);
export const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';
export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
export const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
export const GOOGLE_CALLBACK_URL = process.env.GOOGLE_CALLBACK_URL || 'http://localhost:4000/auth/google/callback';
export const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
export const CHAIN_DB_FILE = process.env.CHAIN_DB_FILE || './chain_db.json';
