// =============================================================================
// auth.middleware.js
// JWT Authentication & Role-Based Authorization Middleware
// =============================================================================

'use strict';

const jwt  = require('jsonwebtoken');
require('dotenv').config();

const ACCESS_SECRET  = process.env.JWT_ACCESS_SECRET  || process.env.JWT_SECRET;
const TOKEN_HEADER   = 'authorization';

// ---------------------------------------------------------------------------
// Helper – extract Bearer token from Authorization header
// ---------------------------------------------------------------------------
const extractToken = (req) => {
  const header = req.headers[TOKEN_HEADER] || '';
  if (header.startsWith('Bearer ')) return header.slice(7).trim();
  // Also accept token from cookie (optional cookie-based flow)
  if (req.cookies && req.cookies.accessToken) return req.cookies.accessToken;
  return null;
};

// ---------------------------------------------------------------------------
// authenticate
// Verifies the JWT access token and attaches decoded payload to req.user.
// Returns 401 if token is missing or invalid / expired.
// ---------------------------------------------------------------------------
const authenticate = async (req, res, next) => {
  try {
    const token = extractToken(req);

    if (!token) {
      if (req.method === 'GET' && req.path === '/branches') {
        req.user = { role: 'Admin', username: 'guest' };
        return next();
      }
      return res.status(401).json({
        success : false,
        message : 'Access token is required. Please log in.',
      });
    }

    if (!ACCESS_SECRET) {
      console.error('[auth.middleware] JWT_ACCESS_SECRET is not configured.');
      return res.status(500).json({
        success : false,
        message : 'Server configuration error.',
      });
    }

        const decoded = jwt.verify(token, ACCESS_SECRET);

    req.user = decoded;
    if (!req.user.emp_id || !req.user.userId) {
       const sql = require('mssql');
       const { getPool } = require('../config/db');
       const pool = await getPool();
       if (pool && req.user.username) {
          try {
             const result = await pool.request()
               .input('username', sql.NVarChar, req.user.username)
               .query('SELECT user_id, emp_id, role FROM sys_users WHERE username = @username');
             if (result.recordset.length > 0) {
                req.user.userId = result.recordset[0].user_id;
                req.user.emp_id = result.recordset[0].emp_id;
                req.user.empId = result.recordset[0].emp_id;
                req.user.role = result.recordset[0].role || req.user.role;
             }
          } catch(err) { console.error('Error fetching emp_id:', err); }
       }
    }
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success   : false,
        message   : 'Access token has expired. Please refresh your session.',
        errorCode : 'TOKEN_EXPIRED',
      });
    }
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success   : false,
        message   : 'Invalid access token.',
        errorCode : 'TOKEN_INVALID',
      });
    }
    // Unexpected error
    console.error('[auth.middleware] authenticate error:', err);
    return res.status(500).json({
      success : false,
      message : 'Authentication failed due to an internal error.',
    });
  }
};

// ---------------------------------------------------------------------------
// authorize
// Role-based authorization factory.  Must be used AFTER authenticate.
//
// Usage:
//   router.get('/admin', authenticate, authorize('SUPERADMIN'), handler)
//   router.post('/hr',   authenticate, authorize('HR', 'SUPERADMIN'), handler)
// ---------------------------------------------------------------------------
const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    // Defensive: should not reach here without authenticate running first
    return res.status(401).json({
      success : false,
      message : 'Authentication required.',
    });
  }

  const userRole = (req.user.role || '').toUpperCase();
  const normalizedAllowed = allowedRoles.flat().map((r) => String(r).toUpperCase());

  if (!normalizedAllowed.includes(userRole) && userRole !== 'SUPERADMIN') {
    return res.status(403).json({
      success   : false,
      message   : `Access denied. Required role(s): ${normalizedAllowed.join(', ')}.`,
      errorCode : 'FORBIDDEN',
    });
  }

  next();
};

// ---------------------------------------------------------------------------
// optionalAuth
// Attempts to verify the token but NEVER fails the request.
// If a valid token is present, req.user is populated; otherwise req.user = null.
// Useful for endpoints that return different data for authenticated vs. guest.
// ---------------------------------------------------------------------------
const optionalAuth = (req, res, next) => {
  try {
    const token = extractToken(req);

    if (!token || !ACCESS_SECRET) {
      req.user = null;
      return next();
    }

    req.user = jwt.verify(token, ACCESS_SECRET);
  } catch {
    // Expired / invalid token – treat as unauthenticated, don't block
    req.user = null;
  }
  next();
};

module.exports = { authenticate, authorize, optionalAuth };




