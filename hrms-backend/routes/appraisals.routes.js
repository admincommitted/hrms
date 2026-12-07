const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth.middleware');
const appraisalsController = require('../controllers/appraisals.controller');

// HR only — these routes had no login check before
router.use(authenticate, authorize('HR', 'SUPERADMIN'));

router.get('/', appraisalsController.getAllAppraisals);
router.post('/publish', appraisalsController.publishAppraisals);
router.put('/:id', appraisalsController.updateAppraisal);

module.exports = router;
