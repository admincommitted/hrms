const express = require('express');
const router = express.Router();
const automationsController = require('../controllers/automations.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// HR only — these routes had no login check before
router.use(authenticate, authorize('HR', 'SUPERADMIN'));

// GET settings
router.get('/', automationsController.getSettings);

// POST save settings
router.post('/', automationsController.saveSettings);

// POST run birthdays
router.post('/run-birthdays', automationsController.runBirthdays);

// POST run confirmations
router.post('/run-confirmations', automationsController.runConfirmations);

module.exports = router;
