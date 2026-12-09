// /api/payroll: draft, processing, summary, report, payslips, approval.
import express from 'express';
import { authenticate, authorize } from '../../middlewares/auth.middleware.js';
import * as payrollController from './payroll.controller.js';

const router = express.Router();

const hrAdmin = ['HR', 'ADMIN', 'SUPERADMIN'];

router.get('/draft', authenticate, authorize(...hrAdmin), payrollController.getDraftPayroll);
router.post('/process', authenticate, authorize(...hrAdmin), payrollController.processPayroll);
router.get('/summary', authenticate, authorize(...hrAdmin), payrollController.getPayrollSummary);
router.get('/report', authenticate, authorize(...hrAdmin), payrollController.getPayrollReport);
router.get('/:empId/payslip', authenticate, payrollController.getPayslip);
router.get('/:empId/history', authenticate, payrollController.getPayslipHistory);
router.put('/:payrollId/approve', authenticate, authorize(...hrAdmin), payrollController.approvePayroll);

export default router;
