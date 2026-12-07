// "payslips" tab of EmployeePortal.
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { AlertCircle, Download, FileText, Filter } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEmployeePortal } from '../context';

export default function PayslipsTab() {
    const {
        T,
        attendanceMonthlyData,
        empData,
        payslipHistory,
        payslipYear,
        setDisputeMonth,
        setPayslipYear,
        setShowTaxDrawer,
    } = useEmployeePortal();

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>


        <div style={{...T.card, background: 'linear-gradient(135deg, #fdf2f8 0%, #fff 100%)', border: '1px solid #fbcfe8'}}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{...T.header, margin: 0, color: '#9d174d'}}>Estimated Salary Projection</h3>
                <span style={{ fontSize: '10px', background: '#fce7f3', padding: '4px 8px', borderRadius: '4px', color: '#db2777', fontWeight: 500 }}>CURRENT MONTH: {new Date().toLocaleDateString('en-IN', {month:'short', year:'numeric'}).toUpperCase()}</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                <div>
                    <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>Present Days</div>
                    <div style={{ fontSize: '18px', color: '#16a34a', fontWeight: 500, marginTop: '4px' }}>{(attendanceMonthlyData?.summary?.['Present'] || 0)} / {new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate()}</div>
                </div>
                <div>
                    <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>LOP / Absent</div>
                    <div style={{ fontSize: '18px', color: '#dc2626', fontWeight: 500, marginTop: '4px' }}>{(attendanceMonthlyData?.summary?.['Absent'] || 0)} Days</div>
                </div>
                <div>
                    <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>Base Gross</div>
                    <div style={{ fontSize: '18px', color: '#0f172a', fontWeight: 500, marginTop: '4px' }}>₹ {Number(empData.profile?.salary?.gross_salary || 0).toLocaleString('en-IN')}</div>
                </div>
                <div>
                    <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>Estimated LOP Deduction</div>
                    <div style={{ fontSize: '18px', color: '#dc2626', fontWeight: 500, marginTop: '4px' }}>
                        - ₹ {Number(((empData.profile?.salary?.gross_salary || 0) / new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate()) * (attendanceMonthlyData?.summary?.['Absent'] || 0)).toFixed(0).toLocaleString('en-IN')}
                    </div>
                </div>
            </div>

            <div style={{ background: '#fff', padding: '16px', borderRadius: '8px', border: '1px solid #fbcfe8', marginTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>Projected Net Payable</div>
                    <div style={{ fontSize: '10px', color: '#db2777', marginTop: '2px', fontWeight: '500' }}>*Based on attendance till date. Includes PF & PT deductions.</div>
                </div>
                <div style={{ fontSize: '24px', color: '#10b981', fontWeight: 500 }}>
                    ₹ {Number((empData.profile?.salary?.net_salary || 0) - (((empData.profile?.salary?.gross_salary || 0) / new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate()) * (attendanceMonthlyData?.summary?.['Absent'] || 0))).toFixed(0).toLocaleString('en-IN')}
                </div>
            </div>
        </div>

        <div style={T.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{...T.header, margin: 0}}>Salary Slips</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <button onClick={() => setShowTaxDrawer(true)} style={{ padding: '6px 12px', fontSize: '12px', background: T.primary, border: 'none', color: '#fff', borderRadius: '6px', cursor: 'pointer', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '6px' }}><FileText size={14}/> TDS Declaration</button>
                <div style={{ width: '1px', height: '24px', background: T.border, margin: '0 4px' }}></div>
                <Filter size={14} color={T.textLight} />
                <select 
                    style={{ padding: '6px 24px 6px 12px', fontSize: '12px', fontWeight: '500', background: '#fff', border: `1px solid ${T.border}`, borderRadius: '6px', cursor: 'pointer', color: '#0f172a', appearance: 'auto' }}
                    value={payslipYear}
                    onChange={(e) => setPayslipYear(e.target.value)}
                >
                    <option value="2026">2026</option>
                    <option value="2025">2025</option>
                    <option value="2024">2024</option>
                </select>
            </div>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
                <tr>
                    <th style={T.th}>Month</th>
                    <th style={T.th}>Attendance (Days)</th>
                    <th style={{...T.th, textAlign: 'right'}}>Gross Pay</th>
                    <th style={{...T.th, textAlign: 'right'}}>Deductions Breakdown</th>
                    <th style={{...T.th, textAlign: 'right'}}>Net Pay</th>
                    <th style={{...T.th, textAlign: 'center'}}>Actions</th>
                </tr>
            </thead>
            <tbody>
                {(() => {


                    const filtered = (payslipHistory.length > 0 ? payslipHistory : []).filter(p => String(p.month || '').includes(payslipYear));

                    if(filtered.length === 0) return <tr><td colSpan="6" style={{ textAlign: 'center', padding: '48px', color: '#64748b', fontSize: '13px' }}>No payslips found for the year {payslipYear}.</td></tr>;

                    return filtered.map((row, i) => (
                    <tr key={i} style={{ transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        <td style={{...T.td, fontWeight: '500'}}>{row.month}</td>
                        <td style={T.td}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100px', fontSize: '11px' }}><span>Paid Days:</span> <strong style={{color: '#16a34a'}}>{row.paid}</strong></div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100px', fontSize: '11px' }}><span>Absent/LOP:</span> <strong style={{color: '#dc2626'}}>{row.absent}</strong></div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100px', fontSize: '11px' }}><span>Late Marks:</span> <strong style={{color: '#ea580c'}}>{row.late}</strong></div>
                            </div>
                        </td>
                        <td style={{...T.td, textAlign: 'right', color: '#16a34a', fontWeight: '500'}}>{row.gross}</td>
                        <td style={T.td}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', textAlign: 'right', marginLeft: 'auto', width: '120px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: T.textLight }}><span>PF:</span> <span>{row.pf}</span></div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: T.textLight }}><span>TDS:</span> <span>{row.tds}</span></div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: T.textLight }}><span>PT:</span> <span>{row.pt}</span></div>
                                {row.advance && <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#dc2626' }}><span>Advance EMI:</span> <span>{row.advance}</span></div>}
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', borderTop: '1px solid #e2e8f0', paddingTop: '4px', marginTop: '2px', fontWeight: '500', color: '#dc2626' }}><span>Total:</span> <span>{row.totDed}</span></div>
                            </div>
                        </td>
                        <td style={{...T.td, textAlign: 'right', fontWeight: '500', fontSize: '14px', color: '#0f172a'}}>{row.net}</td>
                        <td style={{...T.td, textAlign: 'center'}}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
                                <button onClick={() => toast.success('Payslip downloaded successfully!')} style={{ padding: '6px 10px', fontSize: '11px', background: '#fce7f3', border: '1px solid #fbcfe8', color: '#9d174d', borderRadius: '4px', cursor: 'pointer', fontWeight: '500', width: '110px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}><Download size={12}/> Download PDF</button>
                                <button onClick={() => setDisputeMonth(row.month)} style={{ padding: '6px 10px', fontSize: '10px', background: '#fff', border: '1px solid #fee2e2', color: '#ef4444', borderRadius: '4px', cursor: 'pointer', fontWeight: '500', width: '110px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}><AlertCircle size={10}/> Raise Dispute</button>
                            </div>
                        </td>
                    </tr>
                    ));
                })()}
            </tbody>
        </table>
        </div>
        </div>
    );
}
