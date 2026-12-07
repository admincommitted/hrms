// =============================================================================
// auth.routes.js
// Authentication Route Definitions
// =============================================================================

'use strict';

const express = require('express');
const { body } = require('express-validator');

const authController               = require('../controllers/auth.controller');
const { authenticate }             = require('../middleware/auth.middleware');
const { validationErrorHandler }   = require('../middleware/errorHandler');

const router = express.Router();

// ---------------------------------------------------------------------------
// Validation chains (reusable)
// ---------------------------------------------------------------------------
const loginValidation = [
  body('username')
    .trim()
    .notEmpty().withMessage('Username is required.')
    .isLength({ max: 100 }).withMessage('Username must not exceed 100 characters.'),
  body('password')
    .notEmpty().withMessage('Password is required.')
    .isLength({ max: 200 }).withMessage('Password too long.'),
];

const changePasswordValidation = [
  body('currentPassword')
    .notEmpty().withMessage('Current password is required.'),
  body('newPassword')
    .notEmpty().withMessage('New password is required.')
    .isLength({ min: 8 }).withMessage('New password must be at least 8 characters.')
    .matches(/[A-Z]/).withMessage('New password must contain at least one uppercase letter.')
    .matches(/[a-z]/).withMessage('New password must contain at least one lowercase letter.')
    .matches(/\d/).withMessage('New password must contain at least one number.')
    .matches(/[\W_]/).withMessage('New password must contain at least one special character.'),
  body('confirmPassword')
    .notEmpty().withMessage('Confirm password is required.')
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) throw new Error('Passwords do not match.');
      return true;
    }),
];

const forgotPasswordValidation = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required.')
    .isEmail().withMessage('A valid email address is required.')
    .normalizeEmail(),
];

const resetPasswordValidation = [
  body('token')
    .trim()
    .notEmpty().withMessage('Reset token is required.'),
  body('newPassword')
    .notEmpty().withMessage('New password is required.')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters.')
    .matches(/[A-Z]/).withMessage('Must contain at least one uppercase letter.')
    .matches(/[a-z]/).withMessage('Must contain at least one lowercase letter.')
    .matches(/\d/).withMessage('Must contain at least one number.')
    .matches(/[\W_]/).withMessage('Must contain at least one special character.'),
  body('confirmPassword')
    .notEmpty().withMessage('Confirm password is required.')
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) throw new Error('Passwords do not match.');
      return true;
    }),
];

const refreshTokenValidation = [
  body('refreshToken')
    .trim()
    .notEmpty().withMessage('Refresh token is required.'),
];

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user and return access + refresh tokens
 * @access  Public
 */
router.post(
  '/login',
  loginValidation,
  validationErrorHandler,
  authController.login,
);

/**
 * @route   POST /api/auth/logout
 * @desc    Invalidate refresh token and clear session
 * @access  Private
 */
router.post(
  '/logout',
  authenticate,
  authController.logout,
);

/**
 * @route   POST /api/auth/refresh-token
 * @desc    Exchange a valid refresh token for a new access token
 * @access  Public (token in body)
 */
router.post(
  '/refresh-token',
  refreshTokenValidation,
  validationErrorHandler,
  authController.refreshToken,
);

/**
 * @route   POST /api/auth/change-password
 * @desc    Change password for the currently logged-in user
 * @access  Private
 */
router.post(
  '/change-password',
  authenticate,
  changePasswordValidation,
  validationErrorHandler,
  authController.changePassword,
);

/**
 * @route   POST /api/auth/forgot-password
 * @desc    Generate a password reset token and (email it / return it)
 * @access  Public
 */
router.post(
  '/forgot-password',
  forgotPasswordValidation,
  validationErrorHandler,
  authController.forgotPassword,
);

/**
 * @route   POST /api/auth/reset-password
 * @desc    Reset password using a valid reset token
 * @access  Public
 */
router.post(
  '/reset-password',
  resetPasswordValidation,
  validationErrorHandler,
  authController.resetPassword,
);

/**
 * @route   GET /api/auth/me
 * @desc    Get current authenticated user profile + employee info
 * @access  Private
 */
router.get(
  '/me',
  authenticate,
  authController.getMe,
);

module.exports = router;
