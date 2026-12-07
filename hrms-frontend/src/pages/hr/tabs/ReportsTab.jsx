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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', animation: 'fadeIn 0.3s ease' }}>
            {/* Filter Bar */}
            <Card style={{ padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: T.text, fontWeight: 500 }}>
                        <Filter size={18} /> Filter Reports:
                    </div>
                    <select style={{ padding: '8px 12px', border: `1px solid ${T.border}`, borderRadius: '6px', fontSize: '13px', outline: 'none', background: '#f8fafc', fontWeight: 500 }}>
                        <option>All Categories</option>
                        <option>Payroll</option>
                        <option>Statutory & Compliance</option>
                        <option>Attendance & Leave</option>
                        <option>Employee Data</option>
                    </select>
                    <div style={{ width: '1px', height: '24px', background: T.borderLight, margin: '0 8px' }}></div>
                    <select value={reportPeriod} onChange={e => setReportPeriod(e.target.value)} style={{ padding: '8px 12px', border: `1px solid ${T.border}`, borderRadius: '6px', fontSize: '13px', outline: 'none', background: '#f8fafc', fontWeight: 500 }}>
                        <option value="Monthly">Monthly</option>
                        <option value="Yearly">Yearly</option>
                        <option value="Date Range">Custom Date Range</option>
                    </select>

                    {reportPeriod === 'Monthly' && (
                        <input type="month" defaultValue="2026-09" style={{ padding: '7px 12px', border: `1px solid ${T.border}`, borderRadius: '6px', fontSize: '13px', outline: 'none', background: '#fff', fontWeight: 500, color: T.text }} />
                    )}
                    {reportPeriod === 'Yearly' && (
                        <select style={{ padding: '8px 12px', border: `1px solid ${T.border}`, borderRadius: '6px', fontSize: '13px', outline: 'none', background: '#fff', fontWeight: 500 }}>
                            <option>2026 - 2027</option>
                            <option>2025 - 2026</option>
                            <option>2024 - 2025</option>
                        </select>
                    )}
                    {reportPeriod === 'Date Range' && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <input type="date" defaultValue="2026-09-01" style={{ padding: '7px 12px', border: `1px solid ${T.border}`, borderRadius: '6px', fontSize: '13px', outline: 'none', background: '#fff', fontWeight: 500, color: T.text }} />
                            <span style={{ fontSize: '12px', color: T.textLight, fontWeight: 500 }}>TO</span>
                            <input type="date" defaultValue="2026-09-30" style={{ padding: '7px 12px', border: `1px solid ${T.border}`, borderRadius: '6px', fontSize: '13px', outline: 'none', background: '#fff', fontWeight: 500, color: T.text }} />
                        </div>
                    )}
                </div>
                <button onClick={() => toast.success("Exporting Employee Data...")} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: T.primary, color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '8px', fontSize: '13px', fontWeight: 500, cursor: 'pointer', boxShadow: T.shadowPrimary, transition: 'transform 0.1s' }} onMouseDown={e => e.currentTarget.style.transform = 'scale(0.97)'} onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}>
                    <Download size={16} /> Batch export
                </button>
            </Card>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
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
                    <Card key={idx} style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', gap: '20px', transition: 'all 0.2s', cursor: 'pointer', border: '1px solid transparent' }} onMouseEnter={e => { e.currentTarget.style.borderColor = '#cbd5e1'; e.currentTarget.style.background = '#f8fafc'; }} onMouseLeave={e => { e.currentTarget.style.borderColor = 'transparent'; e.currentTarget.style.background = '#fff'; }}>
                        {/* Icon */}
                        <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: rep.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            {rep.icon}
                        </div>

                        {/* Details */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
                                <div style={{ fontSize: '15px', fontWeight: 500, color: T.text, whiteSpace: 'nowrap' }}>{rep.title}</div>
                                <div style={{ fontSize: '10px', fontWeight: 500, color: T.textLight, textTransform: 'uppercase', letterSpacing: '0.5px', background: '#e2e8f0', padding: '2px 8px', borderRadius: '12px', whiteSpace: 'nowrap' }}>{rep.category}</div>
                            </div>
                            <div style={{ fontSize: '12px', color: T.textMid, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{rep.desc}</div>
                        </div>

                        {/* Actions */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexShrink: 0 }}>
                            <select style={{ padding: '6px 10px', border: `1px solid ${T.border}`, borderRadius: '6px', fontSize: '11px', outline: 'none', background: '#f8fafc', fontWeight: 500, color: T.textMid, cursor: 'pointer' }} onClick={e => e.stopPropagation()}>
                                <option>Monthly</option>
                                <option>Yearly (FY)</option>
                                <option>Quarterly</option>
                                <option>YTD (Year-to-Date)</option>
                                <option>Custom Range</option>
                            </select>

                            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 500, color: T.textMid, cursor: 'pointer' }} onClick={e => e.stopPropagation()}>
                                <input type="checkbox" style={{ accentColor: T.primary, cursor: 'pointer', width: '14px', height: '14px' }} />
                                Detailed
                            </label>

                            <div style={{ width: '1px', height: '24px', background: T.border }}></div>

                            <button onClick={() => setReportPreview(rep)} style={{ padding: '8px 16px', background: '#fff', border: `1px solid ${T.border}`, borderRadius: '6px', fontSize: '12px', fontWeight: 500, color: T.text, display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', transition: 'all 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#f1f5f9'} onMouseLeave={e => e.currentTarget.style.background = '#fff'}>
                                <FileText size={14} /> View
                            </button>
                            <button onClick={() => { toast.success(`Downloading ${rep.title} CSV...`); window.open(`/api/hr/reports/export?reportType=${encodeURIComponent(rep.title)}`, `_blank`); }} style={{ padding: '8px 16px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '6px', fontSize: '12px', fontWeight: 500, color: '#166534', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 1px 2px rgba(22,101,52,0.1)' }} onMouseEnter={e => e.currentTarget.style.background = '#dcfce7'} onMouseLeave={e => e.currentTarget.style.background = '#f0fdf4'}>
                                <FileSpreadsheet size={14} /> Export
                            </button>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
}
