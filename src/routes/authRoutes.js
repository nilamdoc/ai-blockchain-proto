import express from 'express';
import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import passport from 'passport';
import { JWT_SECRET } from '../config.js';

const router = express.Router();

router.post('/signup', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'missing' });
  const existing = await User.findOne({ email });
  if (existing) return res.status(400).json({ error: 'exists' });
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ email, passwordHash, did: `did:local:${Date.now()}:${Math.random()}` });
  const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, userId: user._id });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ error: 'no_user' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'bad_creds' });
  const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, userId: user._id });
});

// Google OAuth (start)
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

// Google OAuth callback
router.get('/google/callback', passport.authenticate('google', { session: false, failureRedirect: '/auth/google/failure' }), (req, res) => {
  // issue JWT and return it (redirect to frontend with token in query param recommended)
  const token = jwt.sign({ id: req.user._id }, JWT_SECRET, { expiresIn: '7d' });
  // For simplicity, return token as JSON
  res.json({ token, userId: req.user._id });
});

router.get('/google/failure', (req, res) => {
  res.status(401).json({ error: 'google_failed' });
});

export default router;
