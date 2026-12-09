// Authentication: login, logout, token refresh, password change / reset, the signed-in user.
//
// Tables used:
//   sys_users           – user credentials and account state
//   emp_master          – employee profile linked to sys_users
//   sys_refresh_tokens  – refresh token store (sliding expiry)
//   sys_password_resets – one-time password reset tokens
//   sys_audit_log       – security audit trail
//
// Token strategy:
//   Access  token – JWT, 8 h,  signed with JWT_ACCESS_SECRET
//   Refresh token – JWT, 7 d,  signed with JWT_REFRESH_SECRET
//                              + stored hashed in sys_refresh_tokens
import 'dotenv/config';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { sql, getPool } from '../../config/db.js';

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET;
export const ACCESS_EXPIRES = process.env.JWT_ACCESS_EXPIRES || '8h';
const REFRESH_EXPIRES_SEC = parseInt(process.env.JWT_REFRESH_EXPIRES_SEC || String(7 * 24 * 60 * 60), 10); // 7 days
const MAX_LOGIN_ATTEMPTS = parseInt(process.env.MAX_LOGIN_ATTEMPTS || '5', 10);
const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS || '12', 10);
const RESET_TOKEN_TTL_MIN = parseInt(process.env.RESET_TOKEN_TTL_MIN || '30', 10);

/** An answer the controller sends as it is: `status` + { success: false, message, ...extra }. */
const failure = (status, message, extra = {}) => Object.assign(new Error(message), { status, extra, isAnswer: true });

const generateAccessToken = (payload) => jwt.sign(payload, ACCESS_SECRET, { expiresIn: ACCESS_EXPIRES });

const generateRefreshToken = (payload) => jwt.sign(payload, REFRESH_SECRET, { expiresIn: `${REFRESH_EXPIRES_SEC}s` });

/** SHA-256 hex digest – refresh and reset tokens are only stored hashed. */
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

/** Writes a row to sys_audit_log; a failure is only logged, it never fails the request. */
async function writeAuditLog({ userId = null, action, detail = null, ipAddress = null, status = 'SUCCESS' }) {
  try {
    const pool = await getPool();
    await pool
      .request()
      .input('user_id', sql.Int, userId)
      .input('action', sql.NVarChar(200), action)
      .input('detail', sql.NVarChar(sql.MAX), detail)
      .input('ip_address', sql.NVarChar(50), ipAddress)
      .input('status', sql.NVarChar(20), status)
      .query(`
        INSERT INTO sys_audit_log (user_id, action, detail, ip_address, status, created_at)
        VALUES (@user_id, @action, @detail, @ip_address, @status, GETDATE())
      `);
  } catch (auditErr) {
    // Never let audit failures crash the main request
    console.error('[auth.controller] Audit log write failed:', auditErr.message);
  }
}

async function deleteRefreshTokens(pool, userId) {
  await pool
    .request()
    .input('user_id', sql.Int, userId)
    .query(`DELETE FROM sys_refresh_tokens WHERE user_id = @user_id`);
}

async function insertRefreshToken(pool, { userId, tokenHash, expiresAt, ipAddress }) {
  await pool
    .request()
    .input('user_id', sql.Int, userId)
    .input('token_hash', sql.NVarChar(255), tokenHash)
    .input('expires_at', sql.DateTime, expiresAt)
    .input('ip_address', sql.NVarChar(50), ipAddress)
    .query(`
        INSERT INTO sys_refresh_tokens (user_id, token_hash, expires_at, ip_address, created_at)
        VALUES (@user_id, @token_hash, @expires_at, @ip_address, GETDATE())
      `);
}

/** A new access + refresh token pair for the payload, with the refresh token's hash and expiry. */
function issueTokens(payload) {
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);
  return {
    accessToken,
    refreshToken,
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + REFRESH_EXPIRES_SEC * 1000),
  };
}

async function findLoginUser(pool, username) {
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
  return userResult.recordset[0];
}

/** Wrong password: count the attempt, lock the account at the limit, then answer 403 (locked) or 401. */
async function failPasswordAttempt(pool, user, ipAddress) {
  const newAttempts = (user.login_attempts || 0) + 1;
  const lockAccount = newAttempts >= MAX_LOGIN_ATTEMPTS;

  await pool
    .request()
    .input('user_id', sql.Int, user.user_id)
    .input('login_attempts', sql.Int, newAttempts)
    .input('is_locked', sql.Bit, lockAccount ? 1 : 0)
    .query(`
          UPDATE sys_users
          SET    login_attempts = @login_attempts,
                 is_locked      = @is_locked
          WHERE  user_id        = @user_id
        `);

  await writeAuditLog({
    userId: user.user_id,
    action: 'LOGIN_FAILED',
    detail: `Wrong password. Attempt ${newAttempts}/${MAX_LOGIN_ATTEMPTS}.${lockAccount ? ' Account locked.' : ''}`,
    ipAddress,
    status: 'FAILED',
  });

  if (lockAccount) {
    throw failure(403, `Too many failed attempts. Your account has been locked. Please contact your administrator.`, { errorCode: 'ACCOUNT_LOCKED' });
  }
  throw failure(401, `Invalid username or password. ${MAX_LOGIN_ATTEMPTS - newAttempts} attempt(s) remaining.`, {
    remainingAttempts: MAX_LOGIN_ATTEMPTS - newAttempts,
  });
}

/** POST /login: checks the account and password, rotates the refresh token, returns the `data` of the answer. */
export async function login(username, password, ipAddress) {
  const pool = await getPool();

  const user = await findLoginUser(pool, username);

  // User not found – intentionally generic message (security)
  if (!user) {
    await writeAuditLog({ action: 'LOGIN_FAILED', detail: `Unknown username: ${username}`, ipAddress, status: 'FAILED' });
    throw failure(401, 'Invalid username or password.');
  }

  if (user.is_locked) {
    await writeAuditLog({ userId: user.user_id, action: 'LOGIN_FAILED', detail: 'Account is locked.', ipAddress, status: 'FAILED' });
    throw failure(403, 'Your account has been locked. Please contact HR or your system administrator.', { errorCode: 'ACCOUNT_LOCKED' });
  }

  if (!user.is_active) {
    await writeAuditLog({ userId: user.user_id, action: 'LOGIN_FAILED', detail: 'Account inactive.', ipAddress, status: 'FAILED' });
    throw failure(403, 'Your account is inactive. Please contact HR.', { errorCode: 'ACCOUNT_INACTIVE' });
  }

  const passwordMatch = await bcrypt.compare(password, user.password_hash);
  if (!passwordMatch) await failPasswordAttempt(pool, user, ipAddress);

  const tokens = issueTokens({ userId: user.user_id, username: user.username, role: user.role, empId: user.emp_id });

  // Persist refresh token (rotate – delete old, insert new)
  await deleteRefreshTokens(pool, user.user_id);
  await insertRefreshToken(pool, { userId: user.user_id, tokenHash: tokens.tokenHash, expiresAt: tokens.expiresAt, ipAddress });

  // Update last_login & reset login_attempts
  await pool
    .request()
    .input('user_id', sql.Int, user.user_id)
    .query(`
        UPDATE sys_users
        SET    last_login      = GETDATE(),
               login_attempts = 0
        WHERE  user_id        = @user_id
      `);

  await writeAuditLog({
    userId: user.user_id,
    action: 'LOGIN_SUCCESS',
    detail: `User "${user.username}" logged in successfully.`,
    ipAddress,
    status: 'SUCCESS',
  });

  return {
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    expiresIn: ACCESS_EXPIRES,
    user: {
      userId: user.user_id,
      username: user.username,
      role: user.role,
      empId: user.emp_id,
      empCode: user.emp_code,
      fullName: `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username,
      email: user.email,
      department: user.department,
      designation: user.designation,
      lastLogin: user.last_login,
    },
  };
}

/** POST /logout: drops the given refresh token, or every session of the user when none is given. */
export async function logout(userId, refreshToken, ipAddress) {
  const pool = await getPool();

  if (refreshToken) {
    const tokenHash = hashToken(refreshToken);
    await pool
      .request()
      .input('user_id', sql.Int, userId)
      .input('token_hash', sql.NVarChar(255), tokenHash)
      .query(`
          DELETE FROM sys_refresh_tokens
          WHERE  user_id    = @user_id
          AND    token_hash = @token_hash
        `);
  } else {
    // Invalidate ALL sessions for the user
    await deleteRefreshTokens(pool, userId);
  }

  await writeAuditLog({ userId, action: 'LOGOUT', detail: `User logged out.`, ipAddress, status: 'SUCCESS' });
}

/** POST /refresh-token: checks the refresh token (signature + DB store), rotates it, returns the `data` of the answer. */
export async function refreshToken(incomingToken, ipAddress) {
  let decoded;
  try {
    decoded = jwt.verify(incomingToken, REFRESH_SECRET);
  } catch (jwtErr) {
    const expired = jwtErr.name === 'TokenExpiredError';
    throw failure(401, expired ? 'Refresh token has expired. Please log in again.' : 'Invalid refresh token.', {
      errorCode: expired ? 'REFRESH_TOKEN_EXPIRED' : 'REFRESH_TOKEN_INVALID',
    });
  }

  const tokenHash = hashToken(incomingToken);
  const pool = await getPool();

  const storedResult = await pool
    .request()
    .input('user_id', sql.Int, decoded.userId)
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
    await deleteRefreshTokens(pool, decoded.userId);
    await writeAuditLog({
      userId: decoded.userId,
      action: 'REFRESH_TOKEN_REUSE',
      detail: 'Possible token reuse detected. All sessions invalidated.',
      ipAddress,
      status: 'FAILED',
    });
    throw failure(401, 'Refresh token is invalid or has already been used. Please log in again.', { errorCode: 'REFRESH_TOKEN_INVALID' });
  }

  const stored = storedResult.recordset[0];
  if (!stored.is_active || stored.is_locked) {
    throw failure(403, 'Account is inactive or locked. Please contact your administrator.', { errorCode: 'ACCOUNT_UNAVAILABLE' });
  }

  // Rotate – delete old, issue new pair
  const tokens = issueTokens({ userId: decoded.userId, username: stored.username, role: stored.role, empId: stored.emp_id });
  await deleteRefreshTokens(pool, decoded.userId);
  await insertRefreshToken(pool, { userId: decoded.userId, tokenHash: tokens.tokenHash, expiresAt: tokens.expiresAt, ipAddress });

  return { accessToken: tokens.accessToken, refreshToken: tokens.refreshToken, expiresIn: ACCESS_EXPIRES };
}

/** POST /change-password: checks the current password, stores the new hash and ends every session. */
export async function changePassword({ userId, username, currentPassword, newPassword, ipAddress }) {
  const pool = await getPool();

  const userResult = await pool
    .request()
    .input('user_id', sql.Int, userId)
    .query(`SELECT password_hash FROM sys_users WHERE user_id = @user_id AND is_active = 1`);

  if (!userResult.recordset.length) throw failure(404, 'User account not found.');

  const { password_hash } = userResult.recordset[0];

  const isMatch = await bcrypt.compare(currentPassword, password_hash);
  if (!isMatch) {
    await writeAuditLog({ userId, action: 'CHANGE_PASSWORD_FAILED', detail: 'Wrong current password provided.', ipAddress, status: 'FAILED' });
    throw failure(401, 'Current password is incorrect.');
  }

  const isSame = await bcrypt.compare(newPassword, password_hash);
  if (isSame) throw failure(400, 'New password must be different from your current password.');

  const newHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);

  await pool
    .request()
    .input('user_id', sql.Int, userId)
    .input('password_hash', sql.NVarChar(255), newHash)
    .query(`
        UPDATE sys_users
        SET    password_hash        = @password_hash,
               password_changed_at = GETDATE(),
               must_change_password = 0
        WHERE  user_id = @user_id
      `);

  // Invalidate all refresh tokens so existing sessions re-authenticate
  await deleteRefreshTokens(pool, userId);

  await writeAuditLog({
    userId,
    action: 'CHANGE_PASSWORD_SUCCESS',
    detail: `Password changed for user "${username}".`,
    ipAddress,
    status: 'SUCCESS',
  });
}

/**
 * POST /forgot-password: stores a one-time reset token for an active user with that email.
 * Returns the `data` of the answer: the token outside production, {} otherwise and when the email is unknown
 * (the answer never tells whether the email is registered).
 */
export async function forgotPassword(email, ipAddress) {
  const pool = await getPool();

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

  // Do not reveal that the email isn't registered
  if (!result.recordset.length) return {};

  const user = result.recordset[0];

  // A secure random token (not JWT – stored hashed in DB)
  const rawToken = crypto.randomBytes(48).toString('hex'); // 96-char hex string
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MIN * 60 * 1000);

  await pool
    .request()
    .input('user_id', sql.Int, user.user_id)
    .input('token_hash', sql.NVarChar(255), tokenHash)
    .input('expires_at', sql.DateTime, expiresAt)
    .query(`
        -- Remove any existing reset token for this user first
        DELETE FROM sys_password_resets WHERE user_id = @user_id;

        INSERT INTO sys_password_resets (user_id, token_hash, expires_at, created_at)
        VALUES (@user_id, @token_hash, @expires_at, GETDATE())
      `);

  await writeAuditLog({
    userId: user.user_id,
    action: 'FORGOT_PASSWORD',
    detail: `Password reset requested for email: ${email}`,
    ipAddress,
    status: 'SUCCESS',
  });

  // TODO: Send email via nodemailer / SendGrid
  //  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${rawToken}`;
  //  await sendResetEmail(user.email, user.username, resetUrl);
  //
  //  For now, the raw token is returned in the response in non-production.
  //  In production REMOVE the `token` field and rely solely on email delivery.
  const responseData = {};
  if (process.env.NODE_ENV !== 'production') {
    responseData.resetToken = rawToken; // DEV ONLY – remove in prod
    responseData.expiresAt = expiresAt;
  }
  return responseData;
}

/** POST /reset-password: sets the new password with a valid reset token, unlocks the account, ends every session. */
export async function resetPassword(token, newPassword, ipAddress) {
  const tokenHash = hashToken(token);
  const pool = await getPool();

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
    throw failure(400, 'Password reset link is invalid or has expired. Please request a new one.', { errorCode: 'RESET_TOKEN_INVALID' });
  }

  const { user_id, username } = tokenResult.recordset[0];

  const newHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);

  await pool
    .request()
    .input('user_id', sql.Int, user_id)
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
    userId: user_id,
    action: 'RESET_PASSWORD_SUCCESS',
    detail: `Password reset successful for user "${username}".`,
    ipAddress,
    status: 'SUCCESS',
  });
}

/** GET /me: the signed-in user with the linked employee, shaped for the answer. */
export async function getMe(userId) {
  const pool = await getPool();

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

  if (!result.recordset.length) throw failure(404, 'User profile not found.');

  const u = result.recordset[0];
  return {
    userId: u.user_id,
    username: u.username,
    role: u.role,
    mustChangePassword: u.must_change_password,
    lastLogin: u.last_login,
    accountCreatedAt: u.account_created_at,
    employee: {
      empId: u.emp_id,
      empCode: u.emp_code,
      fullName: `${u.first_name || ''} ${u.last_name || ''}`.trim(),
      firstName: u.first_name,
      lastName: u.last_name,
      email: u.email,
      phone: u.phone,
      department: u.department,
      designation: u.designation,
      dateOfJoining: u.date_of_joining,
      employmentType: u.employment_type,
      managerId: u.manager_id,
      profilePhotoUrl: u.profile_photo_url,
    },
  };
}
