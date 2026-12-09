// HTTP handlers of /api/auth: read the request, call auth.service, send the answer.
import * as authService from './auth.service.js';

/** The real client IP, honouring reverse-proxy headers. */
const getClientIp = (req) =>
  (req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
  req.socket?.remoteAddress ||
  req.ip ||
  'unknown';

/** A refused request of the service (wrong password, locked account …) is answered here; anything else goes to next. */
function sendFailure(res, next, err) {
  if (!err.isAnswer) return next(err);
  return res.status(err.status).json({ success: false, message: err.message, ...err.extra });
}

// POST /api/auth/login
export async function login(req, res, next) {
  const { username, password } = req.body;
  const ipAddress = getClientIp(req);
  try {
    const data = await authService.login(username, password, ipAddress);
    return res.status(200).json({ success: true, message: 'Login successful.', data });
  } catch (err) {
    return sendFailure(res, next, err);
  }
}

// POST /api/auth/logout
export async function logout(req, res, next) {
  const { userId } = req.user;
  const ipAddress = getClientIp(req);
  try {
    // Invalidate all refresh tokens for this user (single-device) or pass
    // a specific token hash from the request body to support multi-device.
    await authService.logout(userId, req.body.refreshToken, ipAddress);
    return res.status(200).json({ success: true, message: 'Logged out successfully.' });
  } catch (err) {
    return sendFailure(res, next, err);
  }
}

// POST /api/auth/refresh-token
export async function refreshToken(req, res, next) {
  const { refreshToken: incomingToken } = req.body;
  const ipAddress = getClientIp(req);
  try {
    const data = await authService.refreshToken(incomingToken, ipAddress);
    return res.status(200).json({ success: true, message: 'Token refreshed successfully.', data });
  } catch (err) {
    return sendFailure(res, next, err);
  }
}

// POST /api/auth/change-password   (authenticated)
export async function changePassword(req, res, next) {
  const { currentPassword, newPassword } = req.body;
  const { userId, username } = req.user;
  const ipAddress = getClientIp(req);
  try {
    await authService.changePassword({ userId, username, currentPassword, newPassword, ipAddress });
    return res.status(200).json({
      success: true,
      message: 'Password changed successfully. Please log in with your new password.',
    });
  } catch (err) {
    return sendFailure(res, next, err);
  }
}

// POST /api/auth/forgot-password  (always the same message, so nobody can test which emails are registered)
export async function forgotPassword(req, res, next) {
  const { email } = req.body;
  const ipAddress = getClientIp(req);
  try {
    const responseData = await authService.forgotPassword(email, ipAddress);
    return res.status(200).json({
      success: true,
      message: 'If this email is registered, a password reset link has been sent.',
      ...(Object.keys(responseData).length && { data: responseData }),
    });
  } catch (err) {
    return sendFailure(res, next, err);
  }
}

// POST /api/auth/reset-password
export async function resetPassword(req, res, next) {
  const { token, newPassword } = req.body;
  const ipAddress = getClientIp(req);
  try {
    await authService.resetPassword(token, newPassword, ipAddress);
    return res.status(200).json({
      success: true,
      message: 'Password has been reset successfully. You can now log in with your new password.',
    });
  } catch (err) {
    return sendFailure(res, next, err);
  }
}

// GET /api/auth/me   (authenticated)
export async function getMe(req, res, next) {
  const { userId } = req.user;
  try {
    const data = await authService.getMe(userId);
    return res.status(200).json({ success: true, message: 'User profile fetched successfully.', data });
  } catch (err) {
    return sendFailure(res, next, err);
  }
}
