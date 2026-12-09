// HTTP handlers of /api/hr/appraisals (HR only). The answers keep their old shape: the plain list, { msg } objects
// and a plain-text 'Server Error' on failure.
import * as appraisalsService from './appraisals.service.js';

// GET /
export async function getAllAppraisals(req, res) {
  try {
    res.json(await appraisalsService.getAllAppraisals());
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
}

// PUT /:id   { status, suggested_inc_percent }
export async function updateAppraisal(req, res) {
  try {
    const { id } = req.params;
    const { status, suggested_inc_percent } = req.body;
    const updated = await appraisalsService.updateAppraisal(id, { status, suggested_inc_percent });
    if (!updated) return res.status(400).json({ msg: 'No fields to update' });
    res.json({ msg: 'Appraisal updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
}

// POST /publish   salaries of the HR APPROVED appraisals go up, the appraisals become PUBLISHED
export async function publishAppraisals(req, res) {
  try {
    const published = await appraisalsService.publishAppraisals();
    if (!published) return res.status(400).json({ msg: 'No HR APPROVED appraisals found to publish.' });
    res.json({ msg: 'Appraisals published and salaries updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
}
