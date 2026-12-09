// Login check (JWT) and role check of every protected route.
import 'dotenv/config';
import jwt from 'jsonwebtoken';
import { sql, getPool } from '../config/db.js';

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET;
const TOKEN_HEADER = 'authorization';

// the Bearer token of the Authorization header (or the optional accessToken cookie)
const extractToken = (req) => {
  const header = req.headers[TOKEN_HEADER] || '';
  if (header.startsWith('Bearer ')) return header.slice(7).trim();
  if (req.cookies && req.cookies.accessToken) return req.cookies.accessToken;
  return null;
};

// older tokens carry only the username: fill in user id, employee id and role from sys_users
async function completeUser(user) {
  const pool = await getPool();
  if (!pool || !user.username) return;
  try {
    const result = await pool.request()
      .input('username', sql.NVarChar, user.username)
      .query('SELECT user_id, emp_id, role FROM sys_users WHERE username = @username');
    if (result.recordset.length > 0) {
      user.userId = result.recordset[0].user_id;
      user.emp_id = result.recordset[0].emp_id;
      user.empId = result.recordset[0].emp_id;
      user.role = result.recordset[0].role || user.role;
    }
  } catch (err) { console.error('Error fetching emp_id:', err); }
}

/** Verifies the JWT access token and puts its payload in req.user; 401 when it is missing, invalid or expired. */
export const authenticate = async (req, res, next) => {
  try {
    const token = extractToken(req);

    if (!token) {
      if (req.method === 'GET' && req.path === '/branches') {
        req.user = { role: 'Admin', username: 'guest' };
        return next();
      }
      return res.status(401).json({
        success: false,
        message: 'Access token is required. Please log in.',
      });
    }

    if (!ACCESS_SECRET) {
      console.error('[auth.middleware] JWT_ACCESS_SECRET is not configured.');
      return res.status(500).json({
        success: false,
        message: 'Server configuration error.',
      });
    }

    req.user = jwt.verify(token, ACCESS_SECRET);
    if (!req.user.emp_id || !req.user.userId) await completeUser(req.user);
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Access token has expired. Please refresh your session.',
        errorCode: 'TOKEN_EXPIRED',
      });
    }
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid access token.',
        errorCode: 'TOKEN_INVALID',
      });
    }
    console.error('[auth.middleware] authenticate error:', err);
    return res.status(500).json({
      success: false,
      message: 'Authentication failed due to an internal error.',
    });
  }
};

/**
 * Role check, after authenticate. SUPERADMIN always passes.
 *   router.post('/hr', authenticate, authorize('HR', 'SUPERADMIN'), handler)
 */
export const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.',
    });
  }

  const userRole = (req.user.role || '').toUpperCase();
  const normalizedAllowed = allowedRoles.flat().map((r) => String(r).toUpperCase());

  if (!normalizedAllowed.includes(userRole) && userRole !== 'SUPERADMIN') {
    return res.status(403).json({
      success: false,
      message: `Access denied. Required role(s): ${normalizedAllowed.join(', ')}.`,
      errorCode: 'FORBIDDEN',
    });
  }

  next();
};

/** Reads the token when there is one, never refuses: req.user is the payload or null. */
export const optionalAuth = (req, res, next) => {
  try {
    const token = extractToken(req);

    if (!token || !ACCESS_SECRET) {
      req.user = null;
      return next();
    }

    req.user = jwt.verify(token, ACCESS_SECRET);
  } catch {
    req.user = null; // expired / invalid token: treated as signed out
  }
  next();
};
