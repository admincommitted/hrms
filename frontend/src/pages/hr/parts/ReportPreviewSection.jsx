// ReportPreviewSection of HRModule (shown while "reportPreview" is set).
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { FileSpreadsheet, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useHRModule } from '../context';

export default function ReportPreviewSection() {
    const {
        employees,
        reportPreview,
        setReportPreview,
    } = useHRModule();

    return (
        <div className="tw:fixed tw:top-0 tw:left-0 tw:w-[100vw] tw:h-[100vh] tw:bg-[rgba(15,23,42,0.6)] tw:z-[99999] tw:flex tw:items-stretch tw:justify-end tw:p-0">
            <div className="tw:w-full tw:max-w-[1000px] tw:h-[90vh] tw:bg-[#fff] tw:rounded-[16px] tw:flex tw:flex-col tw:overflow-hidden tw:[box-shadow:0_25px_50px_-12px_rgba(0,0,0,0.5)] tw:[animation:slideIn_0.3s_forwards]">
                {/* Header */}
                <div className="tw:py-[20px] tw:px-[24px] tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0] tw:flex tw:justify-between tw:items-center">
                    <div className="tw:flex tw:items-center tw:gap-[16px]">
                        <div className="tw:w-[48px] tw:h-[48px] tw:rounded-[12px] tw:flex tw:items-center tw:justify-center" style={{ background: reportPreview.bg }}>
                            {reportPreview.icon}
                        </div>
                        <div>
                            <h2 className="tw:mt-0 tw:mx-0 tw:mb-[4px] tw:text-[18px] tw:font-medium tw:text-[#0f172a]">{reportPreview.title}</h2>
                            <div className="tw:text-[13px] tw:text-[#64748b] tw:font-medium">Period: September 2026 | Category: {reportPreview.category}</div>
                        </div>
                    </div>
                    <div className="tw:flex tw:gap-[12px]">
                        <button onClick={() => { const toastId = toast.loading("Generating Excel file..."); setTimeout(() => toast.success(`${reportPreview.title.replace(" ", "_")}_Sep2026.xlsx Exported Successfully!`, {id: toastId}), 1500); }} className="tw:flex tw:items-center tw:gap-[8px] tw:py-[10px] tw:px-[20px] tw:bg-[#16a34a] tw:text-[#fff] tw:[border:none] tw:rounded-[8px] tw:font-medium tw:cursor-pointer tw:[box-shadow:0_4px_12px_rgba(22,163,74,0.2)]">
                            <FileSpreadsheet size={16} /> Export to Excel
                        </button>
                        <button onClick={() => setReportPreview(null)} className="tw:w-[40px] tw:h-[40px] tw:flex tw:items-center tw:justify-center tw:bg-[#f1f5f9] tw:[border:none] tw:rounded-[8px] tw:cursor-pointer tw:text-[#64748b]">
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="tw:flex-1 tw:p-[24px] tw:overflow-y-auto tw:bg-[#fff]">
                    <div className="tw:mb-[16px] tw:flex tw:justify-between tw:items-center">
                        <h3 className="tw:m-0 tw:text-[15px] tw:font-medium tw:text-[#0f172a]">Data Preview (Top 10 Rows)</h3>
                        <div className="tw:flex tw:gap-[8px]">
                            <input type="text" placeholder="Search..." className="tw:py-[8px] tw:px-[12px] tw:rounded-[6px] tw:text-[13px] tw:[outline:none] tw:w-[200px]" style={{ border: '1px solid #cbd5e1' }} />
                            <button className="tw:py-[8px] tw:px-[12px] tw:bg-[#f8fafc] tw:[border:1px_solid_#cbd5e1] tw:rounded-[6px] tw:text-[13px] tw:font-medium tw:text-[#475569] tw:cursor-pointer">Filter</button>
                        </div>
                    </div>

                    <div className="tw:[border:1px_solid_#e2e8f0] tw:rounded-[8px] tw:overflow-hidden">
                        <table className="tw:w-full tw:[border-collapse:collapse] tw:text-left tw:whitespace-nowrap">
                            <thead>
                                <tr className="tw:bg-[#f8fafc] tw:[border-bottom:2px_solid_#e2e8f0]">
                                    <th>EMP ID</th>
                                    <th>EMPLOYEE NAME</th>
                                    <th>DEPARTMENT</th>
                                    {reportPreview.category === 'Payroll' && <th>NET PAYABLE</th>}
                                    {reportPreview.category === 'Statutory' && <th>CHALLAN AMT</th>}
                                    {reportPreview.category === 'Attendance' && <th>PRESENT DAYS</th>}
                                    <th>STATUS</th>
                                </tr>
                            </thead>
                            <tbody>
                                                                        {employees.slice(0, 10).map((emp, i) => (
                                    <tr key={emp.id || i} className="tw:[border-bottom:1px_solid_#f1f5f9]">
                                        <td className="tw:font-medium tw:text-[#0f172a]">{emp.code}</td>
                                        <td className="tw:font-medium tw:text-[#3b82f6]">{emp.name}</td>
                                        <td className="tw:text-[#64748b]">{emp.dept}</td>
                                        {reportPreview.category === 'Payroll' && <td className="tw:font-medium tw:text-[#16a34a]">₹{emp.ctc || '0'}</td>}
                                        {reportPreview.category === 'Statutory' && <td className="tw:font-medium tw:text-[#8b5cf6]">₹1,800</td>}
                                        {reportPreview.category === 'Attendance' && <td className="tw:font-medium tw:text-[#0f172a]">{emp.status}</td>}
                                        <td>
                                            <span className="tw:text-[11px] tw:bg-[#dcfce7] tw:text-[#166534] tw:py-[4px] tw:px-[8px] tw:rounded-[4px] tw:font-medium">VERIFIED</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
