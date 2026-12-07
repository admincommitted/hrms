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
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(15,23,42,0.6)', zIndex: 99999, display: 'flex', alignItems: 'stretch', justifyContent: 'flex-end', padding: 0 }}>
            <div style={{ width: '100%', maxWidth: '1000px', height: '90vh', background: '#fff', borderRadius: '16px', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', animation: 'slideIn 0.3s forwards' }}>
                {/* Header */}
                <div style={{ padding: '20px 24px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: reportPreview.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {reportPreview.icon}
                        </div>
                        <div>
                            <h2 style={{ margin: '0 0 4px 0', fontSize: '18px', fontWeight: 500, color: '#0f172a' }}>{reportPreview.title}</h2>
                            <div style={{ fontSize: '13px', color: '#64748b', fontWeight: 500 }}>Period: September 2026 | Category: {reportPreview.category}</div>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button onClick={() => { const toastId = toast.loading("Generating Excel file..."); setTimeout(() => toast.success(`${reportPreview.title.replace(" ", "_")}_Sep2026.xlsx Exported Successfully!`, {id: toastId}), 1500); }} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 500, cursor: 'pointer', boxShadow: '0 4px 12px rgba(22,163,74,0.2)' }}>
                            <FileSpreadsheet size={16} /> Export to Excel
                        </button>
                        <button onClick={() => setReportPreview(null)} style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f1f5f9', border: 'none', borderRadius: '8px', cursor: 'pointer', color: '#64748b' }}>
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div style={{ flex: 1, padding: '24px', overflowY: 'auto', background: '#fff' }}>
                    <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 500, color: '#0f172a' }}>Data Preview (Top 10 Rows)</h3>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <input type="text" placeholder="Search..." style={{ padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px', outline: 'none', width: '200px' }} />
                            <button style={{ padding: '8px 12px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px', fontWeight: 500, color: '#475569', cursor: 'pointer' }}>Filter</button>
                        </div>
                    </div>

                    <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', whiteSpace: 'nowrap' }}>
                            <thead>
                                <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                                    <th style={{ padding: '12px 16px', fontSize: '12px', fontWeight: 500, color: '#475569' }}>EMP ID</th>
                                    <th style={{ padding: '12px 16px', fontSize: '12px', fontWeight: 500, color: '#475569' }}>EMPLOYEE NAME</th>
                                    <th style={{ padding: '12px 16px', fontSize: '12px', fontWeight: 500, color: '#475569' }}>DEPARTMENT</th>
                                    {reportPreview.category === 'Payroll' && <th style={{ padding: '12px 16px', fontSize: '12px', fontWeight: 500, color: '#475569' }}>NET PAYABLE</th>}
                                    {reportPreview.category === 'Statutory' && <th style={{ padding: '12px 16px', fontSize: '12px', fontWeight: 500, color: '#475569' }}>CHALLAN AMT</th>}
                                    {reportPreview.category === 'Attendance' && <th style={{ padding: '12px 16px', fontSize: '12px', fontWeight: 500, color: '#475569' }}>PRESENT DAYS</th>}
                                    <th style={{ padding: '12px 16px', fontSize: '12px', fontWeight: 500, color: '#475569' }}>STATUS</th>
                                </tr>
                            </thead>
                            <tbody>
                                                                        {employees.slice(0, 10).map((emp, i) => (
                                    <tr key={emp.id || i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                        <td style={{ padding: '12px 16px', fontSize: '13px', fontWeight: 500, color: '#0f172a' }}>{emp.code}</td>
                                        <td style={{ padding: '12px 16px', fontSize: '13px', fontWeight: 500, color: '#3b82f6' }}>{emp.name}</td>
                                        <td style={{ padding: '12px 16px', fontSize: '13px', color: '#64748b' }}>{emp.dept}</td>
                                        {reportPreview.category === 'Payroll' && <td style={{ padding: '12px 16px', fontSize: '13px', fontWeight: 500, color: '#16a34a' }}>₹{emp.ctc || '0'}</td>}
                                        {reportPreview.category === 'Statutory' && <td style={{ padding: '12px 16px', fontSize: '13px', fontWeight: 500, color: '#8b5cf6' }}>₹1,800</td>}
                                        {reportPreview.category === 'Attendance' && <td style={{ padding: '12px 16px', fontSize: '13px', fontWeight: 500, color: '#0f172a' }}>{emp.status}</td>}
                                        <td style={{ padding: '12px 16px' }}>
                                            <span style={{ fontSize: '11px', background: '#dcfce7', color: '#166534', padding: '4px 8px', borderRadius: '4px', fontWeight: 500 }}>VERIFIED</span>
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
