// HTTP handler of /api/hr/reports: a report as a CSV download.
import * as reports from './reports.service.js';

/** GET /api/hr/reports/export?reportType=Salary+Register */
export async function exportReport(req, res, next) {
  try {
    const { reportType } = req.query;
    const data = await reports.getReportRows(reportType);

    if (!data || data.length === 0) return res.status(200).send('No data available');

    const csvString = reports.reportCsv(data);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${reports.reportFileName(reportType)}"`);
    res.send(csvString);
  } catch (err) {
    if (err instanceof reports.ReportError) return res.status(err.status).json({ success: false, message: err.message });
    console.error('Error generating report:', err);
    next(err);
  }
}
