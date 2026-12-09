// /api/auth – login, logout, token refresh, password change / reset, the signed-in user.
import express from 'express';
import { body } from 'express-validator';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { validationErrorHandler } from '../../middlewares/errorHandler.js';
import * as authController from './auth.controller.js';

const router = express.Router();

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

// public: access + refresh tokens for a valid username / password
router.post('/login', loginValidation, validationErrorHandler, authController.login);
router.post('/logout', authenticate, authController.logout);
// public (the refresh token is in the body): a new token pair
router.post('/refresh-token', refreshTokenValidation, validationErrorHandler, authController.refreshToken);
router.post('/change-password', authenticate, changePasswordValidation, validationErrorHandler, authController.changePassword);
router.post('/forgot-password', forgotPasswordValidation, validationErrorHandler, authController.forgotPassword);
router.post('/reset-password', resetPasswordValidation, validationErrorHandler, authController.resetPassword);
router.get('/me', authenticate, authController.getMe);

export default router;
