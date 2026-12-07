const express = require('express');
const router = express.Router();
const complianceController = require('../controllers/compliance.controller');
// const { verifyToken } = require('../middleware/auth.middleware');

// If verifyToken middleware is used, we can add it here. E.g.: router.use(verifyToken);
// Assuming endpoints are protected by higher level router or standard middleware.

// TDS endpoints
router.get('/tds', complianceController.getTDS);
router.post('/tds/recalculate', complianceController.recalculateTDS);

// Leave Encashment endpoints
router.get('/leave-encashment', complianceController.getLeaveEncashment);
router.post('/leave-encashment/process', complianceController.processLeaveEncashment);

module.exports = router;
