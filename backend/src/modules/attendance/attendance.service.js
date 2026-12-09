// The attendance services, one file per area:
//   daily.service.js           today's cards, the HR day list, one employee's month rows
//   monthly.service.js         calendar grid, all-employee matrix, summary counts
//   punches.service.js         manual punch, biometric device punch
//   dailyRecord.service.js     att_daily computed from punches / times (also for other modules)
//   regularization.service.js  correction requests and their approval
//   reports.service.js         the date-range report (JSON / CSV)
export { getTodayDashboard, getDailyAttendance, getEmployeeDailyAttendance } from './daily.service.js';
export { getMonthlyAttendance, getMonthlyMatrix, getSummary } from './monthly.service.js';
export { recordManualPunch, recordDevicePunch } from './punches.service.js';
export { processDailyRecord, saveDailyRecord } from './dailyRecord.service.js';
export {
  listRegularizations, listMyRegularizations, submitRegularization, decideRegularization,
} from './regularization.service.js';
export { getAttendanceReportRows, attendanceReportCsv } from './reports.service.js';
export { AttendanceError } from './attendance.helpers.js';
