// HTTP handlers of the employee profile photo (self or HR):
//   PUT    /:id/photo   body: { image: "data:image/jpeg;base64,..." }
//   DELETE /:id/photo
import * as photoService from './photo.service.js';

function sendError(res, err, where, message) {
  if (err.isAnswer) return res.status(err.status).json({ success: false, message: err.message });
  console.error(`[photo.controller] ${where}:`, err);
  return res.status(500).json({ success: false, message, error: err.message });
}

export async function setPhoto(req, res) {
  try {
    const data = await photoService.setPhoto(req.params.id, req.user, req.body?.image);
    return res.json({ success: true, message: 'Photo updated.', data });
  } catch (err) {
    return sendError(res, err, 'setPhoto', 'Could not save the photo.');
  }
}

export async function removePhoto(req, res) {
  try {
    const data = await photoService.removePhoto(req.params.id, req.user);
    return res.json({ success: true, message: 'Photo removed.', data });
  } catch (err) {
    return sendError(res, err, 'removePhoto', 'Could not remove the photo.');
  }
}
