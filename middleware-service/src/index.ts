// middleware-service/src/index.ts
import express from 'express';
import axios from 'axios';
import { BiometricSimulator } from './biometric-simulator';

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 4000;

// Config
const BACKEND_BASE_URL = process.env.BACKEND_BASE_URL!; // https://your-app.vercel.app
const BIOMETRIC_SECRET = process.env.BIOMETRIC_SHARED_SECRET!;
const OUTLET_ID = process.env.OUTLET_ID!; // outlet this device belongs to
const DEVICE_ID = process.env.DEVICE_ID || 'DEVICE-1';

// Retry helper
async function postWithRetry(url: string, payload: any, maxRetries = 3, delayMs = 2000) {
  let attempt = 0;
  while (attempt <= maxRetries) {
    try {
      const res = await axios.post(url, payload, {
        headers: {
          'Content-Type': 'application/json',
          'x-biometric-secret': BIOMETRIC_SECRET,
        },
        timeout: 10_000,
      });
      return res.data;
    } catch (err) {
      attempt++;
      if (attempt > maxRetries) {
        console.error(`Failed to POST after ${maxRetries} retries`, err);
        throw err;
      }
      console.warn(`POST failed, retrying in ${delayMs}ms...`, err);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

/**
 * Endpoint for a real biometric device to call.
 */
app.post('/device/punch', async (req, res) => {
  try {
    const { employeeId, timestamp } = req.body as {
      employeeId: string;
      timestamp?: string;
    };
    if (!employeeId) {
      return res.status(400).json({ error: 'employeeId required' });
    }

    const ts = timestamp ? new Date(timestamp) : new Date();

    const payload = {
      employeeId,
      outletId: OUTLET_ID,
      timestamp: ts.toISOString(),
      deviceId: DEVICE_ID,
    };

    const result = await postWithRetry(
      `${BACKEND_BASE_URL}/api/attendance/log`,
      payload,
    );

    res.json({ success: true, backend: result });
  } catch (err) {
    console.error('Error handling /device/punch', err);
    res.status(500).json({ error: 'Internal error' });
  }
});

/**
 * Simulate random punches for testing.
 */
app.post('/simulate/punch', async (req, res) => {
  try {
    const { employeeId } = req.body as { employeeId: string };
    if (!employeeId) return res.status(400).json({ error: 'employeeId required' });

    const simulator = new BiometricSimulator({ outletId: OUTLET_ID, deviceId: DEVICE_ID });
    const punch = simulator.generatePunch(employeeId, new Date());

    await postWithRetry(`${BACKEND_BASE_URL}/api/attendance/log`, punch);

    res.json({ success: true, punch });
  } catch (err) {
    console.error('Error handling /simulate/punch', err);
    res.status(500).json({ error: 'Internal error' });
  }
});

app.listen(PORT, () => {
  console.log(`Biometric middleware listening on port ${PORT}`);
});