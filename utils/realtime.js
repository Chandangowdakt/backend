import Alert from '../models/Alert.js';
import Reading from '../models/Reading.js';

export default function initRealtime(io) {
  console.log('✅ Realtime module initialised');

  const originalCreate = Reading.create.bind(Reading);

  Reading.create = async function patchedCreate(doc, ...rest) {
    const reading = await originalCreate(doc, ...rest);

    const payload = {
      _id: reading._id,
      hr: reading.hr,
      spo2: reading.spo2,
      sys: reading.sys,
      dia: reading.dia,
      ecg: reading.ecg,
      ppg: reading.ppg,
      deviceId: reading.deviceId,
      createdAt: reading.createdAt,
    };

    io.emit('realtime', payload);

    const alerts = [];

    if (typeof reading.hr === 'number') {
      if (reading.hr < 50 || reading.hr > 110) {
        alerts.push({
          type: 'HR',
          message: `Abnormal heart rate: ${reading.hr} bpm`,
          hr: reading.hr,
          spo2: reading.spo2,
          sys: reading.sys,
          dia: reading.dia,
        });
      }
    }

    if (typeof reading.spo2 === 'number' && reading.spo2 < 92) {
      alerts.push({
        type: 'SpO2',
        message: `Low SpO2: ${reading.spo2}%`,
        hr: reading.hr,
        spo2: reading.spo2,
        sys: reading.sys,
        dia: reading.dia,
      });
    }

    if (alerts.length) {
      const docs = await Alert.insertMany(
        alerts.map((a) => ({
          ...a,
          userId: reading.userId || null,
        }))
      );
      io.emit('alerts', docs);
    }

    return reading;
  };
}