// "payroll" tab of HRModule.
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { AlertCircle, Clock, Download, Edit, FileText, Lock, Mail, PlayCircle, Search, TrendingUp, Unlock, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { Avatar, Card, T, Td, Th } from '../shared';
import { useHRModule } from '../context';
import { cn } from '@/lib/utils';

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
        <div className="tw:flex tw:flex-col tw:gap-[24px] tw:[animation:fadeIn_0.3s_ease]">
            {payrollStep !== 3 && (
                <Card className="tw:bg-[#ffffff] tw:[border:1px_solid_var(--fl-line)] tw:rounded-[16px] tw:[box-shadow:0_1px_2px_rgba(16,24,40,0.05)] tw:overflow-hidden tw:p-[60px] tw:flex tw:flex-col tw:items-center tw:justify-center tw:text-center">
                    <Clock size={48} color={T.textLight} className="tw:mb-[16px]" />
                    <h2 className="tw:text-[20px] tw:font-medium tw:text-[#0f172a] tw:mb-[8px]">
                        {['Attendance Validation', 'Leave Adjustments', 'Draft Salary Register', 'Manager Approval', 'Bank Payout'][payrollStep - 1]}
                    </h2>
                    <p className="tw:text-[#64748b] tw:text-[14px] tw:mb-[24px] tw:max-w-[400px] tw:leading-[1.5]">This step is currently being configured. The system requires all backend integrations before going live.</p>
                    <button onClick={() => setPayrollStep(3)} className="tw:bg-[#2563eb] tw:text-[#fff] tw:[border:none] tw:py-[10px] tw:px-[24px] tw:rounded-[8px] tw:text-[13px] tw:font-medium tw:cursor-pointer tw:[box-shadow:0_4px_12px_rgba(37,99,235,0.25)]">
                        Return to Draft Register
                    </button>
                </Card>
            )}

            <div className={cn('tw:flex-col tw:gap-[24px]', payrollStep === 3 ? 'tw:flex' : 'tw:hidden')}>
                {/* 2. Payroll Control Bar & KPIs */}
            <div className="tw:grid tw:grid-cols-[1fr_3fr] tw:gap-[12px]">

                {/* Period Selector */}
                <Card className="tw:bg-[#ffffff] tw:[border:1px_solid_var(--fl-line)] tw:rounded-[16px] tw:[box-shadow:0_1px_2px_rgba(16,24,40,0.05)] tw:overflow-hidden tw:py-[12px] tw:px-[16px] tw:flex tw:flex-col tw:justify-center tw:gap-[8px]">
                    <div className="tw:text-[11px] tw:text-[#667085] tw:font-medium tw:tracking-normal">Payroll Period</div>
                    <div className="tw:flex tw:gap-[6px]">
                        <select disabled={isPayrollLocked} className={cn('tw:flex-1 tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:font-medium tw:text-[#101828] tw:[outline:none]', isPayrollLocked ? 'tw:bg-[#f1f5f9] tw:cursor-not-allowed' : 'tw:bg-[#f8fafc] tw:cursor-pointer')}>
                            <option>September</option><option>October</option>
                        </select>
                        <select disabled={isPayrollLocked} className={cn('tw:py-[6px] tw:px-[10px] tw:text-[13px] tw:font-medium tw:text-[#101828] tw:[outline:none]', isPayrollLocked ? 'tw:bg-[#f1f5f9] tw:cursor-not-allowed' : 'tw:bg-[#f8fafc] tw:cursor-pointer')}>
                            <option>2026</option>
                        </select>
                    </div>
                    <div className="tw:flex tw:items-center tw:gap-[8px] tw:mt-[2px]">
                        {isPayrollLocked ? (
                            <div className="tw:py-[2px] tw:px-[6px] tw:bg-[#fef2f2] tw:text-[#dc2626] tw:rounded-[4px] tw:text-[11px] tw:font-medium">Locked</div>
                        ) : (
                            <div className="tw:py-[2px] tw:px-[6px] tw:bg-[#fef3c7] tw:text-[#d97706] tw:rounded-[4px] tw:text-[11px] tw:font-medium">Draft mode</div>
                        )}
                        <div className="tw:text-[11px] tw:text-[#667085] tw:font-medium">{draftData.length} Employees</div>
                    </div>
                </Card>

                {/* KPI Cards */}
                <div className="tw:grid tw:grid-cols-[repeat(4,_1fr)] tw:gap-[12px]">
                    <div className="tw:bg-[#fff] tw:[border:1px_solid_var(--fl-line)] tw:rounded-card tw:py-[12px] tw:px-[16px] tw:flex tw:flex-col tw:gap-[4px] tw:justify-center tw:[box-shadow:var(--fl-shadow4)]">
                        <div className="tw:text-[11px] tw:text-[#667085] tw:font-medium">Total Gross Salary</div>
                        <div className="tw:text-[18px] tw:font-medium tw:text-[#0f172a]">₹{payrollTotals.gross.toLocaleString()}</div>
                        {payrollTotals.gross > 0 && <div className="tw:text-[11px] tw:text-[#039855] tw:font-medium tw:flex tw:items-center tw:gap-[4px]"><TrendingUp size={10}/> {draftData.length} employees processed</div>}
                    </div>
                    <div className="tw:bg-[#fff] tw:[border:1px_solid_var(--fl-line)] tw:rounded-card tw:py-[12px] tw:px-[16px] tw:flex tw:flex-col tw:gap-[4px] tw:justify-center tw:[box-shadow:var(--fl-shadow4)]">
                        <div className="tw:text-[11px] tw:text-[#667085] tw:font-medium">Total Deductions</div>
                        <div className="tw:text-[18px] tw:font-medium tw:text-[#d92d20]">₹{payrollTotals.deductions.toLocaleString()}</div>
                        <div className="tw:text-[11px] tw:text-[#667085] tw:font-medium">PF, PT, TDS, Adv. Recovery</div>
                    </div>
                    <div className="tw:bg-[#fff] tw:[border:1px_solid_var(--fl-line)] tw:rounded-card tw:py-[12px] tw:px-[16px] tw:flex tw:flex-col tw:gap-[4px] tw:justify-center tw:[box-shadow:var(--fl-shadow4)]">
                        <div className="tw:text-[11px] tw:text-[#667085] tw:font-medium">Net Payout</div>
                        <div className="tw:text-[18px] tw:font-medium tw:text-[#039855]">₹{payrollTotals.net.toLocaleString()}</div>
                        <div className="tw:text-[11px] tw:text-[#667085] tw:font-medium">To be transferred to bank</div>
                    </div>
                    <div className="tw:bg-[#f8fafc] tw:[border:1px_solid_#f2f4f7] tw:rounded-card tw:py-[12px] tw:px-[16px] tw:flex tw:flex-col tw:gap-[4px] tw:justify-center">
                        <div className="tw:text-[11px] tw:text-[#667085] tw:font-medium">Employer Liabilities</div>
                        <div className="tw:text-[18px] tw:font-medium tw:text-[#581c87]">₹{draftData.reduce((s,r) => s + (Number(r.employer_pf)||0) + (Number(r.employer_esi)||0), 0).toLocaleString('en-IN')}</div>
                        <div className="tw:text-[11px] tw:text-[#667085] tw:font-medium">Employer PF / ESI Share</div>
                    </div>
                </div>
            </div>

            {/* 3. Action Bar */}
            <div className="tw:flex tw:justify-between tw:items-center">
                <div className="tw:flex tw:items-center tw:gap-[24px]">
                    <div className="tw:text-[16px] tw:font-medium tw:text-[#101828]">{isPayrollLocked ? 'Final Salary Register (Locked)' : 'Draft Salary Register'}</div>
                    <div className="tw:flex tw:bg-[#fff] tw:[border:1px_solid_var(--fl-line)] tw:rounded-card tw:py-[6px] tw:px-[12px] tw:items-center tw:gap-[8px] tw:w-[320px] tw:[transition:all_0.2s] tw:[box-shadow:var(--fl-shadow4)]">
                        <Search size={16} color={T.textLight} />
                        <input 
                            value={payrollSearch} 
                            onChange={e => setPayrollSearch(e.target.value)} 
                            placeholder="Search by Emp Name, ID, or Role..."  className="tw:[outline:none] tw:text-[13px] tw:w-full tw:text-[#101828] tw:bg-transparent" 
                        />
                        {payrollSearch && <button onClick={() => setPayrollSearch('')} className="tw:[background:none] tw:[border:none] tw:cursor-pointer tw:text-[#667085] tw:p-0 tw:flex"><X size={14} /></button>}
                    </div>
                </div>
                <div className="tw:flex tw:gap-[12px]">
                    <button onClick={() => toast.success('Bank Advice Exported to Excel / CSV!')} className="tw:bg-[#fff] tw:[border:1px_solid_#eaecf0] tw:py-[10px] tw:px-[16px] tw:rounded-[8px] tw:text-[12px] tw:font-medium tw:text-[#344054] tw:flex tw:items-center tw:gap-[6px] tw:cursor-pointer">
                        <Download size={16} /> Export bank advice
                    </button>
                    <button onClick={() => { setIsPayrollLocked(!isPayrollLocked); toast.success(isPayrollLocked ? 'Payroll Unlocked!' : 'Payroll Locked Successfully!'); }} className={cn('tw:py-[10px] tw:px-[16px] tw:rounded-[8px] tw:text-[12px] tw:font-medium tw:flex tw:items-center tw:gap-[6px] tw:cursor-pointer', isPayrollLocked ? 'tw:bg-[#fff] tw:text-[#344054]' : 'tw:bg-[#fef2f2] tw:text-[#dc2626]')} style={{ border: `1px solid ${isPayrollLocked ? T.border : '#fecaca'}` }}>
                        {isPayrollLocked ? <><Unlock size={16} /> Unlock payroll</> : <><Lock size={16} /> Lock payroll</>}
                    </button>
                    <button onClick={() => !isPayrollLocked && runOneClickPayroll()} className={cn('tw:[border:none] tw:py-[10px] tw:px-[20px] tw:rounded-[8px] tw:text-[12px] tw:font-medium tw:text-[#fff] tw:flex tw:items-center tw:gap-[6px]', isPayrollLocked ? 'tw:bg-[#cbd5e1] tw:cursor-not-allowed tw:[box-shadow:none]' : 'tw:bg-[#2563eb] tw:cursor-pointer tw:[box-shadow:0_4px_12px_rgba(37,99,235,0.25)]')}>
                        <PlayCircle size={16} /> Run one-click payroll
                    </button>
                </div>
            </div>

            {/* 4. Salary Register Table */}
            <Card>
                <div className="tw:overflow-x-auto">
                    <table className="tw:w-full tw:whitespace-nowrap">
                        <thead>
                            <tr className="tw:bg-[#f8fafc] tw:[border-bottom:2px_solid_#eaecf0]">
                                <Th>#</Th>
                                <Th><div className="tw:pl-[24px]">Employee</div></Th>
                                <Th align="center">Days</Th>
                                <Th align="center" className="tw:whitespace-nowrap">Abs</Th>
                                <Th align="center" className="tw:whitespace-nowrap">Leave</Th>
                                <Th align="center" className="tw:whitespace-nowrap">Paid</Th>
                                <Th align="right" className="tw:whitespace-nowrap">Gross</Th>
                                <Th align="right" className="tw:whitespace-nowrap">Basic</Th>
                                <Th align="right" className="tw:whitespace-nowrap">HRA</Th>
                                <Th align="right" className="tw:whitespace-nowrap">Conv</Th>
                                <Th align="right" className="tw:whitespace-nowrap">Spl</Th>
                                <Th align="right" className="tw:whitespace-nowrap">Total Earn</Th>
                                <Th align="right" className="tw:whitespace-nowrap">PF</Th>
                                <Th align="right" className="tw:whitespace-nowrap">ESI</Th>
                                <Th align="right" className="tw:whitespace-nowrap">PT</Th>
                                <Th align="right" className="tw:whitespace-nowrap">TDS</Th>
                                <Th align="right" className="tw:whitespace-nowrap">Adv</Th>
                                <Th align="right" className="tw:whitespace-nowrap">Total Deduct</Th>
                                <Th align="right" className="tw:whitespace-nowrap">Net Pay</Th>
                                <Th align="center">Actions</Th>
                            </tr>
                        </thead>
                        <tbody>
                            {draftData.filter(row => !payrollSearch || [row.name, row.id, row.role].some(val => (val || '').toLowerCase().includes(payrollSearch.toLowerCase()))).map((row, index) => (
                                <tr key={row.id || index} className="tw:[border-bottom:1px_solid_#e2e8f0] tw:h-[64px] tw:hover:bg-[#fafafa]">
                                    <Td className="tw:text-[#667085] tw:font-medium">{index + 1}</Td>
                                    <Td>
                                        <div className="tw:flex tw:items-center tw:gap-[8px]">
                                            <Avatar name={row.name || row.emp_name || row.full_name || ''} src={row.avatar} size={32} />
                                            <div>
                                                <div className="tw:font-medium tw:text-[13px] tw:text-[#101828]">{row.name}</div>
                                                <div className="tw:text-[12px] tw:text-[#667085]">{row.code || row.id} · {row.role}</div>
                                            </div>
                                        </div>
                                    </Td>
                                    <Td align="center" className="tw:text-[#101828] tw:font-medium">{row.days}</Td>
                                    <Td align="center" className="tw:text-[#d92d20] tw:font-medium">{row.abs}</Td>
                                    <Td align="center" className="tw:text-[#b54708] tw:font-medium">{row.leave}</Td>
                                    <Td align="center" className="tw:text-[#039855] tw:font-medium">{row.paid}</Td>
                                    <Td align="right" className="tw:text-[#101828] tw:font-medium">₹{row.gross?.toLocaleString()}</Td>
                                    <Td align="right" className="tw:text-[#1570ef] tw:font-medium">₹{row.basic?.toLocaleString()}</Td>
                                    <Td align="right" className="tw:text-[#1570ef] tw:font-medium">₹{row.hra?.toLocaleString()}</Td>
                                    <Td align="right" className="tw:text-[#1570ef] tw:font-medium">₹{row.conv?.toLocaleString()}</Td>
                                    <Td align="right" className="tw:text-[#1570ef] tw:font-medium">₹{row.spl?.toLocaleString()}</Td>
                                    <Td align="right" className="tw:text-[#039855] tw:font-medium">₹{row.earn?.toLocaleString()}</Td>
                                    <Td align="right" className="tw:text-[#581c87] tw:font-medium">₹{row.pf?.toLocaleString()}</Td>
                                    <Td align="right" className="tw:text-[#581c87] tw:font-medium">₹{row.esi?.toLocaleString()}</Td>
                                    <Td align="right" className="tw:text-[#581c87] tw:font-medium">₹{row.pt?.toLocaleString()}</Td>
                                    <Td align="right" className="tw:text-[#581c87] tw:font-medium">₹{row.tds?.toLocaleString()}</Td>
                                    <Td align="right" className="tw:text-[#581c87] tw:font-medium">₹{row.adv?.toLocaleString()}</Td>
                                    <Td align="right" className="tw:text-[#d92d20] tw:font-medium">₹{row.ded?.toLocaleString()}</Td>
                                    <Td align="right" className="tw:text-[#039855] tw:font-medium tw:bg-[#f0fdf4]">₹{row.net?.toLocaleString()}</Td>
                                    <Td align="center">
                                        <div className="tw:flex tw:items-center tw:justify-center tw:gap-[6px]">
                                            <button onClick={() => setEditingSalaryEmployee(row)} title="Edit Salary" className="tw:[border:1px_solid_#fef08a] tw:rounded-[6px] tw:p-[5px] tw:cursor-pointer tw:text-[#d97706] tw:flex tw:bg-[#fffbeb] tw:hover:bg-[#fef08a]">
                                                <Edit size={14} />
                                            </button>
                                            <button onClick={() => setPreviewPayslip(row)} title="Preview Payslip" className="tw:[border:1px_solid_#f2f4f7] tw:rounded-[6px] tw:p-[5px] tw:cursor-pointer tw:text-[#475569] tw:flex tw:bg-[#f8fafc] tw:hover:bg-[#f1f5f9]">
                                                <FileText size={14} />
                                            </button>
                                            <button onClick={() => toast.success(`Salary Slip Downloaded for ${row.name}`)} title="Download Salary Slip" className="tw:[border:1px_solid_#dcfce7] tw:rounded-[6px] tw:p-[5px] tw:cursor-pointer tw:text-[#16a34a] tw:flex tw:bg-[#f0fdf4] tw:hover:bg-[#dcfce7]">
                                                <Download size={14} />
                                            </button>
                                            <button onClick={() => toast.success(`Salary Slip Emailed to ${row.name}`)} title="Email Salary Slip" className="tw:[border:1px_solid_#dbeafe] tw:rounded-[6px] tw:p-[5px] tw:cursor-pointer tw:text-[#2563eb] tw:flex tw:bg-[#eff6ff] tw:hover:bg-[#dbeafe]">
                                                <Mail size={14} />
                                            </button>
                                            <button onClick={() => toast.error(`Salary placed on HOLD for ${row.name}`)} title="Hold Salary" className="tw:[border:1px_solid_#ffe4e6] tw:rounded-[6px] tw:p-[5px] tw:cursor-pointer tw:text-[#e11d48] tw:flex tw:bg-[#fff1f2] tw:hover:bg-[#ffe4e6]">
                                                <AlertCircle size={14} />
                                            </button>
                                        </div>
                                    </Td>
                                </tr>
                            ))}
                            {/* Grand Total row */}
                            <tr className="tw:bg-[#f8fafc] tw:[border-top:2px_solid_#eaecf0]">
                                <td colSpan={6} className="tw:font-medium tw:text-[#344054] tw:tracking-normal">Grand Total</td>
                                <Td align="right" className="tw:text-[#101828] tw:font-medium">₹{draftData.reduce((s,r)=>s+(r.gross||0),0).toLocaleString()}</Td>
                                <Td align="right" className="tw:text-[#101828] tw:font-medium">₹{draftData.reduce((s,r)=>s+(r.basic||0),0).toLocaleString()}</Td>
                                <Td align="right" className="tw:text-[#101828] tw:font-medium">₹{draftData.reduce((s,r)=>s+(r.hra||0),0).toLocaleString()}</Td>
                                <Td align="right" className="tw:text-[#101828] tw:font-medium">₹{draftData.reduce((s,r)=>s+(r.conv||0),0).toLocaleString()}</Td>
                                <Td align="right" className="tw:text-[#101828] tw:font-medium">₹{draftData.reduce((s,r)=>s+(r.spl||0),0).toLocaleString()}</Td>
                                <Td align="right" className="tw:text-[#039855] tw:font-medium">₹{draftData.reduce((s,r)=>s+(r.earn||0),0).toLocaleString()}</Td>
                                <Td align="right" className="tw:text-[#101828] tw:font-medium">₹{draftData.reduce((s,r)=>s+(r.pf||0),0).toLocaleString()}</Td>
                                <Td align="right" className="tw:text-[#101828] tw:font-medium">₹{draftData.reduce((s,r)=>s+(r.esi||0),0).toLocaleString()}</Td>
                                <Td align="right" className="tw:text-[#101828] tw:font-medium">₹{draftData.reduce((s,r)=>s+(r.pt||0),0).toLocaleString()}</Td>
                                <Td align="right" className="tw:text-[#101828] tw:font-medium">₹{draftData.reduce((s,r)=>s+(r.tds||0),0).toLocaleString()}</Td>
                                <Td align="right" className="tw:text-[#101828] tw:font-medium">₹{draftData.reduce((s,r)=>s+(r.adv||0),0).toLocaleString()}</Td>
                                <Td align="right" className="tw:text-[#d92d20] tw:font-medium">₹{draftData.reduce((s,r)=>s+(r.ded||0),0).toLocaleString()}</Td>
                                <Td align="right" className="tw:text-[#039855] tw:font-medium tw:bg-[#dcfce7]">₹{draftData.reduce((s,r)=>s+(r.net||0),0).toLocaleString()}</Td>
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
