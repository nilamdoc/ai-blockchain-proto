import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  email: { type: String, unique: true, sparse: true },
  passwordHash: String,
  googleId: { type: String, index: true, sparse: true },
  did: String,
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('User', UserSchema);
