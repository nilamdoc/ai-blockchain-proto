import express from 'express';
import mongoose from 'mongoose';
import passport from 'passport';
import setupPassport from './auth/passport.js';
import authRoutes from './routes/authRoutes.js';
import recordRoutes from './routes/recordRoutes.js';
import { MONGO_URI, PORT } from './config.js';

const app = express();
app.use(express.json());

await mongoose.connect(MONGO_URI, {});

setupPassport();
app.use(passport.initialize());

// routes
app.use('/auth', authRoutes);
app.use('/api/records', recordRoutes);

// health
app.get('/', (req, res) => res.send({ ok: true }));

app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
