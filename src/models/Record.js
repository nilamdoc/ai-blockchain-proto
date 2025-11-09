import mongoose from 'mongoose';

const RecordSchema = new mongoose.Schema({
  type: { type: String, enum: ['loan','job','nft','generic','score'], required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  payload: { type: mongoose.Schema.Types.Mixed },
  score: Number,
  modelVersion: String,
  proofHash: String,
  chainTx: String,
  chainHeight: Number,
  ipfsCid: String,
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Record', RecordSchema);
