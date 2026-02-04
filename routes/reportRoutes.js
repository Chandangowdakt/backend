import express from 'express';
import PDFDocument from 'pdfkit';
import Reading from '../models/Reading.js';
import Alert from '../models/Alert.js';

const router = express.Router();

router.get('/latest/:userId?', async (req, res) => {
  try {
    const { userId } = req.params;
    const filter = userId && userId !== 'null' ? { userId } : {};
    const reading = await Reading.findOne(filter).sort({ createdAt: -1 });
    const alerts = await Alert.find(filter).sort({ createdAt: -1 }).limit(10);

    if (!reading) {
      return res.status(404).json({ success: false, message: 'No data' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="smartcardio-report.pdf"');

    const doc = new PDFDocument({ margin: 36 });
    doc.pipe(res);

    doc.fontSize(20).text('SmartCardio Report', { align: 'center' });
    doc.moveDown();

    doc.fontSize(11);
    doc.text(`Generated: ${new Date().toLocaleString()}`);
    doc.text(`Device ID: ${reading.deviceId || 'N/A'}`);
    doc.moveDown();

    doc.fontSize(14).text('Current Vitals');
    doc.moveDown(0.5);
    doc.fontSize(11);
    doc.text(`Heart Rate: ${reading.hr ?? '--'} bpm`);
    doc.text(`Blood Pressure: ${reading.sys ?? '--'}/${reading.dia ?? '--'} mmHg`);
    doc.text(`SpO2: ${reading.spo2 ?? '--'} %`);
    doc.moveDown();

    if (alerts.length) {
      doc.fontSize(14).text('Recent Alerts');
      doc.moveDown(0.5);
      doc.fontSize(11);
      alerts.forEach((a) => {
        doc.text(
          `• [${a.type}] ${a.message} (${new Date(a.createdAt).toLocaleString()})`
        );
      });
      doc.moveDown();
    }

    if (Array.isArray(reading.ecg) && reading.ecg.length > 40) {
      doc.addPage();
      doc.fontSize(14).text('ECG Snapshot', { align: 'left' });
      doc.moveDown(0.5);

      const ecg = reading.ecg.slice(0, 500);
      const w = doc.page.width - 72;
      const h = 200;
      const x0 = 36;
      const y0 = 100;

      const max = Math.max(...ecg);
      const min = Math.min(...ecg);
      const span = max - min || 1;

      doc.rect(x0, y0, w, h).stroke('#ffcccc');
      doc.save().clip().rect(x0, y0, w, h);

      for (let i = 0; i < ecg.length - 1; i++) {
        const x1 = x0 + (i / (ecg.length - 1)) * w;
        const x2 = x0 + ((i + 1) / (ecg.length - 1)) * w;

        const y1 = y0 + h - ((ecg[i] - min) / span) * h;
        const y2 = y0 + h - ((ecg[i + 1] - min) / span) * h;

        doc.moveTo(x1, y1).lineTo(x2, y2).stroke('#ff0000');
      }

      doc.restore();
    }

    doc.end();
  } catch (err) {
    console.error('report error:', err.message);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;