// =============================================================================
// errorHandler.js
// Centralised Express Error-Handling Middleware
// =============================================================================
//
// Handles:
//   - express-validator  ValidationError arrays
//   - SQL Server errors  (duplicate key, constraint violations, etc.)
//   - JWT errors         (expired, invalid)
//   - Generic 500        (all unhandled errors)
//
// All responses follow: { success: false, message: '...', [errors: [...]] }
// =============================================================================

'use strict';

const { validationResult } = require('express-validator');

// ---------------------------------------------------------------------------
// SQL Server error-code mappings
// ---------------------------------------------------------------------------
const SQL_ERROR_MAP = {
  2627 : { status: 409, message: 'Duplicate entry – a record with the same unique value already exists.' },
  2601 : { status: 409, message: 'Duplicate entry – unique index constraint violated.' },
  547  : { status: 409, message: 'Operation failed – a foreign key or check constraint was violated.' },
  515  : { status: 400, message: 'A required field is missing (NOT NULL constraint).' },
  8114 : { status: 400, message: 'Invalid data type provided for one or more fields.' },
  4060 : { status: 503, message: 'Cannot connect to the database. Please try again later.' },
  18456: { status: 503, message: 'Database authentication failed.' },
};

// ---------------------------------------------------------------------------
// Utility – determine if an object looks like an mssql / tedious SQL error
// ---------------------------------------------------------------------------
const isSqlError = (err) =>
  err &&
  (err.code === 'EREQUEST' ||
    err.code === 'ECONNREFUSED' ||
    err.name === 'RequestError' ||
    typeof err.number === 'number'); // mssql surfaces SQL error numbers here

// ---------------------------------------------------------------------------
// Utility – map SQL error to user-friendly response
// ---------------------------------------------------------------------------
const handleSqlError = (err, res) => {
  const errorNumber = err.number || (err.originalError && err.originalError.number);

  if (errorNumber && SQL_ERROR_MAP[errorNumber]) {
    const mapped = SQL_ERROR_MAP[errorNumber];
    return res.status(mapped.status).json({
      success   : false,
      message   : mapped.message,
      errorCode : `SQL_${errorNumber}`,
    });
  }

  // Connection / network issues
  if (err.code === 'ECONNREFUSED' || err.code === 'ESOCKET') {
    return res.status(503).json({
      success   : false,
      message   : 'Database is currently unavailable. Please try again later.',
      errorCode : 'DB_UNAVAILABLE',
    });
  }

  // Fallback for unrecognised SQL errors
  console.error('[errorHandler] SQL error:', {
    number  : errorNumber,
    code    : err.code,
    message : err.message,
  });
  return res.status(500).json({
    success   : false,
    message   : 'A database error occurred. Please contact support.',
    errorCode : 'DB_ERROR',
  });
};

// ---------------------------------------------------------------------------
// Utility – handle JWT errors that bubble up as thrown errors in controllers
// (auth.middleware handles them for protected routes, but extra safety here)
// ---------------------------------------------------------------------------
const handleJwtError = (err, res) => {
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success   : false,
      message   : 'Session has expired. Please log in again.',
      errorCode : 'TOKEN_EXPIRED',
    });
  }
  return res.status(401).json({
    success   : false,
    message   : 'Invalid token. Please log in again.',
    errorCode : 'TOKEN_INVALID',
  });
};

// ---------------------------------------------------------------------------
// validationErrorHandler
// Express middleware to intercept express-validator errors BEFORE they become
// controller logic.  Mount this directly after validation chains on a route.
//
// Usage:
//   router.post('/login', [...validations], validationErrorHandler, loginCtrl)
// ---------------------------------------------------------------------------
const validationErrorHandler = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map((e) => ({
      field   : e.path || e.param,
      message : e.msg,
      value   : e.value,
    }));

    return res.status(422).json({
      success : false,
      message : 'Validation failed. Please check the highlighted fields.',
      errors  : formatted,
    });
  }
  next();
};

// ---------------------------------------------------------------------------
// globalErrorHandler  (4-argument Express error handler)
// Mount LAST in app.js:  app.use(globalErrorHandler)
// ---------------------------------------------------------------------------
// eslint-disable-next-line no-unused-vars
const globalErrorHandler = (err, req, res, next) => {
  // ── 1. express-validator errors passed via next(err) ─────────────────────
  if (Array.isArray(err) && err.length && err[0].param !== undefined) {
    const formatted = err.map((e) => ({ field: e.param, message: e.msg }));
    return res.status(422).json({
      success : false,
      message : 'Validation failed.',
      errors  : formatted,
    });
  }

  // ── 2. Custom application errors (thrown with err.status) ─────────────────
  if (err.status && err.isOperational) {
    return res.status(err.status).json({
      success   : false,
      message   : err.message || 'An error occurred.',
      errorCode : err.errorCode || undefined,
    });
  }

  // ── 3. JWT errors ──────────────────────────────────────────────────────────
  if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError' || err.name === 'NotBeforeError') {
    return handleJwtError(err, res);
  }

  // ── 4. SQL Server / mssql errors ──────────────────────────────────────────
  if (isSqlError(err)) {
    return handleSqlError(err, res);
  }

  // ── 5. Multer / file-upload errors ────────────────────────────────────────
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      success   : false,
      message   : 'File size exceeds the allowed limit.',
      errorCode : 'FILE_TOO_LARGE',
    });
  }
  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return res.status(400).json({
      success   : false,
      message   : 'Unexpected file field in the upload.',
      errorCode : 'UNEXPECTED_FILE',
    });
  }

  // ── 6. SyntaxError from body-parser (malformed JSON) ─────────────────────
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success   : false,
      message   : 'Malformed JSON in request body.',
      errorCode : 'INVALID_JSON',
    });
  }

  // ── 7. Generic / unhandled error ──────────────────────────────────────────
  // Log the full error server-side but return a safe message to the client
  console.error('[errorHandler] Unhandled error:', {
    name    : err.name,
    message : err.message,
    stack   : process.env.NODE_ENV !== 'production' ? err.stack : undefined,
    url     : req.originalUrl,
    method  : req.method,
    ip      : req.ip,
    user    : req.user ? req.user.userId : 'unauthenticated',
  });

  return res.status(500).json({
    success   : false,
    message   : 'An unexpected internal server error occurred. Please try again later.',
    errorCode : 'INTERNAL_SERVER_ERROR',
    // Only expose error detail in non-production environments
    ...(process.env.NODE_ENV !== 'production' && { detail: err.message }),
  });
};

// ---------------------------------------------------------------------------
// notFoundHandler  – mount BEFORE globalErrorHandler
// app.use(notFoundHandler)
// ---------------------------------------------------------------------------
const notFoundHandler = (req, res) => {
  res.status(404).json({
    success   : false,
    message   : `Route not found: [${req.method}] ${req.originalUrl}`,
    errorCode : 'NOT_FOUND',
  });
};

module.exports = { globalErrorHandler, validationErrorHandler, notFoundHandler };
