import express from 'express';
import Reading from '../models/Reading.js';
import Alert from '../models/Alert.js';

const router = express.Router();

router.get('/latest/:userId?', async (req, res) => {
  try {
    const { userId } = req.params;
    const filter = userId && userId !== 'null' ? { userId } : {};
    const reading = await Reading.findOne(filter).sort({ createdAt: -1 });
    return res.json({ success: true, reading });
  } catch (err) {
    console.error('latest error:', err.message);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.get('/history/:userId?', async (req, res) => {
  try {
    const { userId } = req.params;
    const filter = userId && userId !== 'null' ? { userId } : {};
    const readings = await Reading.find(filter).sort({ createdAt: -1 }).limit(200);
    return res.json({ success: true, readings });
  } catch (err) {
    console.error('history error:', err.message);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.get('/alerts/:userId?', async (req, res) => {
  try {
    const { userId } = req.params;
    const filter = userId && userId !== 'null' ? { userId } : {};
    const alerts = await Alert.find(filter).sort({ createdAt: -1 }).limit(50);
    return res.json({ success: true, alerts });
  } catch (err) {
    console.error('alerts error:', err.message);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.post('/push', async (req, res) => {
  try {
    const { userId, deviceId, hr, spo2, sys, dia, bpSys, bpDia, ecg, ppg } = req.body;

    const reading = await Reading.create({
      userId: userId || null,
      deviceId: deviceId || null,
      hr,
      spo2,
      sys: sys ?? bpSys ?? null,
      dia: dia ?? bpDia ?? null,
      ecg: Array.isArray(ecg) ? ecg : [],
      ppg: Array.isArray(ppg) ? ppg : [],
    });

    return res.json({ success: true, reading });
  } catch (err) {
    console.error('push error:', err.message);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;