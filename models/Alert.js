import mongoose from 'mongoose';

const alertSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    type: { type: String, required: true },
    message: { type: String, required: true },
    hr: Number,
    spo2: Number,
    sys: Number,
    dia: Number,
  },
  { timestamps: true }
);

export default mongoose.model('Alert', alertSchema);