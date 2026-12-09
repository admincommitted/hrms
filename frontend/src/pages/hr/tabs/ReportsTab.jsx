// "reports" tab of HRModule.
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { Banknote, Building2, CalendarClock, ClipboardList, Download, FileSpreadsheet, FileText, Filter, IndianRupee, Landmark, Laptop, ShieldCheck, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { Card, T } from '../shared';
import { useHRModule } from '../context';

export default function ReportsTab() {
    const {
        reportPeriod,
        setReportPeriod,
        setReportPreview,
    } = useHRModule();

    return (
        <div className="tw:flex tw:flex-col tw:gap-[24px] tw:[animation:fadeIn_0.3s_ease]">
            {/* Filter Bar */}
            <Card className="tw:bg-[#ffffff] tw:[border:1px_solid_var(--fl-line)] tw:rounded-[16px] tw:[box-shadow:0_1px_2px_rgba(16,24,40,0.05)] tw:overflow-hidden tw:py-[16px] tw:px-[24px] tw:flex tw:justify-between tw:items-center">
                <div className="tw:flex tw:items-center tw:gap-[16px]">
                    <div className="tw:flex tw:items-center tw:gap-[8px] tw:text-[#101828] tw:font-medium">
                        <Filter size={18} /> Filter Reports:
                    </div>
                    <select className="tw:py-[8px] tw:px-[12px] tw:text-[13px] tw:[outline:none] tw:bg-[#f8fafc] tw:font-medium">
                        <option>All Categories</option>
                        <option>Payroll</option>
                        <option>Statutory & Compliance</option>
                        <option>Attendance & Leave</option>
                        <option>Employee Data</option>
                    </select>
                    <div className="tw:w-[1px] tw:h-[24px] tw:bg-[#f2f4f7] tw:my-0 tw:mx-[8px]"></div>
                    <select value={reportPeriod} onChange={e => setReportPeriod(e.target.value)} className="tw:py-[8px] tw:px-[12px] tw:text-[13px] tw:[outline:none] tw:bg-[#f8fafc] tw:font-medium">
                        <option value="Monthly">Monthly</option>
                        <option value="Yearly">Yearly</option>
                        <option value="Date Range">Custom Date Range</option>
                    </select>

                    {reportPeriod === 'Monthly' && (
                        <input type="month" defaultValue="2026-09" className="tw:py-[7px] tw:px-[12px] tw:text-[13px] tw:[outline:none] tw:bg-[#fff] tw:font-medium tw:text-[#101828]" />
                    )}
                    {reportPeriod === 'Yearly' && (
                        <select className="tw:py-[8px] tw:px-[12px] tw:text-[13px] tw:[outline:none] tw:bg-[#fff] tw:font-medium">
                            <option>2026 - 2027</option>
                            <option>2025 - 2026</option>
                            <option>2024 - 2025</option>
                        </select>
                    )}
                    {reportPeriod === 'Date Range' && (
                        <div className="tw:flex tw:items-center tw:gap-[8px]">
                            <input type="date" defaultValue="2026-09-01" className="tw:py-[7px] tw:px-[12px] tw:text-[13px] tw:[outline:none] tw:bg-[#fff] tw:font-medium tw:text-[#101828]" />
                            <span className="tw:text-[12px] tw:text-[#667085] tw:font-medium">TO</span>
                            <input type="date" defaultValue="2026-09-30" className="tw:py-[7px] tw:px-[12px] tw:text-[13px] tw:[outline:none] tw:bg-[#fff] tw:font-medium tw:text-[#101828]" />
                        </div>
                    )}
                </div>
                <button onClick={() => toast.success("Exporting Employee Data...")} className="tw:flex tw:items-center tw:gap-[6px] tw:bg-[#2563eb] tw:text-[#fff] tw:[border:none] tw:py-[10px] tw:px-[20px] tw:rounded-[8px] tw:text-[13px] tw:font-medium tw:cursor-pointer tw:[box-shadow:0_4px_12px_rgba(37,99,235,0.25)]" onMouseDown={e => e.currentTarget.style.transform = 'scale(0.97)'} onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}>
                    <Download size={16} /> Batch export
                </button>
            </Card>

            <div className="tw:flex tw:flex-col tw:gap-[12px]">
                {[
                    { category: 'Payroll', title: 'Salary Register', desc: 'Detailed employee-wise earning and deduction breakdown.', icon: <Banknote size={20} color="#10b981" />, bg: '#d1fae5' },
                    { category: 'Payroll', title: 'Bank Transfer Advice', desc: 'Bank account details with net payable amounts for upload.', icon: <Landmark size={20} color="#3b82f6" />, bg: '#dbeafe' },
                    { category: 'Statutory', title: 'PF Challan Summary', desc: 'Provident Fund (ECR) statement with employer/employee share.', icon: <Building2 size={20} color="#8b5cf6" />, bg: '#ede9fe' },
                    { category: 'Statutory', title: 'ESI Contribution', desc: 'Monthly ESI contribution details for eligible employees.', icon: <ShieldCheck size={20} color="#ec4899" />, bg: '#fce7f3' },
                    { category: 'Statutory', title: 'TDS Deduction Report', desc: 'Income tax deductions for the current month.', icon: <IndianRupee size={20} color="#f59e0b" />, bg: '#fef3c7' },
                    { category: 'Attendance', title: 'Monthly Attendance', desc: 'Present, absent, leaves, and payable days summary.', icon: <CalendarClock size={20} color="#06b6d4" />, bg: '#cffafe' },
                    { category: 'Attendance', title: 'Leave Balance', desc: 'Current leave accruals and consumption status.', icon: <ClipboardList size={20} color="#2563eb" />, bg: '#eff6ff' },
                    { category: 'Employee Data', title: 'Headcount & Attrition', desc: 'New joiners, exits, and active employee counts.', icon: <Users size={20} color="#f43f5e" />, bg: '#ffe4e6' },
                    { category: 'Employee Data', title: 'Asset Allocation', desc: 'Tracking of company assets assigned to employees.', icon: <Laptop size={20} color="#84cc16" />, bg: '#ecfccb' },
                ].map((rep, idx) => (
                    <Card key={idx} className="tw:bg-[#ffffff] tw:[border:1px_solid_var(--fl-line)] tw:rounded-[16px] tw:[box-shadow:0_1px_2px_rgba(16,24,40,0.05)] tw:overflow-hidden tw:py-[16px] tw:px-[24px] tw:flex tw:items-center tw:gap-[20px] tw:[transition:all_0.2s] tw:cursor-pointer" onMouseEnter={e => { e.currentTarget.style.borderColor = '#cbd5e1'; e.currentTarget.style.background = '#f8fafc'; }} onMouseLeave={e => { e.currentTarget.style.borderColor = 'transparent'; e.currentTarget.style.background = '#fff'; }}>
                        {/* Icon */}
                        <div className="tw:w-[42px] tw:h-[42px] tw:rounded-card tw:flex tw:items-center tw:justify-center tw:shrink-0" style={{ background: rep.bg }}>
                            {rep.icon}
                        </div>

                        {/* Details */}
                        <div className="tw:flex-1 tw:min-w-0">
                            <div className="tw:flex tw:items-center tw:gap-[12px] tw:mb-[4px]">
                                <div className="tw:text-[15px] tw:font-medium tw:text-[#101828] tw:whitespace-nowrap">{rep.title}</div>
                                <div className="tw:text-[11px] tw:font-medium tw:text-[#667085] tw:tracking-normal tw:bg-[#e2e8f0] tw:py-[2px] tw:px-[8px] tw:rounded-card tw:whitespace-nowrap">{rep.category}</div>
                            </div>
                            <div className="tw:text-[12px] tw:text-[#344054] tw:whitespace-nowrap tw:overflow-hidden tw:text-ellipsis">{rep.desc}</div>
                        </div>

                        {/* Actions */}
                        <div className="tw:flex tw:items-center tw:gap-[16px] tw:shrink-0">
                            <select className="tw:py-[6px] tw:px-[10px] tw:text-[12px] tw:[outline:none] tw:bg-[#f8fafc] tw:font-medium tw:text-[#344054] tw:cursor-pointer" onClick={e => e.stopPropagation()}>
                                <option>Monthly</option>
                                <option>Yearly (FY)</option>
                                <option>Quarterly</option>
                                <option>YTD (Year-to-Date)</option>
                                <option>Custom Range</option>
                            </select>

                            <label className="tw:flex tw:items-center tw:gap-[6px] tw:cursor-pointer" onClick={e => e.stopPropagation()}>
                                <input type="checkbox" className="tw:accent-[#2563eb] tw:cursor-pointer tw:w-[14px] tw:h-[14px]" />
                                Detailed
                            </label>

                            <div className="tw:w-[1px] tw:h-[24px] tw:bg-[#eaecf0]"></div>

                            <button onClick={() => setReportPreview(rep)} className="tw:py-[8px] tw:px-[16px] tw:[border:1px_solid_#eaecf0] tw:rounded-[6px] tw:text-[12px] tw:font-medium tw:text-[#101828] tw:flex tw:items-center tw:gap-[6px] tw:cursor-pointer tw:bg-[#fff] tw:hover:bg-[#f1f5f9]">
                                <FileText size={14} /> View
                            </button>
                            <button onClick={() => { toast.success(`Downloading ${rep.title} CSV...`); window.open(`/api/hr/reports/export?reportType=${encodeURIComponent(rep.title)}`, `_blank`); }} className="tw:py-[8px] tw:px-[16px] tw:[border:1px_solid_#bbf7d0] tw:rounded-[6px] tw:text-[12px] tw:font-medium tw:text-[#166534] tw:flex tw:items-center tw:gap-[6px] tw:cursor-pointer tw:[box-shadow:0_1px_2px_rgba(22,101,52,0.1)] tw:bg-[#f0fdf4] tw:hover:bg-[#dcfce7]">
                                <FileSpreadsheet size={14} /> Export
                            </button>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
}
