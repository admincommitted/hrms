const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth.middleware');
const payrollController = require('../controllers/payroll.controller');

const hrAdmin = ['HR', 'ADMIN', 'SUPERADMIN'];

router.get('/draft', authenticate, authorize(...hrAdmin), payrollController.getDraftPayroll);
router.post('/process', authenticate, authorize(...hrAdmin), payrollController.processPayroll);
router.get('/summary', authenticate, authorize(...hrAdmin), payrollController.getPayrollSummary);
router.get('/report', authenticate, authorize(...hrAdmin), payrollController.getPayrollReport);
router.get('/:empId/payslip', authenticate, payrollController.getPayslip);
router.get('/:empId/history', authenticate, payrollController.getPayslipHistory);
router.put('/:payrollId/approve', authenticate, authorize(...hrAdmin), payrollController.approvePayroll);

module.exports = router;
