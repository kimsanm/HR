import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { handleVerifyFace, handlePayrollInsights } from './src/server/api';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

app.post('/api/verify-face', async (req, res) => {
  try {
    const result = await handleVerifyFace(req.body);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Error verifying face' });
  }
});

app.post('/api/payroll-insights', async (req, res) => {
  try {
    const result = await handlePayrollInsights(req.body);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Error generating payroll insights' });
  }
});

app.use(express.static(path.join(__dirname, 'dist')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Smart HR & Payroll production server running on port ${PORT}`);
});
