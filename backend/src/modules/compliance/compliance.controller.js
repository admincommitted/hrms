// HTTP handlers of /api/hr/compliance: read the request, call the compliance service, send the answer.
import * as compliance from './compliance.service.js';

const SERVER_ERROR = { success: false, message: 'Server Error' };

/** GET /api/hr/compliance/tds */
export async function getTDS(req, res) {
  try {
    const data = await compliance.getTDS();
    res.json({ success: true, data });
  } catch (err) {
    console.error('TDS Get Error:', err);
    res.status(500).json(SERVER_ERROR);
  }
}

/** POST /api/hr/compliance/tds/recalculate */
export async function recalculateTDS(req, res) {
  try {
    await compliance.recalculateTDS();
    res.json({ success: true, message: 'TDS recalculated successfully.' });
  } catch (err) {
    console.error('TDS Recalc Error:', err);
    res.status(500).json(SERVER_ERROR);
  }
}

/** GET /api/hr/compliance/leave-encashment */
export async function getLeaveEncashment(req, res) {
  try {
    const data = await compliance.getLeaveEncashment();
    res.json({ success: true, data });
  } catch (err) {
    console.error('Leave Encashment Get Error:', err);
    res.status(500).json(SERVER_ERROR);
  }
}

/** POST /api/hr/compliance/leave-encashment/process */
export async function processLeaveEncashment(req, res) {
  try {
    await compliance.processLeaveEncashment();
    res.json({ success: true, message: 'Leave encashment processed successfully.' });
  } catch (err) {
    console.error('Leave Encashment Process Error:', err);
    res.status(500).json(SERVER_ERROR);
  }
}
