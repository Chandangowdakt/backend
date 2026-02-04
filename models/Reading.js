import mongoose from 'mongoose';

const readingSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    deviceId: String,
    hr: Number,
    spo2: Number,
    sys: Number,
    dia: Number,
    ecg: [Number],
    ppg: [Number],
  },
  { timestamps: true }
);

export default mongoose.model('Reading', readingSchema);