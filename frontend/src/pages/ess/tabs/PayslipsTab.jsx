// "payslips" tab of EmployeePortal.
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { AlertCircle, Download, FileText, Filter } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEmployeePortal } from '../context';

export default function PayslipsTab() {
    const {
        attendanceMonthlyData,
        empData,
        payslipHistory,
        payslipYear,
        setDisputeMonth,
        setPayslipYear,
        setShowTaxDrawer,
    } = useEmployeePortal();

    return (
        <div className="tw:flex tw:flex-col tw:gap-[20px]">


        <div className="tw:p-[16px] tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:[background:linear-gradient(135deg,#fdf2f8_0%,#fff_100%)] tw:border tw:border-solid tw:border-[#fbcfe8]">
            <div className="tw:mb-[16px] tw:flex tw:justify-between tw:items-center">
                <h3 className="tw:m-0 tw:text-[13px] tw:font-medium tw:tracking-[0.5px] tw:text-[#9d174d]">Estimated Salary Projection</h3>
                <span className="tw:py-[4px] tw:px-[8px] tw:text-[10px] tw:bg-[#fce7f3] tw:rounded-[4px] tw:text-[#db2777] tw:font-medium">CURRENT MONTH: {new Date().toLocaleDateString('en-IN', {month:'short', year:'numeric'}).toUpperCase()}</span>
            </div>

            <div className="tw:grid tw:grid-cols-[repeat(4,1fr)] tw:gap-[16px]">
                <div>
                    <div className="tw:text-[11px] tw:text-[#64748b] tw:font-medium">Present Days</div>
                    <div className="tw:mt-[4px] tw:text-[18px] tw:text-[#16a34a] tw:font-medium">{(attendanceMonthlyData?.summary?.['Present'] || 0)} / {new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate()}</div>
                </div>
                <div>
                    <div className="tw:text-[11px] tw:text-[#64748b] tw:font-medium">LOP / Absent</div>
                    <div className="tw:mt-[4px] tw:text-[18px] tw:text-[#dc2626] tw:font-medium">{(attendanceMonthlyData?.summary?.['Absent'] || 0)} Days</div>
                </div>
                <div>
                    <div className="tw:text-[11px] tw:text-[#64748b] tw:font-medium">Base Gross</div>
                    <div className="tw:mt-[4px] tw:text-[18px] tw:text-[#0f172a] tw:font-medium">₹ {Number(empData.profile?.salary?.gross_salary || 0).toLocaleString('en-IN')}</div>
                </div>
                <div>
                    <div className="tw:text-[11px] tw:text-[#64748b] tw:font-medium">Estimated LOP Deduction</div>
                    <div className="tw:mt-[4px] tw:text-[18px] tw:text-[#dc2626] tw:font-medium">
                        - ₹ {Number(((empData.profile?.salary?.gross_salary || 0) / new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate()) * (attendanceMonthlyData?.summary?.['Absent'] || 0)).toFixed(0).toLocaleString('en-IN')}
                    </div>
                </div>
            </div>

            <div className="tw:mt-[16px] tw:p-[16px] tw:bg-white tw:rounded-[8px] tw:flex tw:justify-between tw:items-center tw:border tw:border-solid tw:border-[#fbcfe8]">
                <div>
                    <div className="tw:text-[11px] tw:text-[#64748b] tw:font-medium">Projected Net Payable</div>
                    <div className="tw:mt-[2px] tw:text-[10px] tw:text-[#db2777] tw:font-medium">*Based on attendance till date. Includes PF & PT deductions.</div>
                </div>
                <div className="tw:text-[24px] tw:text-[#10b981] tw:font-medium">
                    ₹ {Number((empData.profile?.salary?.net_salary || 0) - (((empData.profile?.salary?.gross_salary || 0) / new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate()) * (attendanceMonthlyData?.summary?.['Absent'] || 0))).toFixed(0).toLocaleString('en-IN')}
                </div>
            </div>
        </div>

        <div className="tw:p-[16px] tw:bg-white tw:rounded-[6px] tw:[box-shadow:0_2px_4px_rgba(0,0,0,0.02)] tw:border tw:border-solid tw:border-[#e2e8f0]">
        <div className="tw:mb-[20px] tw:flex tw:justify-between tw:items-center">
            <h3 className="tw:m-0 tw:text-[13px] tw:font-medium tw:text-[#1e293b] tw:tracking-[0.5px]">Salary Slips</h3>
            <div className="tw:flex tw:items-center tw:gap-[12px]">
                <button onClick={() => setShowTaxDrawer(true)} className="tw:py-[6px] tw:px-[12px] tw:text-[12px] tw:bg-[#db2777] tw:text-white tw:rounded-[6px] tw:cursor-pointer tw:font-medium tw:flex tw:items-center tw:gap-[6px] tw:[border:none]"><FileText size={14}/> TDS Declaration</button>
                <div className="tw:my-0 tw:mx-[4px] tw:w-[1px] tw:h-[24px] tw:bg-[#e2e8f0]"></div>
                <Filter size={14} color="#64748b" />
                <select 
 className="tw:py-[6px] tw:pr-[24px] tw:pl-[12px] tw:text-[12px] tw:font-medium tw:bg-white tw:rounded-[6px] tw:cursor-pointer tw:text-[#0f172a] tw:[appearance:auto] tw:border tw:border-solid tw:border-[#e2e8f0] tw:focus:[border-color:var(--primary-color-start,#3b82f6)]"
                    value={payslipYear}
                    onChange={(e) => setPayslipYear(e.target.value)}
                >
                    <option value="2026">2026</option>
                    <option value="2025">2025</option>
                    <option value="2024">2024</option>
                </select>
            </div>
        </div>
        <table className="tw:w-full tw:[border-collapse:collapse]">
            <thead>
                <tr>
                    <th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">Month</th>
                    <th className="tw:text-left tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#e2e8f0]">Attendance (Days)</th>
                    <th className="tw:bg-[#f8fafc] tw:text-right tw:[border-bottom:1px_solid_#e2e8f0]">Gross Pay</th>
                    <th className="tw:bg-[#f8fafc] tw:text-right tw:[border-bottom:1px_solid_#e2e8f0]">Deductions Breakdown</th>
                    <th className="tw:bg-[#f8fafc] tw:text-right tw:[border-bottom:1px_solid_#e2e8f0]">Net Pay</th>
                    <th className="tw:bg-[#f8fafc] tw:text-center tw:[border-bottom:1px_solid_#e2e8f0]">Actions</th>
                </tr>
            </thead>
            <tbody>
                {(() => {


                    const filtered = (payslipHistory.length > 0 ? payslipHistory : []).filter(p => String(p.month || '').includes(payslipYear));

                    if(filtered.length === 0) return <tr><td colSpan="6" className="tw:text-center tw:text-[#64748b]">No payslips found for the year {payslipYear}.</td></tr>;

                    return filtered.map((row, i) => (
                    <tr key={i} className="tw:[transition:background_0.2s] tw:hover:bg-[#f8fafc]">
                        <td className="tw:text-[#334155] tw:font-medium tw:[border-bottom:1px_solid_#f1f5f9]">{row.month}</td>
                        <td className="tw:text-[#334155] tw:[border-bottom:1px_solid_#f1f5f9]">
                            <div className="tw:flex tw:flex-col tw:gap-[4px]">
                                <div className="tw:flex tw:justify-between tw:w-[100px] tw:text-[11px]"><span>Paid Days:</span> <strong className="tw:text-[#16a34a]">{row.paid}</strong></div>
                                <div className="tw:flex tw:justify-between tw:w-[100px] tw:text-[11px]"><span>Absent/LOP:</span> <strong className="tw:text-[#dc2626]">{row.absent}</strong></div>
                                <div className="tw:flex tw:justify-between tw:w-[100px] tw:text-[11px]"><span>Late Marks:</span> <strong className="tw:text-[#ea580c]">{row.late}</strong></div>
                            </div>
                        </td>
                        <td className="tw:text-right tw:text-[#16a34a] tw:font-medium tw:[border-bottom:1px_solid_#f1f5f9]">{row.gross}</td>
                        <td className="tw:text-[#334155] tw:[border-bottom:1px_solid_#f1f5f9]">
                            <div className="tw:ml-auto tw:flex tw:flex-col tw:gap-[4px] tw:text-right tw:w-[120px]">
                                <div className="tw:flex tw:justify-between tw:text-[10px] tw:text-[#64748b]"><span>PF:</span> <span>{row.pf}</span></div>
                                <div className="tw:flex tw:justify-between tw:text-[10px] tw:text-[#64748b]"><span>TDS:</span> <span>{row.tds}</span></div>
                                <div className="tw:flex tw:justify-between tw:text-[10px] tw:text-[#64748b]"><span>PT:</span> <span>{row.pt}</span></div>
                                {row.advance && <div className="tw:flex tw:justify-between tw:text-[10px] tw:text-[#dc2626]"><span>Advance EMI:</span> <span>{row.advance}</span></div>}
                                <div className="tw:mt-[2px] tw:pt-[4px] tw:flex tw:justify-between tw:text-[11px] tw:font-medium tw:text-[#dc2626] tw:[border-top:1px_solid_#e2e8f0]"><span>Total:</span> <span>{row.totDed}</span></div>
                            </div>
                        </td>
                        <td className="tw:text-right tw:font-medium tw:text-[#0f172a] tw:[border-bottom:1px_solid_#f1f5f9]">{row.net}</td>
                        <td className="tw:text-[#334155] tw:text-center tw:[border-bottom:1px_solid_#f1f5f9]">
                            <div className="tw:flex tw:flex-col tw:gap-[8px] tw:items-center">
                                <button onClick={() => toast.success('Payslip downloaded successfully!')} className="tw:py-[6px] tw:px-[10px] tw:text-[11px] tw:bg-[#fce7f3] tw:text-[#9d174d] tw:rounded-[4px] tw:cursor-pointer tw:font-medium tw:w-[110px] tw:flex tw:items-center tw:justify-center tw:gap-[6px] tw:border tw:border-solid tw:border-[#fbcfe8]"><Download size={12}/> Download PDF</button>
                                <button onClick={() => setDisputeMonth(row.month)} className="tw:py-[6px] tw:px-[10px] tw:text-[10px] tw:bg-white tw:text-[#ef4444] tw:rounded-[4px] tw:cursor-pointer tw:font-medium tw:w-[110px] tw:flex tw:items-center tw:justify-center tw:gap-[4px] tw:border tw:border-solid tw:border-[#fee2e2]"><AlertCircle size={10}/> Raise Dispute</button>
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
