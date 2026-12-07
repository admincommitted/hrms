// "payroll" tab of HRModule.
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { AlertCircle, Clock, Download, Edit, FileText, Lock, Mail, PlayCircle, Search, TrendingUp, Unlock, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { Avatar, Card, T, Td, Th } from '../shared';
import { useHRModule } from '../context';

export default function PayrollTab() {
    const {
        draftData,
        isPayrollLocked,
        payrollSearch,
        payrollStep,
        payrollTotals,
        runOneClickPayroll,
        setEditingSalaryEmployee,
        setIsPayrollLocked,
        setPayrollSearch,
        setPayrollStep,
        setPreviewPayslip,
    } = useHRModule();

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', animation: 'fadeIn 0.3s ease' }}>
            {payrollStep !== 3 && (
                <Card style={{ padding: '60px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
                    <Clock size={48} color={T.textLight} style={{ marginBottom: '16px' }} />
                    <h2 style={{ fontSize: '20px', fontWeight: 500, color: '#0f172a', marginBottom: '8px' }}>
                        {['Attendance Validation', 'Leave Adjustments', 'Draft Salary Register', 'Manager Approval', 'Bank Payout'][payrollStep - 1]}
                    </h2>
                    <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '24px', maxWidth: '400px', lineHeight: '1.5' }}>This step is currently being configured. The system requires all backend integrations before going live.</p>
                    <button onClick={() => setPayrollStep(3)} style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '10px 24px', borderRadius: '8px', fontSize: '13px', fontWeight: 500, cursor: 'pointer', boxShadow: '0 4px 12px rgba(37,99,235,0.25)' }}>
                        Return to Draft Register
                    </button>
                </Card>
            )}

            <div style={{ display: payrollStep === 3 ? 'flex' : 'none', flexDirection: 'column', gap: '24px' }}>
                {/* 2. Payroll Control Bar & KPIs */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: '12px' }}>

                {/* Period Selector */}
                <Card style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '8px' }}>
                    <div style={{ fontSize: '10px', color: T.textLight, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Payroll Period</div>
                    <div style={{ display: 'flex', gap: '6px' }}>
                        <select disabled={isPayrollLocked} style={{ flex: 1, padding: '6px 10px', border: `1px solid ${T.border}`, borderRadius: '6px', fontSize: '13px', fontWeight: 500, color: T.text, outline: 'none', background: isPayrollLocked ? '#f1f5f9' : '#f8fafc', cursor: isPayrollLocked ? 'not-allowed' : 'pointer' }}>
                            <option>September</option><option>October</option>
                        </select>
                        <select disabled={isPayrollLocked} style={{ padding: '6px 10px', border: `1px solid ${T.border}`, borderRadius: '6px', fontSize: '13px', fontWeight: 500, color: T.text, outline: 'none', background: isPayrollLocked ? '#f1f5f9' : '#f8fafc', cursor: isPayrollLocked ? 'not-allowed' : 'pointer' }}>
                            <option>2026</option>
                        </select>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '2px' }}>
                        {isPayrollLocked ? (
                            <div style={{ padding: '2px 6px', background: '#fef2f2', color: '#dc2626', borderRadius: '4px', fontSize: '9px', fontWeight: 500 }}>Locked</div>
                        ) : (
                            <div style={{ padding: '2px 6px', background: '#fef3c7', color: '#d97706', borderRadius: '4px', fontSize: '9px', fontWeight: 500 }}>Draft mode</div>
                        )}
                        <div style={{ fontSize: '10px', color: T.textLight, fontWeight: 500 }}>{draftData.length} Employees</div>
                    </div>
                </Card>

                {/* KPI Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                    <div style={{ background: '#fff', border: `1px solid ${T.borderLight}`, borderRadius: '8px', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '4px', justifyContent: 'center' }}>
                        <div style={{ fontSize: '10px', color: T.textLight, fontWeight: 500, textTransform: 'uppercase' }}>Total Gross Salary</div>
                        <div style={{ fontSize: '18px', fontWeight: 500, color: '#0f172a' }}>₹{payrollTotals.gross.toLocaleString()}</div>
                        {payrollTotals.gross > 0 && <div style={{ fontSize: '10px', color: T.success, fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}><TrendingUp size={10}/> {draftData.length} employees processed</div>}
                    </div>
                    <div style={{ background: '#fff', border: `1px solid ${T.borderLight}`, borderRadius: '8px', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '4px', justifyContent: 'center' }}>
                        <div style={{ fontSize: '10px', color: T.textLight, fontWeight: 500, textTransform: 'uppercase' }}>Total Deductions</div>
                        <div style={{ fontSize: '18px', fontWeight: 500, color: T.danger }}>₹{payrollTotals.deductions.toLocaleString()}</div>
                        <div style={{ fontSize: '10px', color: T.textLight, fontWeight: 500 }}>PF, PT, TDS, Adv. Recovery</div>
                    </div>
                    <div style={{ background: '#fff', border: `1px solid ${T.borderLight}`, borderRadius: '8px', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '4px', justifyContent: 'center' }}>
                        <div style={{ fontSize: '10px', color: T.textLight, fontWeight: 500, textTransform: 'uppercase' }}>Net Payout</div>
                        <div style={{ fontSize: '18px', fontWeight: 500, color: T.success }}>₹{payrollTotals.net.toLocaleString()}</div>
                        <div style={{ fontSize: '10px', color: T.textLight, fontWeight: 500 }}>To be transferred to bank</div>
                    </div>
                    <div style={{ background: '#f8fafc', border: `1px solid ${T.borderLight}`, borderRadius: '8px', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '4px', justifyContent: 'center' }}>
                        <div style={{ fontSize: '10px', color: T.textLight, fontWeight: 500, textTransform: 'uppercase' }}>Employer Liabilities</div>
                        <div style={{ fontSize: '18px', fontWeight: 500, color: T.purple }}>₹{draftData.reduce((s,r) => s + (Number(r.employer_pf)||0) + (Number(r.employer_esi)||0), 0).toLocaleString('en-IN')}</div>
                        <div style={{ fontSize: '10px', color: T.textLight, fontWeight: 500 }}>Employer PF / ESI Share</div>
                    </div>
                </div>
            </div>

            {/* 3. Action Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                    <div style={{ fontSize: '16px', fontWeight: 500, color: T.text }}>{isPayrollLocked ? 'Final Salary Register (Locked)' : 'Draft Salary Register'}</div>
                    <div style={{ display: 'flex', background: '#fff', border: `1px solid ${T.border}`, borderRadius: '8px', padding: '6px 12px', alignItems: 'center', gap: '8px', width: '320px', transition: 'all 0.2s' }}>
                        <Search size={16} color={T.textLight} />
                        <input 
                            value={payrollSearch} 
                            onChange={e => setPayrollSearch(e.target.value)} 
                            placeholder="Search by Emp Name, ID, or Role..." 
                            style={{ border: 'none', outline: 'none', fontSize: '13px', width: '100%', color: T.text, background: 'transparent' }} 
                        />
                        {payrollSearch && <button onClick={() => setPayrollSearch('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: T.textLight, padding: 0, display: 'flex' }}><X size={14} /></button>}
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <button onClick={() => toast.success('Bank Advice Exported to Excel / CSV!')} style={{ background: '#fff', border: `1px solid ${T.border}`, padding: '10px 16px', borderRadius: '8px', fontSize: '12px', fontWeight: 500, color: T.textMid, display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                        <Download size={16} /> Export bank advice
                    </button>
                    <button onClick={() => { setIsPayrollLocked(!isPayrollLocked); toast.success(isPayrollLocked ? 'Payroll Unlocked!' : 'Payroll Locked Successfully!'); }} style={{ background: isPayrollLocked ? '#fff' : '#fef2f2', border: `1px solid ${isPayrollLocked ? T.border : '#fecaca'}`, padding: '10px 16px', borderRadius: '8px', fontSize: '12px', fontWeight: 500, color: isPayrollLocked ? T.textMid : '#dc2626', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                        {isPayrollLocked ? <><Unlock size={16} /> Unlock payroll</> : <><Lock size={16} /> Lock payroll</>}
                    </button>
                    <button onClick={() => !isPayrollLocked && runOneClickPayroll()} style={{ background: isPayrollLocked ? '#cbd5e1' : T.primary, border: 'none', padding: '10px 20px', borderRadius: '8px', fontSize: '12px', fontWeight: 500, color: '#fff', display: 'flex', alignItems: 'center', gap: '6px', cursor: isPayrollLocked ? 'not-allowed' : 'pointer', boxShadow: isPayrollLocked ? 'none' : T.shadowPrimary }}>
                        <PlayCircle size={16} /> Run one-click payroll
                    </button>
                </div>
            </div>

            {/* 4. Salary Register Table */}
            <Card>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', whiteSpace: 'nowrap' }}>
                        <thead>
                            <tr style={{ background: '#f8fafc', borderBottom: `2px solid ${T.border}` }}>
                                <Th>#</Th>
                                <Th><div style={{ paddingLeft: '24px' }}>Employee</div></Th>
                                <Th align="center">Days</Th>
                                <Th align="center" style={{ color: T.danger }}>Abs</Th>
                                <Th align="center" style={{ color: T.warning }}>Leave</Th>
                                <Th align="center" style={{ color: T.success }}>Paid</Th>
                                <Th align="right" style={{ color: T.text }}>Gross</Th>
                                <Th align="right" style={{ color: T.info, fontWeight: 500 }}>Basic</Th>
                                <Th align="right" style={{ color: T.info, fontWeight: 500 }}>HRA</Th>
                                <Th align="right" style={{ color: T.info, fontWeight: 500 }}>Conv</Th>
                                <Th align="right" style={{ color: T.info, fontWeight: 500 }}>Spl</Th>
                                <Th align="right" style={{ color: T.success }}>Total Earn</Th>
                                <Th align="right" style={{ color: T.purple, fontWeight: 500 }}>PF</Th>
                                <Th align="right" style={{ color: T.purple, fontWeight: 500 }}>ESI</Th>
                                <Th align="right" style={{ color: T.purple, fontWeight: 500 }}>PT</Th>
                                <Th align="right" style={{ color: T.purple, fontWeight: 500 }}>TDS</Th>
                                <Th align="right" style={{ color: T.purple, fontWeight: 500 }}>Adv</Th>
                                <Th align="right" style={{ color: T.danger }}>Total Deduct</Th>
                                <Th align="right" style={{ color: T.success }}>Net Pay</Th>
                                <Th align="center">Actions</Th>
                            </tr>
                        </thead>
                        <tbody>
                            {draftData.filter(row => !payrollSearch || [row.name, row.id, row.role].some(val => (val || '').toLowerCase().includes(payrollSearch.toLowerCase()))).map((row, index) => (
                                <tr key={row.id || index} style={{ borderBottom: '1px solid #e2e8f0', height: '64px' }}
                                    onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                                    onMouseLeave={e => e.currentTarget.style.background = ''}>
                                    <Td style={{ color: T.textLight, fontWeight: 500 }}>{index + 1}</Td>
                                    <Td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <Avatar name={row.name || row.emp_name || row.full_name || ''} src={row.avatar} size={32} />
                                            <div>
                                                <div style={{ fontWeight: 500, fontSize: '13px', color: T.text }}>{row.name}</div>
                                                <div style={{ fontSize: '11px', color: T.textLight }}>{row.code || row.id} · {row.role}</div>
                                            </div>
                                        </div>
                                    </Td>
                                    <Td align="center" style={{ fontWeight: 500, color: T.text }}>{row.days}</Td>
                                    <Td align="center" style={{ color: T.danger, fontWeight: 500 }}>{row.abs}</Td>
                                    <Td align="center" style={{ color: T.warning, fontWeight: 500 }}>{row.leave}</Td>
                                    <Td align="center" style={{ color: T.success, fontWeight: 500 }}>{row.paid}</Td>
                                    <Td align="right" style={{ fontWeight: 500, color: T.text }}>₹{row.gross?.toLocaleString()}</Td>
                                    <Td align="right" style={{ color: T.info, fontWeight: 500 }}>₹{row.basic?.toLocaleString()}</Td>
                                    <Td align="right" style={{ color: T.info, fontWeight: 500 }}>₹{row.hra?.toLocaleString()}</Td>
                                    <Td align="right" style={{ color: T.info, fontWeight: 500 }}>₹{row.conv?.toLocaleString()}</Td>
                                    <Td align="right" style={{ color: T.info, fontWeight: 500 }}>₹{row.spl?.toLocaleString()}</Td>
                                    <Td align="right" style={{ fontWeight: 500, color: T.success }}>₹{row.earn?.toLocaleString()}</Td>
                                    <Td align="right" style={{ color: T.purple, fontWeight: 500 }}>₹{row.pf?.toLocaleString()}</Td>
                                    <Td align="right" style={{ color: T.purple, fontWeight: 500 }}>₹{row.esi?.toLocaleString()}</Td>
                                    <Td align="right" style={{ color: T.purple, fontWeight: 500 }}>₹{row.pt?.toLocaleString()}</Td>
                                    <Td align="right" style={{ color: T.purple, fontWeight: 500 }}>₹{row.tds?.toLocaleString()}</Td>
                                    <Td align="right" style={{ color: T.purple, fontWeight: 500 }}>₹{row.adv?.toLocaleString()}</Td>
                                    <Td align="right" style={{ color: T.danger, fontWeight: 500 }}>₹{row.ded?.toLocaleString()}</Td>
                                    <Td align="right" style={{ fontWeight: 500, color: T.success, background: '#f0fdf4' }}>₹{row.net?.toLocaleString()}</Td>
                                    <Td align="center">
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                                            <button onClick={() => setEditingSalaryEmployee(row)} title="Edit Salary" style={{ background: '#fffbeb', border: `1px solid #fef08a`, borderRadius: '6px', padding: '5px', cursor: 'pointer', color: '#d97706', display: 'flex', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#fef08a'} onMouseLeave={e => e.currentTarget.style.background = '#fffbeb'}>
                                                <Edit size={14} />
                                            </button>
                                            <button onClick={() => setPreviewPayslip(row)} title="Preview Payslip" style={{ background: '#f8fafc', border: `1px solid ${T.borderLight}`, borderRadius: '6px', padding: '5px', cursor: 'pointer', color: '#475569', display: 'flex', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#f1f5f9'} onMouseLeave={e => e.currentTarget.style.background = '#f8fafc'}>
                                                <FileText size={14} />
                                            </button>
                                            <button onClick={() => toast.success(`Salary Slip Downloaded for ${row.name}`)} title="Download Salary Slip" style={{ background: '#f0fdf4', border: `1px solid #dcfce7`, borderRadius: '6px', padding: '5px', cursor: 'pointer', color: '#16a34a', display: 'flex', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#dcfce7'} onMouseLeave={e => e.currentTarget.style.background = '#f0fdf4'}>
                                                <Download size={14} />
                                            </button>
                                            <button onClick={() => toast.success(`Salary Slip Emailed to ${row.name}`)} title="Email Salary Slip" style={{ background: '#eff6ff', border: `1px solid #dbeafe`, borderRadius: '6px', padding: '5px', cursor: 'pointer', color: '#2563eb', display: 'flex', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#dbeafe'} onMouseLeave={e => e.currentTarget.style.background = '#eff6ff'}>
                                                <Mail size={14} />
                                            </button>
                                            <button onClick={() => toast.error(`Salary placed on HOLD for ${row.name}`)} title="Hold Salary" style={{ background: '#fff1f2', border: `1px solid #ffe4e6`, borderRadius: '6px', padding: '5px', cursor: 'pointer', color: '#e11d48', display: 'flex', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#ffe4e6'} onMouseLeave={e => e.currentTarget.style.background = '#fff1f2'}>
                                                <AlertCircle size={14} />
                                            </button>
                                        </div>
                                    </Td>
                                </tr>
                            ))}
                            {/* Grand Total row */}
                            <tr style={{ background: '#f8fafc', borderTop: `2px solid ${T.border}` }}>
                                <td colSpan={6} style={{ padding: '12px 16px', fontWeight: 500, fontSize: '12px', color: T.textMid, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Grand Total</td>
                                <Td align="right" style={{ fontWeight: 500 }}>₹{draftData.reduce((s,r)=>s+(r.gross||0),0).toLocaleString()}</Td>
                                <Td align="right" style={{ fontWeight: 500 }}>₹{draftData.reduce((s,r)=>s+(r.basic||0),0).toLocaleString()}</Td>
                                <Td align="right" style={{ fontWeight: 500 }}>₹{draftData.reduce((s,r)=>s+(r.hra||0),0).toLocaleString()}</Td>
                                <Td align="right" style={{ fontWeight: 500 }}>₹{draftData.reduce((s,r)=>s+(r.conv||0),0).toLocaleString()}</Td>
                                <Td align="right" style={{ fontWeight: 500 }}>₹{draftData.reduce((s,r)=>s+(r.spl||0),0).toLocaleString()}</Td>
                                <Td align="right" style={{ fontWeight: 500, color: T.success }}>₹{draftData.reduce((s,r)=>s+(r.earn||0),0).toLocaleString()}</Td>
                                <Td align="right" style={{ fontWeight: 500 }}>₹{draftData.reduce((s,r)=>s+(r.pf||0),0).toLocaleString()}</Td>
                                <Td align="right" style={{ fontWeight: 500 }}>₹{draftData.reduce((s,r)=>s+(r.esi||0),0).toLocaleString()}</Td>
                                <Td align="right" style={{ fontWeight: 500 }}>₹{draftData.reduce((s,r)=>s+(r.pt||0),0).toLocaleString()}</Td>
                                <Td align="right" style={{ fontWeight: 500 }}>₹{draftData.reduce((s,r)=>s+(r.tds||0),0).toLocaleString()}</Td>
                                <Td align="right" style={{ fontWeight: 500 }}>₹{draftData.reduce((s,r)=>s+(r.adv||0),0).toLocaleString()}</Td>
                                <Td align="right" style={{ fontWeight: 500, color: T.danger }}>₹{draftData.reduce((s,r)=>s+(r.ded||0),0).toLocaleString()}</Td>
                                <Td align="right" style={{ fontWeight: 500, color: T.success, background: '#dcfce7', fontSize: '14px' }}>₹{draftData.reduce((s,r)=>s+(r.net||0),0).toLocaleString()}</Td>
                                <td />
                            </tr>
                        </tbody>
                    </table>
                </div>
            </Card>
            </div>
        </div>
    );
}
