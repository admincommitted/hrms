// "compliance" tab of HRModule.
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { CalendarClock, Landmark, PlayCircle } from 'lucide-react';
import { Card, T } from '../shared';
import { useHRModule } from '../context';

export default function ComplianceTab() {
    const {
        encashData,
        setLeaveProcessModal,
        setTaxRecalcModal,
        tdsData,
    } = useHRModule();

    return (
        <div className="tw:grid tw:grid-cols-[1fr_1fr] tw:gap-[20px] tw:[animation:fadeIn_0.3s_ease]">
            {/* Tax Engine & TDS */}
            <Card className="tw:bg-[#ffffff] tw:[border:1px_solid_var(--fl-line)] tw:rounded-[16px] tw:[box-shadow:0_1px_2px_rgba(16,24,40,0.05)] tw:overflow-hidden tw:p-0 tw:self-start">
                <div className="tw:py-[16px] tw:px-[24px] tw:[border-bottom:1px_solid_#f2f4f7] tw:flex tw:justify-between tw:items-center">
                    <div>
                        <h2 className="tw:m-0 tw:text-[16px] tw:font-medium tw:text-[#101828] tw:flex tw:items-center tw:gap-[8px]">
                            <Landmark size={18} color={T.primary}/> Tax Engine (TDS)
                        </h2>
                        <div className="tw:text-[12px] tw:text-[#667085] tw:mt-[4px]">FY 2026-27 Computed Tax Liability</div>
                    </div>
                    <button onClick={() => setTaxRecalcModal(true)} className="tw:py-[6px] tw:px-[12px] tw:bg-[#2563eb] tw:text-[#fff] tw:[border:none] tw:rounded-[6px] tw:text-[12px] tw:font-medium tw:cursor-pointer">Recalculate All</button>
                </div>
                <table className="tw:w-full tw:text-left">
                    <thead>
                        <tr className="tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#eaecf0]">
                            <th className="tw:text-[12px]">Employee</th>
                            <th className="tw:text-[12px] tw:text-right">Proj. Income</th>
                            <th className="tw:text-[12px] tw:text-right">Total Tax</th>
                            <th className="tw:text-[12px] tw:text-right">Monthly TDS</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tdsData.map((row, i) => (
                            <tr key={i} className="tw:[border-bottom:1px_solid_#f2f4f7]">
                                <td className="tw:font-medium tw:text-[#101828]">{row.employee_name} <br/><span className="tw:text-[12px] tw:text-[#667085] tw:font-medium">{row.emp_code}</span></td>
                                <td align="right" className="tw:text-[#344054]">₹ {Number(row.proj_income).toLocaleString()}</td>
                                <td align="right" className="tw:text-[#d92d20] tw:font-medium">{row.total_tax > 0 ? `₹ ${Number(row.total_tax).toLocaleString()}` : 'Nil'}</td>
                                <td align="right" className="tw:font-medium tw:text-[#101828]">{row.monthly_tds > 0 ? `₹ ${Number(row.monthly_tds).toLocaleString()}` : 'Nil'}</td>
                            </tr>
                        ))}
                        {tdsData.length === 0 && (
                            <tr>
                                <td colSpan="4" className="tw:text-center tw:text-[#667085]">No active employees found with salary structure.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </Card>

            {/* Year-End Leave Encashment */}
            <Card className="tw:bg-[#ffffff] tw:[border:1px_solid_var(--fl-line)] tw:rounded-[16px] tw:[box-shadow:0_1px_2px_rgba(16,24,40,0.05)] tw:overflow-hidden tw:p-0 tw:self-start">
                <div className="tw:py-[16px] tw:px-[24px] tw:[border-bottom:1px_solid_#f2f4f7] tw:flex tw:justify-between tw:items-center">
                    <div>
                        <h2 className="tw:m-0 tw:text-[16px] tw:font-medium tw:text-[#101828] tw:flex tw:items-center tw:gap-[8px]">
                            <CalendarClock size={18} color={T.primary}/> Leave Encashment
                        </h2>
                        <div className="tw:text-[12px] tw:text-[#667085] tw:mt-[4px]">Process EL carry forward & payout</div>
                    </div>
                    <button onClick={() => setLeaveProcessModal(true)} className="tw:py-[6px] tw:px-[12px] tw:bg-[#039855] tw:text-[#fff] tw:[border:none] tw:rounded-[6px] tw:text-[12px] tw:font-medium tw:cursor-pointer tw:flex tw:items-center tw:gap-[6px]"><PlayCircle size={14}/> Run Process</button>
                </div>
                <table className="tw:w-full tw:text-left">
                    <thead>
                        <tr className="tw:bg-[#f8fafc] tw:[border-bottom:1px_solid_#eaecf0]">
                            <th className="tw:text-[12px]">Employee</th>
                            <th className="tw:text-[12px] tw:text-right">EL Bal</th>
                            <th className="tw:text-[12px] tw:text-right">Carry Fwd</th>
                            <th className="tw:text-[12px] tw:text-right">Encashment</th>
                        </tr>
                    </thead>
                    <tbody>
                        {encashData.map((row, i) => (
                            <tr key={i} className="tw:[border-bottom:1px_solid_#f2f4f7]">
                                <td className="tw:font-medium tw:text-[#101828]">{row.employee_name} <br/><span className="tw:text-[12px] tw:text-[#667085] tw:font-medium">{row.emp_code}</span></td>
                                <td align="right" className="tw:text-[#344054]">{row.el_bal} Days</td>
                                <td align="right" className="tw:text-[#2563eb] tw:font-medium">{row.carry_fwd} Days {row.el_bal > row.carry_fwd ? '(Max)' : ''}</td>
                                <td align="right" className="tw:font-medium tw:text-[#039855]">{row.encash_days > 0 ? `${row.encash_days} Days (₹ ${Number(row.encash_amount).toLocaleString()})` : '-'}</td>
                            </tr>
                        ))}
                        {encashData.length === 0 && (
                            <tr>
                                <td colSpan="4" className="tw:text-center tw:text-[#667085]">No leave encashment data available.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </Card>
        </div>
    );
}
