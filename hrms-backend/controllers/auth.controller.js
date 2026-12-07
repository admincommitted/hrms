// =============================================================================
// auth.controller.js
// Authentication Controller – Login, Logout, Token Refresh, Password Management
// =============================================================================
//
// Tables used:
//   sys_users          – user credentials and account state
//   emp_master         – employee profile linked to sys_users
//   sys_refresh_tokens – refresh token store (sliding expiry)
//   sys_audit_log      – security audit trail
//
// Token strategy:
//   Access  token – JWT, 8 h,  signed with JWT_ACCESS_SECRET
//   Refresh token – JWT, 7 d,  signed with JWT_REFRESH_SECRET
//                              + stored hashed in sys_refresh_tokens
// =============================================================================

'use strict';

const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const crypto  = require('crypto');
const db = require('../config/db');
const sql = require('mssql');           // mssql pool / helpers
require('dotenv').config();

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const ACCESS_SECRET       = process.env.JWT_ACCESS_SECRET  || process.env.JWT_SECRET;
const REFRESH_SECRET      = process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET;
const ACCESS_EXPIRES      = process.env.JWT_ACCESS_EXPIRES  || '8h';
const REFRESH_EXPIRES_SEC = parseInt(process.env.JWT_REFRESH_EXPIRES_SEC  || String(7 * 24 * 60 * 60), 10); // 7 days
const MAX_LOGIN_ATTEMPTS  = parseInt(process.env.MAX_LOGIN_ATTEMPTS || '5', 10);
const BCRYPT_ROUNDS       = parseInt(process.env.BCRYPT_ROUNDS       || '12', 10);
const RESET_TOKEN_TTL_MIN = parseInt(process.env.RESET_TOKEN_TTL_MIN || '30', 10);

// ---------------------------------------------------------------------------
// Internal Helpers
// ---------------------------------------------------------------------------

/**
 * Generate a signed JWT access token.
 * @param {object} payload - Data to embed (userId, username, role, empId)
 * @returns {string} Signed JWT
 */
const generateAccessToken = (payload) =>
  jwt.sign(payload, ACCESS_SECRET, { expiresIn: ACCESS_EXPIRES });

/**
 * Generate a signed JWT refresh token.
 * @param {object} payload
 * @returns {string} Signed JWT
 */
const generateRefreshToken = (payload) =>
  jwt.sign(payload, REFRESH_SECRET, { expiresIn: `${REFRESH_EXPIRES_SEC}s` });

/**
 * Hash a string with SHA-256 – used to store refresh / reset tokens safely.
 * @param {string} token
 * @returns {string} Hex digest
 */
const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

/**
 * Write a row to sys_audit_log (fire-and-forget, non-blocking).
 * @param {object} params
 */
const writeAuditLog = async ({ userId = null, action, detail = null, ipAddress = null, status = 'SUCCESS' }) => {
  try {
    const pool = await db.getPool();
    await pool
      .request()
      .input('user_id',   sql.Int,          userId)
      .input('action',    sql.NVarChar(200), action)
      .input('detail',    sql.NVarChar(sql.MAX), detail)
      .input('ip_address',sql.NVarChar(50),  ipAddress)
      .input('status',    sql.NVarChar(20),  status)
      .query(`
        INSERT INTO sys_audit_log (user_id, action, detail, ip_address, status, created_at)
        VALUES (@user_id, @action, @detail, @ip_address, @status, GETDATE())
      `);
  } catch (auditErr) {
    // Never let audit failures crash the main request
    console.error('[auth.controller] Audit log write failed:', auditErr.message);
  }
};

/**
 * Extract the real client IP, honouring reverse-proxy headers.
 * @param {import('express').Request} req
 * @returns {string}
 */
const getClientIp = (req) =>
  (req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
  req.socket?.remoteAddress ||
  req.ip ||
  'unknown';

// ---------------------------------------------------------------------------
// POST /api/auth/login
// ---------------------------------------------------------------------------
const login = async (req, res, next) => {
  const { username, password } = req.body;
  const ipAddress = getClientIp(req);

  try {
    const pool = await db.getPool();

    // ── 1. Find user by username ─────────────────────────────────────────────
    const userResult = await pool
      .request()
      .input('username', sql.NVarChar(100), username.trim())
      .query(`
        SELECT
          u.user_id,
          u.username,
          u.password_hash,
          u.role,
          u.is_active,
          u.is_locked,
          u.login_attempts,
          u.last_login,
          u.emp_id,
          e.first_name,
          e.last_name,
          e.official_email AS email, d.dept_name AS department, ds.desig_name AS designation, e.emp_code FROM sys_users u LEFT JOIN emp_master e ON e.emp_id = u.emp_id LEFT JOIN mst_departments d ON e.dept_id = d.dept_id LEFT JOIN mst_designations ds ON e.desig_id = ds.desig_id
        WHERE  u.username = @username
      `);

    const user = userResult.recordset[0];

    // ── 2. User not found – intentionally generic message (security) ─────────
    if (!user) {
      await writeAuditLog({
        action    : 'LOGIN_FAILED',
        detail    : `Unknown username: ${username}`,
        ipAddress,
        status    : 'FAILED',
      });
      return res.status(401).json({
        success : false,
        message : 'Invalid username or password.',
      });
    }

    // ── 3. Account locked ────────────────────────────────────────────────────
    if (user.is_locked) {
      await writeAuditLog({
        userId    : user.user_id,
        action    : 'LOGIN_FAILED',
        detail    : 'Account is locked.',
        ipAddress,
        status    : 'FAILED',
      });
      return res.status(403).json({
        success   : false,
        message   : 'Your account has been locked. Please contact HR or your system administrator.',
        errorCode : 'ACCOUNT_LOCKED',
      });
    }

    // ── 4. Account inactive ──────────────────────────────────────────────────
    if (!user.is_active) {
      await writeAuditLog({
        userId    : user.user_id,
        action    : 'LOGIN_FAILED',
        detail    : 'Account inactive.',
        ipAddress,
        status    : 'FAILED',
      });
      return res.status(403).json({
        success   : false,
        message   : 'Your account is inactive. Please contact HR.',
        errorCode : 'ACCOUNT_INACTIVE',
      });
    }

    // ── 5. Verify password ───────────────────────────────────────────────────
    const passwordMatch = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatch) {
      // Increment login_attempts; lock if threshold reached
      const newAttempts = (user.login_attempts || 0) + 1;
      const lockAccount = newAttempts >= MAX_LOGIN_ATTEMPTS;

      await pool
        .request()
        .input('user_id',        sql.Int,     user.user_id)
        .input('login_attempts', sql.Int,     newAttempts)
        .input('is_locked',      sql.Bit,     lockAccount ? 1 : 0)
        .query(`
          UPDATE sys_users
          SET    login_attempts = @login_attempts,
                 is_locked      = @is_locked
          WHERE  user_id        = @user_id
        `);

      await writeAuditLog({
        userId    : user.user_id,
        action    : 'LOGIN_FAILED',
        detail    : `Wrong password. Attempt ${newAttempts}/${MAX_LOGIN_ATTEMPTS}.${lockAccount ? ' Account locked.' : ''}`,
        ipAddress,
        status    : 'FAILED',
      });

      if (lockAccount) {
        return res.status(403).json({
          success   : false,
          message   : `Too many failed attempts. Your account has been locked. Please contact your administrator.`,
          errorCode : 'ACCOUNT_LOCKED',
        });
      }

      return res.status(401).json({
        success          : false,
        message          : `Invalid username or password. ${MAX_LOGIN_ATTEMPTS - newAttempts} attempt(s) remaining.`,
        remainingAttempts: MAX_LOGIN_ATTEMPTS - newAttempts,
      });
    }

    // ── 6. Build JWT payload ─────────────────────────────────────────────────
    const tokenPayload = {
      userId   : user.user_id,
      username : user.username,
      role     : user.role,
      empId    : user.emp_id,
    };

    const accessToken  = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);
    const tokenHash    = hashToken(refreshToken);
    const expiresAt    = new Date(Date.now() + REFRESH_EXPIRES_SEC * 1000);

    // ── 7. Persist refresh token (rotate – delete old, insert new) ───────────
    await pool
      .request()
      .input('user_id', sql.Int, user.user_id)
      .query(`DELETE FROM sys_refresh_tokens WHERE user_id = @user_id`);

    await pool
      .request()
      .input('user_id',    sql.Int,          user.user_id)
      .input('token_hash', sql.NVarChar(255), tokenHash)
      .input('expires_at', sql.DateTime,      expiresAt)
      .input('ip_address', sql.NVarChar(50),  ipAddress)
      .query(`
        INSERT INTO sys_refresh_tokens (user_id, token_hash, expires_at, ip_address, created_at)
        VALUES (@user_id, @token_hash, @expires_at, @ip_address, GETDATE())
      `);

    // ── 8. Update last_login & reset login_attempts ──────────────────────────
    await pool
      .request()
      .input('user_id', sql.Int, user.user_id)
      .query(`
        UPDATE sys_users
        SET    last_login      = GETDATE(),
               login_attempts = 0
        WHERE  user_id        = @user_id
      `);

    // ── 9. Audit log ─────────────────────────────────────────────────────────
    await writeAuditLog({
      userId    : user.user_id,
      action    : 'LOGIN_SUCCESS',
      detail    : `User "${user.username}" logged in successfully.`,
      ipAddress,
      status    : 'SUCCESS',
    });

    // ── 10. Respond ──────────────────────────────────────────────────────────
    return res.status(200).json({
      success : true,
      message : 'Login successful.',
      data    : {
        accessToken,
        refreshToken,
        expiresIn : ACCESS_EXPIRES,
        user      : {
          userId       : user.user_id,
          username     : user.username,
          role         : user.role,
          empId        : user.emp_id,
          empCode : user.emp_code,
          fullName     : `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username,
          email        : user.email,
          department   : user.department,
          designation  : user.designation,
          lastLogin    : user.last_login,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

// ---------------------------------------------------------------------------
// POST /api/auth/logout
// ---------------------------------------------------------------------------
const logout = async (req, res, next) => {
  const { userId } = req.user;
  const ipAddress = getClientIp(req);

  try {
    const pool = await db.getPool();

    // Invalidate all refresh tokens for this user (single-device) or pass
    // a specific token hash from the request body to support multi-device.
    const { refreshToken } = req.body;

    if (refreshToken) {
      const tokenHash = hashToken(refreshToken);
      await pool
        .request()
        .input('user_id',    sql.Int,          userId)
        .input('token_hash', sql.NVarChar(255), tokenHash)
        .query(`
          DELETE FROM sys_refresh_tokens
          WHERE  user_id    = @user_id
          AND    token_hash = @token_hash
        `);
    } else {
      // Invalidate ALL sessions for the user
      await pool
        .request()
        .input('user_id', sql.Int, userId)
        .query(`DELETE FROM sys_refresh_tokens WHERE user_id = @user_id`);
    }

    await writeAuditLog({
      userId,
      action    : 'LOGOUT',
      detail    : `User logged out.`,
      ipAddress,
      status    : 'SUCCESS',
    });

    return res.status(200).json({
      success : true,
      message : 'Logged out successfully.',
    });
  } catch (err) {
    next(err);
  }
};

// ---------------------------------------------------------------------------
// POST /api/auth/refresh-token
// ---------------------------------------------------------------------------
const refreshToken = async (req, res, next) => {
  const { refreshToken: incomingToken } = req.body;
  const ipAddress = getClientIp(req);

  try {
    // ── 1. Verify JWT signature & expiry ────────────────────────────────────
    let decoded;
    try {
      decoded = jwt.verify(incomingToken, REFRESH_SECRET);
    } catch (jwtErr) {
      return res.status(401).json({
        success   : false,
        message   : jwtErr.name === 'TokenExpiredError'
          ? 'Refresh token has expired. Please log in again.'
          : 'Invalid refresh token.',
        errorCode : jwtErr.name === 'TokenExpiredError' ? 'REFRESH_TOKEN_EXPIRED' : 'REFRESH_TOKEN_INVALID',
      });
    }

    const tokenHash = hashToken(incomingToken);
    const pool      = await db.getPool();

    // ── 2. Validate against DB store ─────────────────────────────────────────
    const storedResult = await pool
      .request()
      .input('user_id',    sql.Int,          decoded.userId)
      .input('token_hash', sql.NVarChar(255), tokenHash)
      .query(`
        SELECT rt.token_id, rt.expires_at, u.is_active, u.is_locked,
               u.username, u.role, u.emp_id
        FROM   sys_refresh_tokens rt
        JOIN   sys_users          u  ON u.user_id = rt.user_id
        WHERE  rt.user_id    = @user_id
        AND    rt.token_hash = @token_hash
        AND    rt.expires_at > GETDATE()
      `);

    if (!storedResult.recordset.length) {
      // Token reuse detected or expired in DB – invalidate all sessions (security)
      await pool
        .request()
        .input('user_id', sql.Int, decoded.userId)
        .query(`DELETE FROM sys_refresh_tokens WHERE user_id = @user_id`);

      await writeAuditLog({
        userId    : decoded.userId,
        action    : 'REFRESH_TOKEN_REUSE',
        detail    : 'Possible token reuse detected. All sessions invalidated.',
        ipAddress,
        status    : 'FAILED',
      });

      return res.status(401).json({
        success   : false,
        message   : 'Refresh token is invalid or has already been used. Please log in again.',
        errorCode : 'REFRESH_TOKEN_INVALID',
      });
    }

    const stored = storedResult.recordset[0];

    if (!stored.is_active || stored.is_locked) {
      return res.status(403).json({
        success   : false,
        message   : 'Account is inactive or locked. Please contact your administrator.',
        errorCode : 'ACCOUNT_UNAVAILABLE',
      });
    }

    // ── 3. Rotate – delete old, issue new pair ────────────────────────────────
    const newPayload = {
      userId   : decoded.userId,
      username : stored.username,
      role     : stored.role,
      empId    : stored.emp_id,
    };

    const newAccessToken  = generateAccessToken(newPayload);
    const newRefreshToken = generateRefreshToken(newPayload);
    const newHash         = hashToken(newRefreshToken);
    const newExpiry       = new Date(Date.now() + REFRESH_EXPIRES_SEC * 1000);

    await pool
      .request()
      .input('user_id', sql.Int, decoded.userId)
      .query(`DELETE FROM sys_refresh_tokens WHERE user_id = @user_id`);

    await pool
      .request()
      .input('user_id',    sql.Int,          decoded.userId)
      .input('token_hash', sql.NVarChar(255), newHash)
      .input('expires_at', sql.DateTime,      newExpiry)
      .input('ip_address', sql.NVarChar(50),  ipAddress)
      .query(`
        INSERT INTO sys_refresh_tokens (user_id, token_hash, expires_at, ip_address, created_at)
        VALUES (@user_id, @token_hash, @expires_at, @ip_address, GETDATE())
      `);

    return res.status(200).json({
      success : true,
      message : 'Token refreshed successfully.',
      data    : {
        accessToken  : newAccessToken,
        refreshToken : newRefreshToken,
        expiresIn    : ACCESS_EXPIRES,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ---------------------------------------------------------------------------
// POST /api/auth/change-password   (authenticated)
// ---------------------------------------------------------------------------
const changePassword = async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  const { userId, username }             = req.user;
  const ipAddress                        = getClientIp(req);

  try {
    const pool = await db.getPool();

    // ── 1. Fetch current hash ────────────────────────────────────────────────
    const userResult = await pool
      .request()
      .input('user_id', sql.Int, userId)
      .query(`SELECT password_hash FROM sys_users WHERE user_id = @user_id AND is_active = 1`);

    if (!userResult.recordset.length) {
      return res.status(404).json({ success: false, message: 'User account not found.' });
    }

    const { password_hash } = userResult.recordset[0];

    // ── 2. Verify current password ───────────────────────────────────────────
    const isMatch = await bcrypt.compare(currentPassword, password_hash);
    if (!isMatch) {
      await writeAuditLog({
        userId,
        action    : 'CHANGE_PASSWORD_FAILED',
        detail    : 'Wrong current password provided.',
        ipAddress,
        status    : 'FAILED',
      });
      return res.status(401).json({
        success : false,
        message : 'Current password is incorrect.',
      });
    }

    // ── 3. Reject if new == current ──────────────────────────────────────────
    const isSame = await bcrypt.compare(newPassword, password_hash);
    if (isSame) {
      return res.status(400).json({
        success : false,
        message : 'New password must be different from your current password.',
      });
    }

    // ── 4. Hash & update ─────────────────────────────────────────────────────
    const newHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);

    await pool
      .request()
      .input('user_id',       sql.Int,          userId)
      .input('password_hash', sql.NVarChar(255), newHash)
      .query(`
        UPDATE sys_users
        SET    password_hash        = @password_hash,
               password_changed_at = GETDATE(),
               must_change_password = 0
        WHERE  user_id = @user_id
      `);

    // Invalidate all refresh tokens so existing sessions re-authenticate
    await pool
      .request()
      .input('user_id', sql.Int, userId)
      .query(`DELETE FROM sys_refresh_tokens WHERE user_id = @user_id`);

    await writeAuditLog({
      userId,
      action    : 'CHANGE_PASSWORD_SUCCESS',
      detail    : `Password changed for user "${username}".`,
      ipAddress,
      status    : 'SUCCESS',
    });

    return res.status(200).json({
      success : true,
      message : 'Password changed successfully. Please log in with your new password.',
    });
  } catch (err) {
    next(err);
  }
};

// ---------------------------------------------------------------------------
// POST /api/auth/forgot-password
// ---------------------------------------------------------------------------
const forgotPassword = async (req, res, next) => {
  const { email }   = req.body;
  const ipAddress   = getClientIp(req);

  try {
    const pool = await db.getPool();

    // Always return a generic success to prevent user enumeration
    const genericResponse = () =>
      res.status(200).json({
        success : true,
        message : 'If this email is registered, a password reset link has been sent.',
      });

    // ── 1. Look up user by email via emp_master ──────────────────────────────
    const result = await pool
      .request()
      .input('email', sql.NVarChar(255), email.toLowerCase())
      .query(`
        SELECT u.user_id, u.username, u.is_active, e.email
        FROM   sys_users  u
        JOIN   emp_master e ON e.emp_id = u.emp_id
        WHERE  LOWER(e.email) = @email
        AND    u.is_active    = 1
      `);

    if (!result.recordset.length) {
      // Do not reveal that the email isn't registered
      return genericResponse();
    }

    const user = result.recordset[0];

    // ── 2. Generate a secure random token (not JWT – stored hashed in DB) ────
    const rawToken   = crypto.randomBytes(48).toString('hex'); // 96-char hex string
    const tokenHash  = hashToken(rawToken);
    const expiresAt  = new Date(Date.now() + RESET_TOKEN_TTL_MIN * 60 * 1000);

    // ── 3. Persist reset token ────────────────────────────────────────────────
    await pool
      .request()
      .input('user_id',    sql.Int,          user.user_id)
      .input('token_hash', sql.NVarChar(255), tokenHash)
      .input('expires_at', sql.DateTime,      expiresAt)
      .query(`
        -- Remove any existing reset token for this user first
        DELETE FROM sys_password_resets WHERE user_id = @user_id;

        INSERT INTO sys_password_resets (user_id, token_hash, expires_at, created_at)
        VALUES (@user_id, @token_hash, @expires_at, GETDATE())
      `);

    await writeAuditLog({
      userId    : user.user_id,
      action    : 'FORGOT_PASSWORD',
      detail    : `Password reset requested for email: ${email}`,
      ipAddress,
      status    : 'SUCCESS',
    });

    // ── 4. TODO: Send email via nodemailer / SendGrid ─────────────────────────
    //  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${rawToken}`;
    //  await sendResetEmail(user.email, user.username, resetUrl);
    //
    //  For now, the raw token is returned in the response in non-production.
    //  In production REMOVE the `token` field and rely solely on email delivery.
    const responseData = {};
    if (process.env.NODE_ENV !== 'production') {
      responseData.resetToken   = rawToken;          // DEV ONLY – remove in prod
      responseData.expiresAt    = expiresAt;
    }

    return res.status(200).json({
      success : true,
      message : 'If this email is registered, a password reset link has been sent.',
      ...(Object.keys(responseData).length && { data: responseData }),
    });
  } catch (err) {
    next(err);
  }
};

// ---------------------------------------------------------------------------
// POST /api/auth/reset-password
// ---------------------------------------------------------------------------
const resetPassword = async (req, res, next) => {
  const { token, newPassword } = req.body;
  const ipAddress              = getClientIp(req);

  try {
    const tokenHash = hashToken(token);
    const pool      = await db.getPool();

    // ── 1. Validate reset token ───────────────────────────────────────────────
    const tokenResult = await pool
      .request()
      .input('token_hash', sql.NVarChar(255), tokenHash)
      .query(`
        SELECT pr.user_id, pr.expires_at, u.username, u.is_active
        FROM   sys_password_resets pr
        JOIN   sys_users           u  ON u.user_id = pr.user_id
        WHERE  pr.token_hash = @token_hash
        AND    pr.expires_at > GETDATE()
      `);

    if (!tokenResult.recordset.length) {
      return res.status(400).json({
        success   : false,
        message   : 'Password reset link is invalid or has expired. Please request a new one.',
        errorCode : 'RESET_TOKEN_INVALID',
      });
    }

    const { user_id, username } = tokenResult.recordset[0];

    // ── 2. Hash new password ─────────────────────────────────────────────────
    const newHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);

    // ── 3. Update password & clean up ────────────────────────────────────────
    await pool
      .request()
      .input('user_id',       sql.Int,          user_id)
      .input('password_hash', sql.NVarChar(255), newHash)
      .query(`
        UPDATE sys_users
        SET    password_hash        = @password_hash,
               password_changed_at = GETDATE(),
               must_change_password = 0,
               login_attempts       = 0,
               is_locked            = 0
        WHERE  user_id = @user_id;

        -- Consume the reset token (one-time use)
        DELETE FROM sys_password_resets WHERE user_id = @user_id;

        -- Invalidate all active sessions
        DELETE FROM sys_refresh_tokens WHERE user_id = @user_id;
      `);

    await writeAuditLog({
      userId    : user_id,
      action    : 'RESET_PASSWORD_SUCCESS',
      detail    : `Password reset successful for user "${username}".`,
      ipAddress,
      status    : 'SUCCESS',
    });

    return res.status(200).json({
      success : true,
      message : 'Password has been reset successfully. You can now log in with your new password.',
    });
  } catch (err) {
    next(err);
  }
};

// ---------------------------------------------------------------------------
// GET /api/auth/me   (authenticated)
// ---------------------------------------------------------------------------
const getMe = async (req, res, next) => {
  const { userId } = req.user;

  try {
    const pool = await db.getPool();

    const result = await pool
      .request()
      .input('user_id', sql.Int, userId)
      .query(`
        SELECT
          u.user_id,
          u.username,
          u.role,
          u.is_active,
          u.must_change_password,
          u.last_login,
          u.created_at           AS account_created_at,
          e.emp_id,
          e.emp_code,
          e.first_name,
          e.last_name,
          e.email,
          e.phone,
          e.department,
          e.designation,
          e.date_of_joining,
          e.employment_type,
          e.manager_id,
          e.profile_photo_url
        FROM   sys_users  u
        LEFT JOIN emp_master e ON e.emp_id = u.emp_id
        WHERE  u.user_id  = @user_id
        AND    u.is_active = 1
      `);

    if (!result.recordset.length) {
      return res.status(404).json({
        success : false,
        message : 'User profile not found.',
      });
    }

    const u = result.recordset[0];

    return res.status(200).json({
      success : true,
      message : 'User profile fetched successfully.',
      data    : {
        userId             : u.user_id,
        username           : u.username,
        role               : u.role,
        mustChangePassword : u.must_change_password,
        lastLogin          : u.last_login,
        accountCreatedAt   : u.account_created_at,
        employee           : {
          empId          : u.emp_id,
          empCode   : u.emp_code,
          fullName       : `${u.first_name || ''} ${u.last_name || ''}`.trim(),
          firstName      : u.first_name,
          lastName       : u.last_name,
          email          : u.email,
          phone          : u.phone,
          department     : u.department,
          designation    : u.designation,
          dateOfJoining  : u.date_of_joining,
          employmentType : u.employment_type,
          managerId      : u.manager_id,
          profilePhotoUrl: u.profile_photo_url,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------
module.exports = {
  login,
  logout,
  refreshToken,
  changePassword,
  forgotPassword,
  resetPassword,
  getMe,
};
