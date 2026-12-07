const express = require('express');
const router = express.Router();
const { exportReport } = require('../controllers/reports.controller');

// GET /api/hr/reports/export?reportType=Salary+Register
router.get('/export', exportReport);

module.exports = router;
